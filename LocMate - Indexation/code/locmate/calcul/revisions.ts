import type {
  LeaseIndexationStatus,
  PriceIndex,
  PublicationCriterion,
  RentFrequency,
} from '../enums';
import { addMonthsToDate, shiftIsoDate } from '../finance/rent-calls';
import { type RentChange, rentParts } from '../finance/rhythm';
import { type Quarter, quarterEnd, shiftQuarter } from './quarters';
import type { IndexTerms } from './terms';

/*
 * The revisions a clause sets over time (docs/adr/0027), the mockup's `DD` and `eY`: from the
 * first revision, one every period; each compares the quarter of the base shifted by as many
 * periods. A revision is due until the agency decides on it (applied, or left aside): never
 * dropped after a few days, since an unapplied indexation blocks the notices (cahier § 12).
 */

/** What the agency decided on a revision of the lease, as the history keeps it. */
export interface IndexationDecision {
  revisionDate: string;
  status: LeaseIndexationStatus;
  /** The quarter compared and its value, which becomes the reference of the next revision. */
  newQuarter: string;
  newValue: string;
  oldRentCents: number;
  /** The rent retained; the old one for a revision left aside. */
  newRentCents: number;
}

/** The day of the revision `sequence` (1 for the first): the first one, plus whole periods. */
export function revisionDate(terms: IndexTerms, sequence: number): string {
  return addMonthsToDate(terms.firstRevisionDate, (sequence - 1) * terms.periodMonths);
}

/** The quarter the revision `sequence` compares: the base's, as many periods later. */
export function revisionQuarter(terms: IndexTerms, sequence: number): Quarter {
  return shiftQuarter(terms.baseQuarter, (sequence * terms.periodMonths) / 3);
}

/** The decisions taken under the clause, after its base, in order. */
export function decisionsOf(
  terms: IndexTerms,
  decisions: readonly IndexationDecision[],
): IndexationDecision[] {
  return decisions
    .filter((decision) => decision.revisionDate > terms.baseDate)
    .sort((a, b) => a.revisionDate.localeCompare(b.revisionDate));
}

export interface NextRevision {
  /** Its rank under the clause: 1 for the first revision. */
  sequence: number;
  date: string;
  /** The quarter compared, and the reference it is compared to with its value. */
  quarter: Quarter;
  referenceQuarter: string;
  referenceValue: string;
  /** Revisions whose day has come and that nobody decided on, this one included (D.2). */
  overdueCount: number;
}

/**
 * The next revision nobody decided on: the first day of the clause after the last decision, on a
 * quarter after the one it compared. A revision is one year of the index, whatever its day: a
 * clause whose days moved never compares that year again (the review of 2026-11-07, G1). Null
 * once it falls on or after the end of the lease (the mockup: before its end). In chain, the
 * reference is the index of the last decision, a revision left aside included, so that each
 * revision compares a year of the index; from the base, the base.
 */
export function nextRevision(
  terms: IndexTerms,
  decisions: readonly IndexationDecision[],
  leaseEnd: string | null,
  today: string,
): NextRevision | null {
  const decided = decisionsOf(terms, decisions);
  const last = decided.at(-1);
  let sequence = 1;
  // A lease of a few decades holds a few dozen revisions: the bound is a safety net only.
  while (
    last &&
    (revisionDate(terms, sequence) <= last.revisionDate ||
      revisionQuarter(terms, sequence) <= last.newQuarter) &&
    sequence < 1200
  ) {
    sequence += 1;
  }
  const date = revisionDate(terms, sequence);
  if (leaseEnd !== null && date >= leaseEnd) return null;
  let overdueCount = 0;
  for (let rank = sequence; rank < sequence + 1200; rank += 1) {
    const day = revisionDate(terms, rank);
    if (day > today || (leaseEnd !== null && day >= leaseEnd)) break;
    overdueCount += 1;
  }
  const chained = terms.method === 'chain' && last !== undefined;
  return {
    sequence,
    date,
    quarter: revisionQuarter(terms, sequence),
    referenceQuarter: chained ? last.newQuarter : terms.baseQuarter,
    referenceValue: chained ? last.newValue : terms.baseValue,
    overdueCount,
  };
}

/**
 * Whether a revision shows among the tasks: from a month before its day (the mockup: « affichées
 * un mois avant la date anniversaire »), and late from its day on.
 */
export function revisionShown(date: string, today: string): boolean {
  return addMonthsToDate(date, -1) <= today;
}

export function revisionLate(date: string, today: string): boolean {
  return today >= date;
}

/** A value of an index as LocMate knows it. */
export interface KnownIndexValue {
  quarter: string;
  value: string;
  /** Day of the Journal officiel (`DATE_JO`), when the INSEE gives it. */
  journalOn: string | null;
  /** Normal value (`OBS_STATUS` A) or revised (R): the formula of the INSEE takes « la valeur définitive ». */
  definitive: boolean;
}

/**
 * The days the INSEE takes at most to release a quarter after its end, as measured (the research,
 * A.3): the ICC 77 to 89 days over 2022-2026; the IRL on the 15th of the month after (one release
 * read, 2026-10-15), a month allowed. The Journal officiel follows 1 to 8 days later.
 */
// À CONFIRMER : délais mesurés, l'INSEE ne publiant aucun calendrier lisible par une machine ;
// pour l'IRL, une seule parution relevée ; une saisie confirmée par une seule personne (question
// 115).
export const RELEASE_DAYS: Readonly<Record<PriceIndex, number>> = { icc: 89, irl: 31 };
export const JOURNAL_DAYS = 8;

/**
 * The day by which a quarter should be out under the criterion of a clause. Nothing is computed
 * from it: only the entry by hand waits for it, so that no value is typed before the INSEE
 * could have published it (the review of 2026-11-07, G2).
 */
export function expectedReleaseDay(
  index: PriceIndex,
  quarter: string,
  criterion: PublicationCriterion,
): string {
  const days = RELEASE_DAYS[index] + (criterion === 'journal_officiel' ? JOURNAL_DAYS : 0);
  return shiftIsoDate(quarterEnd(quarter), days);
}

/**
 * Whether a value counts as published on a day: on the day of its Journal officiel, or as soon as
 * the INSEE released it, which its presence in LocMate proves (it is read after the release).
 */
export function publishedOn(
  value: KnownIndexValue,
  criterion: PublicationCriterion,
  today: string,
): boolean {
  if (criterion === 'insee') return true;
  return value.journalOn !== null && value.journalOn <= today;
}

/** The rent of a lease over time: the rent before the first revision applied, then its changes. */
export function rentScheduleOf(
  leaseRentCents: number,
  decisions: readonly IndexationDecision[],
): { rentCents: number; rentChanges: RentChange[] } {
  const applied = decisions
    .filter((decision) => decision.status === 'applied')
    .sort((a, b) => a.revisionDate.localeCompare(b.revisionDate));
  return {
    rentCents: applied[0]?.oldRentCents ?? leaseRentCents,
    rentChanges: applied.map((decision) => ({
      effectiveFrom: decision.revisionDate,
      rentCents: decision.newRentCents,
    })),
  };
}

/** A notice already issued, as billed. */
export interface BilledCall {
  id: string;
  periodStart: string;
  periodEnd: string;
  frequency: RentFrequency;
}

export interface CatchUpLine {
  rentCallId: string;
  periodStart: string;
  periodEnd: string;
  /** What the notice owes more (or less) with the revision: positive, a complement; negative, a credit. */
  deltaCents: number;
}

/**
 * The catch-up (« rappel ») of a revision applied after notices were issued (the research, D.1,
 * D.2, D.4): for each, what its days owe with the revision less what they owed without it, part by
 * part, to the day. Notices that end before the revision owe nothing more.
 */
export function catchUpLines(
  calls: readonly BilledCall[],
  before: { rentCents: number; rentChanges: readonly RentChange[] },
  after: { rentCents: number; rentChanges: readonly RentChange[] },
  from: string,
): CatchUpLine[] {
  const owed = (
    schedule: { rentCents: number; rentChanges: readonly RentChange[] },
    call: BilledCall,
  ) =>
    rentParts(schedule, call.frequency, { start: call.periodStart, end: call.periodEnd }).reduce(
      (sum, part) => sum + part.rentCents,
      0,
    );
  return calls
    .filter((call) => call.periodEnd >= from)
    .sort((a, b) => a.periodStart.localeCompare(b.periodStart))
    .map((call) => ({
      rentCallId: call.id,
      periodStart: call.periodStart,
      periodEnd: call.periodEnd,
      deltaCents: owed(after, call) - owed(before, call),
    }))
    .filter((line) => line.deltaCents !== 0);
}
