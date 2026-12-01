import { z } from 'zod';
import {
  type IndexationDirection,
  type IndexationMethod,
  indexationDirectionSchema,
  indexationMethodSchema,
  type PriceIndex,
  type PublicationCriterion,
  priceIndexSchema,
  publicationCriterionSchema,
} from '../enums';
import { addMonthsToDate } from '../finance/rent-calls';
import { MAX_CENTS } from '../format/money';
import { normalizeDecimal } from './decimal';
import { type Quarter, quarterSchema } from './quarters';

/*
 * The indexation clause of a lease, as explicit data (docs/adr/0027): nothing of it is ever
 * guessed from the dates. The type is shared: the lease wizard (parcours locatif, T4) writes it,
 * the revision reads it. It replaces the conception's draft (§ 3.11): the clause of a protected
 * lease is an index clause too, its legal cap checked by hand (loi n° 1.235, art. 20).
 */

const isoDate = z.iso.date();

/** A positive decimal of an index, kept as the INSEE writes it: « 2103 », « 145.17 ». */
export const indexValueTextSchema = z
  .string()
  .trim()
  .max(20)
  .transform((value, ctx) => {
    const normalized = normalizeDecimal(value);
    if (normalized === null) {
      ctx.addIssue({ code: 'custom', message: 'Valeur d’indice invalide (ex. 2 103 ou 145,17)' });
      return z.NEVER;
    }
    return normalized;
  });

/** A rate in basis points: 300 is 3 %. A floor may be negative (a « tunnel » of ± 3 %). */
const bpsSchema = z.number().int().min(-10_000).max(10_000);

export const indexTermsSchema = z
  .object({
    kind: z.literal('index'),
    /** The ICC for every lease (call of 2026-11-04); the IRL for a lease signed on it. */
    index: priceIndexSchema,
    /** The quarter of the base index, fixed by the lease (« 2e trimestre 2026 », C14). */
    baseQuarter: quarterSchema,
    /** Its value, as the lease writes it (« soit {{indiceValeur}} »). */
    baseValue: indexValueTextSchema,
    /**
     * The day the base takes effect: the start of the lease, or for a lease taken over, the day
     * of the last revision made before LocMate. The base rent below is the rent of that day.
     */
    baseDate: isoDate,
    /**
     * The rent of the base, monthly: the method `base` revises it every time. À CONFIRMER : le
     * loyer stipulé au mois, l'arrondi changeant s'il l'est au trimestre ou à l'année (question 122).
     */
    baseRentCents: z.number().int().min(0).max(MAX_CENTS),
    /** « Première indexation » of the mockup, the anniversary by default. */
    firstRevisionDate: isoDate,
    /** « Fréquence (mois) »: 12 by default; a whole number of quarters, the index being quarterly. */
    periodMonths: z
      .number()
      .int()
      .min(3)
      .max(120)
      .refine((months) => months % 3 === 0, 'La périodicité compte des trimestres entiers'),
    method: indexationMethodSchema,
    direction: indexationDirectionSchema,
    /** « Plancher contractuel % »: the variation is never below it. */
    floorBps: bpsSchema.nullable(),
    /** « Plafond % (facultatif) »: the variation is never above it. */
    capBps: bpsSchema.nullable(),
    publicationCriterion: publicationCriterionSchema,
  })
  .refine((terms) => terms.firstRevisionDate > terms.baseDate, {
    path: ['firstRevisionDate'],
    message: 'La première révision tombe après la date de la base',
  })
  .refine(
    (terms) => terms.floorBps === null || terms.capBps === null || terms.floorBps <= terms.capBps,
    { path: ['capBps'], message: 'Le plafond ne peut pas être inférieur au plancher' },
  );

export const leaseIndexationTermsSchema = z.union([
  z.object({ kind: z.literal('none') }),
  indexTermsSchema,
]);
export type LeaseIndexationTerms = z.infer<typeof leaseIndexationTermsSchema>;
export type IndexTerms = Extract<LeaseIndexationTerms, { kind: 'index' }>;

/** How far the first revision may fall from one period after the base: a month either way. */
export const DISTORTION_TOLERANCE_DAYS = 31;

/**
 * A clause « en distorsion »: its first revision does not fall one period after its base, so that
 * a period of the index would revise the rent over another time (a base on 15/08 revised on 01/09;
 * a base of 2025 revised in 2028 on one year of the index). Flagged, never decided here: whether
 * such a clause holds is a point of law (the research, C.4 and C.5; the review of 2026-11-07,
 * M6). Null when the first revision falls one period after the base, a month either way.
 */
// À VALIDER PAR UN JURISTE : validité d'une clause en distorsion à Monaco. À CONFIRMER : la
// tolérance d'un mois (révision le 1er du mois qui suit l'anniversaire) (question 125).
export function clauseDistortion(
  terms: Pick<IndexTerms, 'baseDate' | 'firstRevisionDate' | 'periodMonths'>,
): { expected: string; days: number } | null {
  const expected = addMonthsToDate(terms.baseDate, terms.periodMonths);
  const days = Math.round(
    (Date.parse(`${terms.firstRevisionDate}T00:00:00Z`) - Date.parse(`${expected}T00:00:00Z`)) /
      86_400_000,
  );
  return Math.abs(days) > DISTORTION_TOLERANCE_DAYS ? { expected, days } : null;
}

/** The 12 months of the mockup's clause (« tous les 12 mois »). */
export const DEFAULT_PERIOD_MONTHS = 12;

/**
 * The floor prefilled once the agency ticks « Indexation minimale du loyer »: Maxime, R1.7.1.2
 * (« pré-rempli à 3 % et modifiable »); the mockup suggests 3 % too.
 */
export const SUGGESTED_FLOOR_BPS = 300;

/**
 * The defaults of a new clause, as data an agency checks before saving them:
 * - the ICC (call of 2026-11-04);
 * - « même trimestre », period of 12 months, first revision on the anniversary (the mockup);
 * - in chain, from the revision before, as the mockup's `applyIndexation`;
 * - symmetric: the rent follows the index both ways;
 * - no floor unless the agency's setting says so (Maxime, R1.7.1.1: « décochée par défaut »);
 * - published on the day of the Journal officiel, the reference the INSEE gives.
 */
// À CONFIRMER : l'ICC pour tous les baux, contre l'IRL avec un minimum de 3 % de l'engagement
// de Maxime (question 111) ; calcul en chaîne (maquette) ou toujours depuis la base du bail (112) ;
// plancher décoché par défaut (Maxime) ou coché (maquette), et sa validité (113) ; date du Journal
// officiel ou de l'INSEE (114).
export function defaultIndexTerms(input: {
  startDate: string;
  rentCents: number;
  baseQuarter: Quarter;
  baseValue: string;
  firstRevisionDate: string;
  floorBps?: number | null;
  index?: PriceIndex;
  method?: IndexationMethod;
  direction?: IndexationDirection;
  publicationCriterion?: PublicationCriterion;
}): IndexTerms {
  return {
    kind: 'index',
    index: input.index ?? 'icc',
    baseQuarter: input.baseQuarter,
    baseValue: normalizeDecimal(input.baseValue) ?? input.baseValue,
    baseDate: input.startDate,
    baseRentCents: input.rentCents,
    firstRevisionDate: input.firstRevisionDate,
    periodMonths: DEFAULT_PERIOD_MONTHS,
    method: input.method ?? 'chain',
    direction: input.direction ?? 'symmetric',
    floorBps: input.floorBps ?? null,
    capBps: null,
    publicationCriterion: input.publicationCriterion ?? 'journal_officiel',
  };
}
