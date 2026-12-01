import { z } from 'zod';

/*
 * The quarters of a quarterly index, written as the SDMX service of the INSEE writes them
 * (`TIME_PERIOD="2026-Q2"`), shown as the mockup's lease writes them (« 2e trimestre 2026 », its
 * clause « l'indice du {{indiceTrimestre}} trimestre {{indiceAnnee}} ») or its task (« T2 2026 »).
 */

export const QUARTER_PATTERN = /^(\d{4})-Q([1-4])$/;

export type Quarter = `${number}-Q${1 | 2 | 3 | 4}`;

export const quarterSchema = z
  .string()
  .regex(QUARTER_PATTERN, 'Trimestre attendu sous la forme 2026-Q2')
  .transform((value) => value as Quarter);

export function isQuarter(value: string): value is Quarter {
  return QUARTER_PATTERN.test(value);
}

function parts(quarter: string): { year: number; number: number } {
  const match = quarter.match(QUARTER_PATTERN);
  if (!match) throw new RangeError(`invalid quarter ${quarter}`);
  return { year: Number(match[1]), number: Number(match[2]) };
}

export function quarterOf(year: number, number: number): Quarter {
  return `${year}-Q${number}` as Quarter;
}

/** The quarter `count` quarters after (or before) another: « 2025-Q2 » + 4 → « 2026-Q2 ». */
export function shiftQuarter(quarter: string, count: number): Quarter {
  const { year, number } = parts(quarter);
  const index = year * 4 + (number - 1) + count;
  return quarterOf(Math.floor(index / 4), (index % 4) + 1);
}

/** The quarter holding a calendar day. */
export function quarterOfDay(isoDate: string): Quarter {
  const month = Number(isoDate.slice(5, 7));
  return quarterOf(Number(isoDate.slice(0, 4)), Math.floor((month - 1) / 3) + 1);
}

/** The last day of a quarter: the day its period ends. */
export function quarterEnd(quarter: string): string {
  const { year, number } = parts(quarter);
  const end = new Date(Date.UTC(year, number * 3, 0));
  return end.toISOString().slice(0, 10);
}

/** « 2e trimestre 2026 », « 1er trimestre 2026 »: the words of the lease. */
export function quarterLabel(quarter: string): string {
  const { year, number } = parts(quarter);
  return `${number === 1 ? '1er' : `${number}e`} trimestre ${year}`;
}

/** « T2 2026 »: the words of the mockup's task (its `refPeriod`). */
export function quarterShortLabel(quarter: string): string {
  const { year, number } = parts(quarter);
  return `T${number} ${year}`;
}
