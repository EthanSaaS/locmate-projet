import type { IndexationDirection, IndexationMethod } from '../enums';
import {
  add,
  compare,
  divide,
  fromBps,
  fromInteger,
  multiply,
  ONE,
  parseDecimal,
  type Ratio,
  ratio,
  roundHalfUp,
  scaleCents,
  subtract,
  toSafeNumber,
  ZERO,
} from './decimal';

/*
 * One revision of a rent on an index (docs/adr/0027), the mockup's `zM` in exact arithmetic:
 *   nouveau loyer = loyer × nouvel indice ÷ indice de référence (cahier § 12, l. 540),
 * then the floor, then the cap of the clause, as the mockup tests them, then the direction of the
 * clause; one rounding, to the cent, half up, on the amount the lease stipulates. In chain (the
 * mockup), from the rent in force and the index of the revision before; from the base, always
 * from the rent and the index of the base, the bounds then holding on the change of the year.
 */

export interface RevisionInput {
  method: IndexationMethod;
  direction: IndexationDirection;
  floorBps: number | null;
  capBps: number | null;
  /** The rent in force the day before the revision, in cents of the stipulated amount. */
  previousRentCents: number;
  /** Base method: the rent of the base. Ignored in chain. */
  baseRentCents: number;
  /** In chain, the index of the revision before (the base for the first); else the base index. */
  referenceIndex: string;
  newIndex: string;
}

export interface RevisionResult {
  /** The rent the index alone gives, rounded once: « Loyer de référence … = … ». */
  rawRentCents: number;
  /** The rent retained. */
  newRentCents: number;
  /** New index ÷ reference index − 1, exact. */
  indexVariation: Ratio;
  /**
   * « Variation appliquée »: the variation of the index in chain, or the floor or the cap that
   * replaced it; from the base, the change of the year of the rent (`appliedVariationOf`).
   */
  appliedVariation: Ratio;
  floorApplied: boolean;
  capApplied: boolean;
  /** A clause « à la hausse seulement » kept the rent where it was. */
  upwardOnlyApplied: boolean;
  /**
   * The rent goes down: « Indice en baisse et pas de plancher au bail : résultat à valider par
   * l'agence avant application » (the mockup's `needsValidation`), whatever bound played.
   */
  decrease: boolean;
}

export class RevisionInputError extends Error {}

function indexOf(text: string): Ratio {
  const value = parseDecimal(text);
  if (value === null) throw new RevisionInputError(`invalid index value ${text}`);
  return value;
}

/** The revision of one rent; throws `RevisionInputError` on an index that is no positive number. */
export function reviseRent(input: RevisionInput): RevisionResult {
  const reference = indexOf(input.referenceIndex);
  const next = indexOf(input.newIndex);
  const indexRatio = divide(next, reference);
  const indexVariation = subtract(indexRatio, ONE);
  const previous = input.previousRentCents;
  const floor = input.floorBps === null ? null : fromBps(input.floorBps);
  const cap = input.capBps === null ? null : fromBps(input.capBps);
  const atRate = (rate: Ratio) => scaleCents(previous, add(ONE, rate));
  let rawRentCents: number;
  let newRentCents: number;
  let floorApplied = false;
  let capApplied = false;
  if (input.method === 'chain') {
    rawRentCents = scaleCents(previous, indexRatio);
    // The bounds hold on the variation of the index, as the mockup compares them.
    let applied = indexVariation;
    if (floor !== null && compare(applied, floor) < 0) {
      applied = floor;
      floorApplied = true;
    }
    if (cap !== null && compare(applied, cap) > 0) {
      applied = cap;
      capApplied = true;
      floorApplied = false;
    }
    newRentCents = applied === indexVariation ? rawRentCents : atRate(applied);
  } else {
    rawRentCents = scaleCents(input.baseRentCents, indexRatio);
    // From the base, the bounds hold on the change of the year (the research, C.2).
    newRentCents = rawRentCents;
    if (floor !== null && newRentCents < atRate(floor)) {
      newRentCents = atRate(floor);
      floorApplied = true;
    }
    if (cap !== null && newRentCents > atRate(cap)) {
      newRentCents = atRate(cap);
      capApplied = true;
      floorApplied = false;
    }
  }
  let upwardOnlyApplied = false;
  if (input.direction === 'upward_only' && newRentCents < previous) {
    newRentCents = previous;
    upwardOnlyApplied = true;
  }
  return {
    rawRentCents,
    newRentCents,
    indexVariation,
    appliedVariation: appliedVariationOf({
      method: input.method,
      floorApplied,
      capApplied,
      upwardOnlyApplied,
      floorBps: input.floorBps,
      capBps: input.capBps,
      referenceIndex: input.referenceIndex,
      newIndex: input.newIndex,
      previousRentCents: previous,
      newRentCents,
    }),
    floorApplied,
    capApplied,
    upwardOnlyApplied,
    decrease: newRentCents < previous,
  };
}

/**
 * « Variation appliquée », as the mockup's letter and notice print it (its `zM`'s `applied`): in
 * chain, the variation of the index, or the floor or the cap that replaced it; from the base, the
 * change of the year of the rent; nothing when a clause « à la hausse » held the rent. Computed
 * again from what a decision keeps.
 */
export function appliedVariationOf(decision: {
  method: IndexationMethod;
  floorApplied: boolean;
  capApplied: boolean;
  upwardOnlyApplied: boolean;
  floorBps: number | null;
  capBps: number | null;
  referenceIndex: string;
  newIndex: string;
  previousRentCents: number;
  newRentCents: number;
}): Ratio {
  if (decision.upwardOnlyApplied) return ZERO;
  if (decision.method === 'chain') {
    if (decision.capApplied && decision.capBps !== null) return fromBps(decision.capBps);
    if (decision.floorApplied && decision.floorBps !== null) return fromBps(decision.floorBps);
    return subtract(divide(indexOf(decision.newIndex), indexOf(decision.referenceIndex)), ONE);
  }
  if (decision.previousRentCents === 0) return ZERO;
  return subtract(ratio(BigInt(decision.newRentCents), BigInt(decision.previousRentCents)), ONE);
}

/**
 * An amount prorated to the day, rounded once: `amount × days ÷ periodDays`. The regularization of
 * a period paid in advance when the rent changes within it (the research, D.4 and F.5).
 */
export function prorataCents(amountCents: number, days: number, periodDays: number): number {
  if (periodDays <= 0 || days < 0 || days > periodDays) {
    throw new RangeError(`invalid prorata ${days} / ${periodDays}`);
  }
  return toSafeNumber(
    roundHalfUp(multiply(fromInteger(amountCents), ratio(BigInt(days), BigInt(periodDays)))),
  );
}
