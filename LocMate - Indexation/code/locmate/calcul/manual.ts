import type { PriceIndex } from '../enums';
import { compare, divide, fromBps, normalizeDecimal, ONE, parseDecimal, subtract } from './decimal';

/*
 * A value of an index typed by hand, the one way left when the INSEE could not give it
 * (docs/adr/0027, the review of 2026-11-07, G2). It is written as the INSEE writes the index, and
 * it stays near the values known: a typing error is refused, never computed with.
 */

/**
 * The text of a value typed by hand, as the INSEE writes the index: the ICC a whole number
 * (`DECIMALS="0"` in the BDM: « 2103 », « 2 103 »), the IRL with two decimals (« 148,37 »,
 * « 148.37 »). A point or a comma in an ICC is refused: « 2.103 », the thousands written the
 * French way, would read two. Null when the text is no such value.
 */
export function manualIndexValue(index: PriceIndex, text: string): string | null {
  const compact = text.replace(/[\s  ]/g, '');
  const pattern = index === 'icc' ? /^\d{1,6}$/ : /^\d{1,4}[.,]\d{2}$/;
  if (!pattern.test(compact)) return null;
  return normalizeDecimal(compact);
}

/** How far a value typed by hand may stand from the last one known: 25 % either way. */
export const MANUAL_VALUE_RANGE_BPS = 2_500;

/**
 * Whether a value typed by hand stands within the range of the last value known. The ICC moved
 * by 7,22 % at most in a year over 2022-2026 (the research, A.3): a quarter 25 % away is a typing
 * error, « 0.0001 » or « 2100000 » (the review, G2).
 */
export function manualValueInRange(value: string, lastKnown: string): boolean {
  const typed = parseDecimal(value);
  const known = parseDecimal(lastKnown);
  if (typed === null || known === null) return false;
  const variation = subtract(divide(typed, known), ONE);
  return (
    compare(variation, fromBps(MANUAL_VALUE_RANGE_BPS)) <= 0 &&
    compare(variation, fromBps(-MANUAL_VALUE_RANGE_BPS)) >= 0
  );
}
