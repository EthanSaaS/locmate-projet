import { type Database, type DatabaseExecutor, schema } from '@locmate/db';
import type { IndexFetchOutcome, PriceIndex } from '@locmate/shared/enums';
import { sameDecimal } from '@locmate/shared/indexation';
import { and, desc, eq, inArray } from 'drizzle-orm';
import type { FastifyBaseLogger } from 'fastify';
import { recordAudit } from '../lib/audit';
import { toLoggableError } from '../lib/log-error';
import {
  type IndexSource,
  IndexSourceError,
  type SeriesObservation,
  type SeriesReading,
} from '../providers/types';

/*
 * The values of the INSEE's indices (docs/adr/0027): read from its SDMX service, stored as
 * published, never estimated. Every reading is journalled, its failure included; a value read
 * again unchanged only refreshes its date of reading; a value the INSEE corrects replaces the
 * former one, which stays in the readings, and is reported (research, D.7): a revision already
 * applied keeps the copy it was computed with.
 */

/** The series of the BDM (identifiers `IDBANK`), checked against its answers on 2026-11-04. */
export const INDEX_SERIES: Readonly<Record<PriceIndex, string>> = {
  icc: '000008630',
  irl: '001515333',
};

/** The last observations each reading asks for: a correction of a recent quarter shows. */
const LAST_OBSERVATIONS = 4;

export interface IndexRefreshResult {
  index: PriceIndex;
  outcome: IndexFetchOutcome;
  changedQuarters: string[];
  error: string | null;
}

/** The message a reading writes for a stopped series, which the tasks read back. */
export const STOPPED_SERIES_ERROR = 'Série arrêtée par l’INSEE : indice de substitution à décider';

/**
 * The last reading that brought data: the INSEE answers 304 when nothing changed since it, and
 * what it said of the series holds until another brings data (a stopped series stays stopped
 * through a 304 or a failure: the review of 2026-11-07, M3).
 */
export async function lastDataFetch(db: DatabaseExecutor, index: PriceIndex) {
  const [row] = await db
    .select()
    .from(schema.indexFetches)
    .where(
      and(
        eq(schema.indexFetches.index, index),
        inArray(schema.indexFetches.outcome, ['updated', 'unchanged']),
      ),
    )
    .orderBy(desc(schema.indexFetches.startedAt), desc(schema.indexFetches.createdAt))
    .limit(1);
  return row ?? null;
}

const QUARTER = /^\d{4}-Q[1-4]$/;
const POSITIVE_DECIMAL = /^(?=.*[1-9])\d+(\.\d+)?$/;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Why the observations of a reading cannot be stored, or null: the series of LocMate are
 * quarterly, each quarter given once, each value positive (the review of 2026-11-07, M4). Checked
 * before anything is written, so that a bad answer is a failed reading, journalled.
 */
function invalidObservations(observations: readonly SeriesObservation[]): string | null {
  const seen = new Set<string>();
  for (const observation of observations) {
    if (!QUARTER.test(observation.quarter)) {
      return `période ${observation.quarter} non trimestrielle`;
    }
    if (seen.has(observation.quarter)) return `trimestre ${observation.quarter} en double`;
    seen.add(observation.quarter);
    if (!POSITIVE_DECIMAL.test(observation.value)) {
      return `valeur « ${observation.value} » du ${observation.quarter} invalide`;
    }
    if (observation.journalOn !== null && !ISO_DAY.test(observation.journalOn)) {
      return `date du Journal officiel « ${observation.journalOn} » invalide`;
    }
  }
  return null;
}

async function storeObservations(
  db: DatabaseExecutor,
  index: PriceIndex,
  reading: Extract<SeriesReading, { kind: 'data' }>,
  now: Date,
): Promise<{ changed: string[]; corrected: string[] }> {
  const quarters = reading.observations.map((observation) => observation.quarter);
  const known = await db
    .select()
    .from(schema.indexValues)
    .where(and(eq(schema.indexValues.index, index), inArray(schema.indexValues.quarter, quarters)));
  const byQuarter = new Map(known.map((row) => [row.quarter, row]));
  const changed: string[] = [];
  const corrected: string[] = [];
  for (const observation of reading.observations) {
    const current = byQuarter.get(observation.quarter);
    const fields = {
      value: observation.value,
      status: observation.status,
      quality: observation.quality,
      journalOn: observation.journalOn,
    };
    if (
      current &&
      current.value === observation.value &&
      current.status === observation.status &&
      current.journalOn === observation.journalOn
    ) {
      await db
        .update(schema.indexValues)
        .set({ lastReadAt: now, quality: observation.quality, updatedAt: now })
        .where(eq(schema.indexValues.id, current.id));
      continue;
    }
    changed.push(observation.quarter);
    if (current && current.value !== observation.value) corrected.push(observation.quarter);
    // A concurrent reading (the command and the job) may have stored the quarter meanwhile.
    await db
      .insert(schema.indexValues)
      .values({
        index,
        quarter: observation.quarter,
        ...fields,
        inseeUpdatedOn: reading.inseeUpdatedOn,
        source: reading.way,
        readUrl: reading.url,
        firstReadAt: now,
        lastReadAt: now,
      })
      .onConflictDoUpdate({
        target: [schema.indexValues.index, schema.indexValues.quarter],
        set: {
          ...fields,
          inseeUpdatedOn: reading.inseeUpdatedOn,
          source: reading.way,
          readUrl: reading.url,
          lastReadAt: now,
          updatedAt: now,
        },
      });
  }
  return { changed, corrected };
}

/**
 * A value typed by hand by an agency for a quarter the INSEE publishes now, or corrects, with
 * another value: the revision keeps what it was computed with, and the gap is journalled for the
 * agency, which the sheet of the lease shows (the review of 2026-11-07, n2; the research, B.5:
 * « alerte en cas d'écart »). À CONFIRMER : la régularisation d'une révision calculée sur une
 * valeur saisie que l'INSEE contredit ensuite (question 115).
 */
async function reportTypedValues(
  db: DatabaseExecutor,
  index: PriceIndex,
  observations: readonly SeriesObservation[],
  log: FastifyBaseLogger | undefined,
): Promise<void> {
  if (observations.length === 0) return;
  const typed = await db
    .select()
    .from(schema.leaseIndexations)
    .where(
      and(
        eq(schema.leaseIndexations.index, index),
        eq(schema.leaseIndexations.newValueSource, 'manual'),
        inArray(
          schema.leaseIndexations.newQuarter,
          observations.map((observation) => observation.quarter),
        ),
      ),
    );
  for (const decision of typed) {
    const published = observations.find((item) => item.quarter === decision.newQuarter);
    if (!published || sameDecimal(published.value, String(decision.newValue))) continue;
    await recordAudit(db, {
      organizationId: decision.organizationId,
      actorType: 'system',
      action: 'lease.indexation_value_published',
      entityType: 'lease',
      entityId: decision.leaseId,
      metadata: {
        indexationId: decision.id,
        index,
        quarter: decision.newQuarter,
        revisionDate: decision.revisionDate,
        typedValue: String(decision.newValue),
        publishedValue: published.value,
      },
    });
    log?.warn(
      {
        leaseId: decision.leaseId,
        index,
        quarter: decision.newQuarter,
        typed: String(decision.newValue),
        published: published.value,
      },
      'index values: a value typed by hand differs from the one the INSEE published',
    );
  }
}

/**
 * Reads the INSEE for one index and stores what is new: idempotent, conditional on the last
 * reading that brought data (`If-Modified-Since`), the BDM then api.insee.fr. `startQuarter`
 * reads every quarter from it on, unconditionally: the command that loads the history. Never
 * throws for the INSEE nor for what it answers: a failure, a refused answer or a refused write
 * is a failed reading, journalled, and the values stay as they were.
 */
export async function refreshIndexValues(
  db: Database,
  source: IndexSource,
  index: PriceIndex,
  options: { now?: Date; startQuarter?: string; log?: FastifyBaseLogger } = {},
): Promise<IndexRefreshResult> {
  const startedAt = options.now ?? new Date();
  const failed = async (
    message: string,
    details: { url: string | null; httpStatus: number | null } | null,
    error: unknown,
  ): Promise<IndexRefreshResult> => {
    await db.insert(schema.indexFetches).values({
      index,
      startedAt,
      finishedAt: new Date(),
      outcome: 'failed',
      url: details?.url ?? null,
      httpStatus: details?.httpStatus ?? null,
      error: message.slice(0, 2000),
    });
    options.log?.warn(
      { index, err: error === null ? undefined : toLoggableError(error), reason: message },
      'index values: the INSEE could not be read',
    );
    return { index, outcome: 'failed', changedQuarters: [], error: message };
  };
  const condition = options.startQuarter ? null : await lastDataFetch(db, index);
  let reading: SeriesReading;
  try {
    reading = await source.read({
      seriesId: INDEX_SERIES[index],
      ...(options.startQuarter
        ? { startQuarter: options.startQuarter }
        : { lastObservations: LAST_OBSERVATIONS }),
      ...(condition ? { ifModifiedSince: condition.startedAt } : {}),
    });
  } catch (error) {
    return failed(
      error instanceof IndexSourceError
        ? error.message
        : 'lecture de l’INSEE impossible (erreur inattendue)',
      error instanceof IndexSourceError ? error.details : null,
      error,
    );
  }
  if (reading.kind === 'not_modified') {
    await db.insert(schema.indexFetches).values({
      index,
      startedAt,
      finishedAt: new Date(),
      outcome: 'not_modified',
      source: reading.way,
      url: reading.url,
      httpStatus: reading.httpStatus,
    });
    return { index, outcome: 'not_modified', changedQuarters: [], error: null };
  }
  const answer = { url: reading.url, httpStatus: reading.httpStatus };
  const invalid = invalidObservations(reading.observations);
  if (invalid) return failed(`réponse refusée : ${invalid}`, answer, null);
  // A stopped series still gives its values, but no revision is computed on it without a
  // decision (research, D.6): the reading says so, and the tasks show it.
  const error = reading.stopped ? STOPPED_SERIES_ERROR : null;
  let stored: { changed: string[]; corrected: string[] };
  try {
    // The values and their reading together: a write the database refuses leaves both as they
    // were, and the failure is journalled instead (the review of 2026-11-07, M4).
    stored = await db.transaction(async (tx) => {
      const result = await storeObservations(tx, index, reading, startedAt);
      await reportTypedValues(
        tx,
        index,
        reading.observations.filter((observation) => result.changed.includes(observation.quarter)),
        options.log,
      );
      await tx.insert(schema.indexFetches).values({
        index,
        startedAt,
        finishedAt: new Date(),
        outcome: result.changed.length > 0 ? 'updated' : 'unchanged',
        source: reading.way,
        url: reading.url,
        httpStatus: reading.httpStatus,
        inseeUpdatedOn: reading.inseeUpdatedOn,
        observations: reading.observations,
        changedQuarters: result.changed,
        error,
      });
      return result;
    });
  } catch (writeError) {
    return failed('valeurs lues refusées par la base de LocMate', answer, writeError);
  }
  const outcome: IndexFetchOutcome = stored.changed.length > 0 ? 'updated' : 'unchanged';
  if (stored.corrected.length > 0) {
    options.log?.warn(
      { index, quarters: stored.corrected },
      'index values: the INSEE corrected values',
    );
  }
  if (reading.stopped) options.log?.warn({ index }, 'index values: the series is stopped');
  return { index, outcome, changedQuarters: stored.changed, error };
}

/** The values of an index LocMate holds, oldest first. */
export async function indexValuesOf(db: Database, index: PriceIndex) {
  return db
    .select()
    .from(schema.indexValues)
    .where(eq(schema.indexValues.index, index))
    .orderBy(schema.indexValues.quarter);
}

/** The last reading of an index, failed or not: what the tasks show of the INSEE. */
export async function lastIndexFetch(db: DatabaseExecutor, index: PriceIndex) {
  const [row] = await db
    .select()
    .from(schema.indexFetches)
    .where(eq(schema.indexFetches.index, index))
    .orderBy(desc(schema.indexFetches.startedAt), desc(schema.indexFetches.createdAt))
    .limit(1);
  return row ?? null;
}
