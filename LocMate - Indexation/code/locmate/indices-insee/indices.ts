import type { Database } from '@locmate/db';
import { PRICE_INDICES } from '@locmate/shared/enums';
import type { FastifyBaseLogger } from 'fastify';
import type { PgBoss } from 'pg-boss';
import { toLoggableError } from '../lib/log-error';
import type { IndexSource } from '../providers/types';
import { type IndexRefreshResult, refreshIndexValues } from '../services/index-values';

export const INDEX_VALUES_QUEUE = 'index-values';
/**
 * Every day at 12:45, Monaco time, after the releases of the INSEE (12:00, its embargo rules):
 * a conditional reading, answered 304 on most days (docs/adr/0027).
 */
export const INDEX_VALUES_CRON = '45 12 * * *';

export interface IndexJobDeps {
  db: Database;
  indexSource: IndexSource;
  log: FastifyBaseLogger;
}

/**
 * Reads every index: one failing never deprives the other, and each failure is journalled. A
 * reading that could not even journal its failure (the database away) is logged, and the next
 * index is read all the same (the review of 2026-11-07, M4).
 */
export async function runIndexRefresh(
  deps: IndexJobDeps,
  now: Date = new Date(),
): Promise<IndexRefreshResult[]> {
  const results: IndexRefreshResult[] = [];
  for (const index of PRICE_INDICES) {
    try {
      results.push(
        await refreshIndexValues(deps.db, deps.indexSource, index, { now, log: deps.log }),
      );
    } catch (error) {
      deps.log.error(
        { index, err: toLoggableError(error) },
        'index values: reading not journalled',
      );
      results.push({ index, outcome: 'failed', changedQuarters: [], error: 'non journalisée' });
    }
  }
  deps.log.info(
    {
      results: results.map(({ index, outcome, changedQuarters }) => ({
        index,
        outcome,
        changedQuarters,
      })),
    },
    'index values job done',
  );
  return results;
}

export async function registerIndexJobs(boss: PgBoss, deps: IndexJobDeps): Promise<void> {
  if (!(await boss.getQueue(INDEX_VALUES_QUEUE))) {
    // One run at a time; a failed run is journalled and tried again the next day.
    await boss.createQueue(INDEX_VALUES_QUEUE, {
      policy: 'singleton',
      retryLimit: 0,
      expireInSeconds: 600,
    });
  }
  await boss.schedule(INDEX_VALUES_QUEUE, INDEX_VALUES_CRON, {}, { tz: 'Europe/Monaco' });
  await boss.work(INDEX_VALUES_QUEUE, async () => {
    await runIndexRefresh(deps);
  });
}
