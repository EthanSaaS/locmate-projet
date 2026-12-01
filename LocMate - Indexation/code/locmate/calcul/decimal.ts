/*
 * Exact arithmetic for the revision of a rent (docs/adr/0027): an index is a decimal written by
 * the INSEE (« 2103 », « 145.17 »), a rent a whole number of cents, and their ratio is kept as a
 * fraction of two big integers until the one rounding of the result. No floating point number
 * ever carries an amount (docs/domaine.md, « Argent »).
 */

/** A rational number `num / den`, `den` positive, not reduced. */
export interface Ratio {
  readonly num: bigint;
  readonly den: bigint;
}

export const ZERO: Ratio = { num: 0n, den: 1n };
export const ONE: Ratio = { num: 1n, den: 1n };

export function ratio(num: bigint, den: bigint): Ratio {
  if (den === 0n) throw new RangeError('division by zero');
  return den < 0n ? { num: -num, den: -den } : { num, den };
}

export function fromInteger(value: number | bigint): Ratio {
  return { num: BigInt(value), den: 1n };
}

/** Basis points as a ratio: 300 → 3 / 100. */
export function fromBps(bps: number): Ratio {
  return ratio(BigInt(bps), 10_000n);
}

/** Spaces a typed number may carry between its thousands: plain, no-break and narrow. */
const GROUP_SPACES = /[\s\u00a0\u202f]/g;
const DECIMAL = /^(\d+)(?:[.,](\d+))?$/;

/**
 * A positive decimal as the INSEE publishes it (« 2103 », « 148.06 ») or as an agent types it
 * (« 2 103 », « 145,17 »), exactly; null when it is no such number, or zero.
 */
export function parseDecimal(text: string): Ratio | null {
  const match = text.replace(GROUP_SPACES, '').match(DECIMAL);
  if (!match) return null;
  const whole = match[1] ?? '0';
  const fraction = match[2] ?? '';
  const num = BigInt(`${whole}${fraction}`);
  if (num === 0n) return null;
  return { num, den: 10n ** BigInt(fraction.length) };
}

/**
 * The canonical text of a decimal typed or read (« 145,17 » → « 145.17 », « 2 103 » →
 * « 2103 »), the form the database keeps; null when the text is no positive decimal.
 */
export function normalizeDecimal(text: string): string | null {
  const match = text.replace(GROUP_SPACES, '').match(DECIMAL);
  if (!match || parseDecimal(text) === null) return null;
  const whole = (match[1] ?? '0').replace(/^0+(?=\d)/, '');
  return match[2] === undefined ? whole : `${whole}.${match[2]}`;
}

/**
 * Whether two decimals, however written, are one number: « 2103 », « 2 103 » and « 2103,0 » are
 * (the review of 2026-11-07, n4). False when either is no positive decimal.
 */
export function sameDecimal(a: string, b: string): boolean {
  const left = parseDecimal(a);
  const right = parseDecimal(b);
  return left !== null && right !== null && compare(left, right) === 0;
}

export function add(a: Ratio, b: Ratio): Ratio {
  return ratio(a.num * b.den + b.num * a.den, a.den * b.den);
}

export function subtract(a: Ratio, b: Ratio): Ratio {
  return ratio(a.num * b.den - b.num * a.den, a.den * b.den);
}

export function multiply(a: Ratio, b: Ratio): Ratio {
  return ratio(a.num * b.num, a.den * b.den);
}

export function divide(a: Ratio, b: Ratio): Ratio {
  if (b.num === 0n) throw new RangeError('division by zero');
  return ratio(a.num * b.den, a.den * b.num);
}

/** -1, 0 or 1 as `a` is below, equal to or above `b`. */
export function compare(a: Ratio, b: Ratio): -1 | 0 | 1 {
  const left = a.num * b.den;
  const right = b.num * a.den;
  return left < right ? -1 : left > right ? 1 : 0;
}

/**
 * The nearest integer, a half going away from zero: 1 892,063 → 1 892, 0,5 → 1, −0,5 → −1.
 * The rounding of the research (`ROUND_HALF_UP` of its computations, « moitié vers le haut ») and,
 * for the positive amounts of a rent, the `Math.round` of the rest of the finances.
 */
export function roundHalfUp(value: Ratio): bigint {
  const negative = value.num < 0n;
  const magnitude = negative ? -value.num : value.num;
  const rounded = (2n * magnitude + value.den) / (2n * value.den);
  return negative ? -rounded : rounded;
}

/** A whole number of cents that a number can hold exactly. */
export function toSafeNumber(value: bigint): number {
  const result = Number(value);
  if (!Number.isSafeInteger(result)) throw new RangeError(`amount out of range: ${value}`);
  return result;
}

/** `cents × factor`, rounded once to the cent. */
export function scaleCents(cents: number, factor: Ratio): number {
  return toSafeNumber(roundHalfUp(multiply(fromInteger(cents), factor)));
}

/**
 * A variation as the mockup writes it (its `UA`): sign, two decimals, comma, « % » after a
 * no-break space: « +0,81 % », « -5,40 % », « +0,00 % ». Rounded half away from zero.
 */
export function formatSignedPercent(variation: Ratio): string {
  const hundredths = roundHalfUp(multiply(variation, fromInteger(10_000)));
  const sign = hundredths < 0n ? '-' : '+';
  const magnitude = hundredths < 0n ? -hundredths : hundredths;
  const whole = magnitude / 100n;
  const fraction = String(magnitude % 100n).padStart(2, '0');
  return `${sign}${whole},${fraction}\u00a0%`;
}

/** A rate in basis points as a clause writes it, before « % »: 300 → « 3 », 250 → « 2,5 ». */
export function formatBpsPercent(bps: number): string {
  return (bps / 100).toLocaleString('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

/** A decimal of an index as the French write it: « 2 103 », « 145,17 ». */
export function formatIndexValue(text: string): string {
  const normalized = normalizeDecimal(text) ?? text;
  const [whole = '', fraction] = normalized.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
  return fraction === undefined ? grouped : `${grouped},${fraction}`;
}
