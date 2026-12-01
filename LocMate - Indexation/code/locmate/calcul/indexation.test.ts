import { describe, expect, it } from 'vitest';
import { manualIndexValueSchema } from '../contracts/indexation';
import { leaseSchedule } from '../finance/rhythm';
import {
  compare,
  formatIndexValue,
  formatSignedPercent,
  normalizeDecimal,
  parseDecimal,
  ratio,
  roundHalfUp,
  sameDecimal,
} from './decimal';
import { MANUAL_VALUE_RANGE_BPS, manualIndexValue, manualValueInRange } from './manual';
import {
  quarterEnd,
  quarterLabel,
  quarterOfDay,
  quarterShortLabel,
  shiftQuarter,
} from './quarters';
import { prorataCents, type RevisionInput, reviseRent } from './revise';
import {
  catchUpLines,
  expectedReleaseDay,
  type IndexationDecision,
  nextRevision,
  publishedOn,
  rentScheduleOf,
  revisionDate,
  revisionLate,
  revisionQuarter,
  revisionShown,
} from './revisions';
import { clauseDistortion, defaultIndexTerms, type IndexTerms, indexTermsSchema } from './terms';

/*
 * The cases of the research of 2026-11-04 (locmate-notes/2026-11-04-indexation-icc,
 * recherche-externe.md, parts C, D and F), amounts included. The values of the ICC are those of
 * the BDM of the INSEE, series 000008630, as archived that day
 * (sources/bdm-sdmx-000008630-2026-11-04.xml); the rent of 2 000 € a month is the research's
 * illustration.
 */
const ICC: Record<string, string> = {
  '1998-Q4': '1074',
  '1999-Q4': '1065',
  '2000-Q4': '1127',
  '2001-Q4': '1140',
  '2022-Q1': '1948',
  '2022-Q2': '1966',
  '2023-Q1': '2077',
  '2023-Q2': '2123',
  '2023-Q3': '2106',
  '2023-Q4': '2162',
  '2024-Q1': '2227',
  '2024-Q2': '2205',
  '2024-Q4': '2108',
  '2025-Q1': '2146',
  '2025-Q2': '2086',
  '2026-Q1': '2084',
  '2026-Q2': '2103',
};

function icc(quarter: string): string {
  const value = ICC[quarter];
  if (!value) throw new Error(`no ICC for ${quarter}`);
  return value;
}

const RENT = 200_000;

function revise(overrides: Partial<RevisionInput> & Pick<RevisionInput, 'newIndex'>) {
  return reviseRent({
    method: 'chain',
    direction: 'symmetric',
    floorBps: null,
    capBps: null,
    previousRentCents: RENT,
    baseRentCents: RENT,
    referenceIndex: icc('2024-Q2'),
    ...overrides,
  });
}

/** Revisions year after year, each from the rent the previous one retained (chain or base). */
function revisions(
  method: 'chain' | 'base',
  quarters: string[],
  bounds: Pick<RevisionInput, 'floorBps' | 'capBps'>,
): { raw: number; rent: number }[] {
  const [base, ...rest] = quarters;
  if (!base) throw new Error('no base');
  let previous = RENT;
  let reference = icc(base);
  return rest.map((quarter) => {
    const result = reviseRent({
      method,
      direction: 'symmetric',
      ...bounds,
      previousRentCents: previous,
      baseRentCents: RENT,
      referenceIndex: method === 'chain' ? reference : icc(base),
      newIndex: icc(quarter),
    });
    previous = result.newRentCents;
    reference = icc(quarter);
    return { raw: result.rawRentCents, rent: result.newRentCents };
  });
}

describe('decimal arithmetic', () => {
  it('reads the INSEE and the agents alike, and refuses what is no positive number', () => {
    expect(parseDecimal('2103')).toEqual({ num: 2103n, den: 1n });
    expect(parseDecimal('148.06')).toEqual({ num: 14806n, den: 100n });
    expect(parseDecimal('145,17')).toEqual({ num: 14517n, den: 100n });
    expect(parseDecimal('2\u202f103')).toEqual({ num: 2103n, den: 1n });
    for (const wrong of ['', '0', '0,00', '-3', '1e3', '12,3,4', 'abc']) {
      expect(parseDecimal(wrong)).toBeNull();
    }
    expect(normalizeDecimal(' 145,17 ')).toBe('145.17');
    expect(normalizeDecimal('02 103')).toBe('2103');
    expect(normalizeDecimal('0')).toBeNull();
    expect(formatIndexValue('2103')).toBe('2\u202f103');
    expect(formatIndexValue('145.17')).toBe('145,17');
    // One number however written (the review of 2026-11-07, n4): a clause sent again with
    // « 2103.0 » is the same clause.
    expect(sameDecimal('2103', '2 103')).toBe(true);
    expect(sameDecimal('2103', '2103.0')).toBe(true);
    expect(sameDecimal('2103', '2103,00')).toBe(true);
    expect(sameDecimal('148.1', '148.10')).toBe(true);
    expect(sameDecimal('2103', '2103.1')).toBe(false);
    expect(sameDecimal('2103', '')).toBe(false);
    expect(sameDecimal('0', '0')).toBe(false);
  });

  it('rounds half away from zero, as the research does', () => {
    expect(roundHalfUp(ratio(1n, 2n))).toBe(1n);
    expect(roundHalfUp(ratio(-1n, 2n))).toBe(-1n);
    expect(roundHalfUp(ratio(5n, 2n))).toBe(3n);
    expect(roundHalfUp(ratio(1_892_063n, 1000n))).toBe(1892n);
    expect(compare(ratio(1n, 3n), ratio(2n, 6n))).toBe(0);
  });

  it('writes a variation as the INSEE publishes it', () => {
    // −5,40 % for the T2 2025 (IR n° 241), +0,81 % for the T2 2026 (IR n° 229).
    const fall = reviseRent({
      method: 'chain',
      direction: 'symmetric',
      floorBps: null,
      capBps: null,
      previousRentCents: RENT,
      baseRentCents: RENT,
      referenceIndex: icc('2024-Q2'),
      newIndex: icc('2025-Q2'),
    });
    expect(formatSignedPercent(fall.indexVariation)).toBe('-5,40\u00a0%');
    const rise = revise({ referenceIndex: icc('2025-Q2'), newIndex: icc('2026-Q2') });
    expect(formatSignedPercent(rise.indexVariation)).toBe('+0,81\u00a0%');
  });
});

describe('« variation appliquée », as the letter and the notice print it', () => {
  it('the index in chain, else the floor or the cap; the change of the year from the base', () => {
    // +0,81 % for the T2 2026, though 7 863,57 € ÷ 7 800 € gives 0,815 %.
    const rise = revise({
      previousRentCents: 780_000,
      referenceIndex: icc('2025-Q2'),
      newIndex: icc('2026-Q2'),
    });
    expect(rise.newRentCents).toBe(786_357);
    expect(formatSignedPercent(rise.appliedVariation)).toBe('+0,81\u00a0%');
    const floor = revise({ newIndex: icc('2025-Q2'), floorBps: 300 });
    expect(formatSignedPercent(floor.appliedVariation)).toBe('+3,00\u00a0%');
    const upward = revise({ newIndex: icc('2025-Q2'), direction: 'upward_only' });
    expect(formatSignedPercent(upward.appliedVariation)).toBe('+0,00\u00a0%');
    const base = revise({
      method: 'base',
      previousRentCents: 206_000,
      newIndex: icc('2026-Q2'),
      floorBps: 300,
    });
    expect(formatSignedPercent(base.appliedVariation)).toBe('+3,00\u00a0%');
  });
});

describe('quarters', () => {
  it('shifts, bounds and names a quarter', () => {
    expect(shiftQuarter('2025-Q2', 4)).toBe('2026-Q2');
    expect(shiftQuarter('2025-Q1', -2)).toBe('2024-Q3');
    expect(quarterOfDay('2026-11-04')).toBe('2026-Q4');
    expect(quarterEnd('2024-Q1')).toBe('2024-03-31');
    expect(quarterLabel('2026-Q2')).toBe('2e trimestre 2026');
    expect(quarterLabel('2026-Q1')).toBe('1er trimestre 2026');
    expect(quarterShortLabel('2026-Q2')).toBe('T2 2026');
  });
});

describe('F.1: lease of 01/11/2024, base ICC T2 2024, revised on the T2', () => {
  it('2 000 × 2 086 ÷ 2 205 = 1 892,06 €, then 1 907,48 € in chain as from the base', () => {
    const first = revise({ newIndex: icc('2025-Q2') });
    expect(first.rawRentCents).toBe(189_206);
    expect(first.newRentCents).toBe(189_206);
    expect(first.decrease).toBe(true);
    const chain = revise({
      previousRentCents: first.newRentCents,
      referenceIndex: icc('2025-Q2'),
      newIndex: icc('2026-Q2'),
    });
    expect(chain.newRentCents).toBe(190_748);
    const base = revise({
      method: 'base',
      previousRentCents: first.newRentCents,
      newIndex: icc('2026-Q2'),
    });
    expect(base.newRentCents).toBe(190_748);
    expect(chain.decrease).toBe(false);
  });

  it('the amount stipulated sets the rounding: yearly, quarterly or monthly (C.3)', () => {
    const on = (previousRentCents: number) =>
      revise({ previousRentCents, newIndex: icc('2025-Q2') }).newRentCents;
    expect(on(2_400_000)).toBe(2_270_476);
    expect(on(600_000)).toBe(567_619);
    expect(3 * on(200_000)).toBe(567_618);
  });
});

describe('F.2: the same lease with a floor of 3 %', () => {
  it('2 060,00 €, then 2 121,80 € whatever the method', () => {
    const first = revise({ newIndex: icc('2025-Q2'), floorBps: 300 });
    expect(first).toMatchObject({ rawRentCents: 189_206, newRentCents: 206_000 });
    expect(first.floorApplied).toBe(true);
    expect(first.decrease).toBe(false);
    expect(first.newRentCents - first.rawRentCents).toBe(16_794);
    const chain = revise({
      previousRentCents: 206_000,
      referenceIndex: icc('2025-Q2'),
      newIndex: icc('2026-Q2'),
      floorBps: 300,
    });
    expect(chain).toMatchObject({ rawRentCents: 207_679, newRentCents: 212_180 });
    const base = revise({
      method: 'base',
      previousRentCents: 206_000,
      newIndex: icc('2026-Q2'),
      floorBps: 300,
    });
    expect(base).toMatchObject({ rawRentCents: 190_748, newRentCents: 212_180 });
    expect(base.floorApplied).toBe(true);
    // 214,32 € a month above the symmetric clause in 2026.
    expect(base.newRentCents - base.rawRentCents).toBe(21_432);
  });
});

describe('F.3: variants of the clause against the fall of the index', () => {
  it('a) symmetric, b) upward only, c) floor of 3 %, d) tunnel of ± 3 %', () => {
    const symmetric = revise({ newIndex: icc('2025-Q2') });
    expect(symmetric.newRentCents).toBe(189_206);
    expect(
      revise({
        previousRentCents: symmetric.newRentCents,
        referenceIndex: icc('2025-Q2'),
        newIndex: icc('2026-Q2'),
      }).newRentCents,
    ).toBe(190_748);

    const upward = revise({ newIndex: icc('2025-Q2'), direction: 'upward_only' });
    expect(upward).toMatchObject({ newRentCents: 200_000, upwardOnlyApplied: true });
    expect(upward.decrease).toBe(false);
    // b) compared with the index of the revision before (T2 2025): 2 016,30 €.
    expect(
      revise({
        direction: 'upward_only',
        referenceIndex: icc('2025-Q2'),
        newIndex: icc('2026-Q2'),
      }).newRentCents,
    ).toBe(201_630);

    const floor = revise({ newIndex: icc('2025-Q2'), floorBps: 300 });
    expect(floor.newRentCents).toBe(206_000);
    expect(
      revise({
        previousRentCents: 206_000,
        referenceIndex: icc('2025-Q2'),
        newIndex: icc('2026-Q2'),
        floorBps: 300,
      }).newRentCents,
    ).toBe(212_180);

    const tunnel = revise({ newIndex: icc('2025-Q2'), floorBps: -300, capBps: 300 });
    expect(tunnel).toMatchObject({ newRentCents: 194_000, floorApplied: true, decrease: true });
    expect(
      revise({
        previousRentCents: 194_000,
        referenceIndex: icc('2025-Q2'),
        newIndex: icc('2026-Q2'),
        floorBps: -300,
        capBps: 300,
      }).newRentCents,
    ).toBe(195_581);
  });
});

describe('C.2: from the base or in chain', () => {
  it('a cap of 3 % a year from 2022: the base recovers what the cap held back', () => {
    const quarters = ['2022-Q1', '2023-Q1', '2024-Q1', '2025-Q1', '2026-Q1'];
    expect(revisions('chain', quarters, { floorBps: null, capBps: 300 })).toEqual([
      { raw: 213_244, rent: 206_000 },
      { raw: 220_877, rent: 212_180 },
      { raw: 204_463, rent: 204_463 },
      { raw: 198_556, rent: 198_556 },
    ]);
    expect(revisions('base', quarters, { floorBps: null, capBps: 300 })).toEqual([
      { raw: 213_244, rent: 206_000 },
      { raw: 228_645, rent: 212_180 },
      { raw: 220_329, rent: 218_545 },
      { raw: 213_963, rent: 213_963 },
    ]);
  });

  it('a floor of 3 % on the real series of 1998 to 2001: 58,12 € then 59,87 € apart', () => {
    const quarters = ['1998-Q4', '1999-Q4', '2000-Q4', '2001-Q4'];
    const floor = { floorBps: 300, capBps: null };
    expect(revisions('chain', quarters, floor).map((row) => row.rent)).toEqual([
      206_000, 217_992, 224_532,
    ]);
    expect(revisions('base', quarters, floor).map((row) => row.rent)).toEqual([
      206_000, 212_180, 218_545,
    ]);
  });

  it('the rounding between two revisions parts them by one cent (F.4, 01/11/2024)', () => {
    const quarters = ['2022-Q2', '2023-Q2', '2024-Q2'];
    const none = { floorBps: null, capBps: null };
    expect(revisions('chain', quarters, none).map((row) => row.rent)).toEqual([215_972, 224_314]);
    expect(revisions('base', quarters, none).map((row) => row.rent)).toEqual([215_972, 224_313]);
  });

  it('C.4: « dernier indice publié » on 1 April 2024 differs by its criterion', () => {
    // On 01/04/2024, the T4 2023 is released by the INSEE (29/03) but not yet in the Journal
    // officiel (04/04): five quarters compared instead of four.
    const t4 = {
      quarter: '2023-Q4',
      value: icc('2023-Q4'),
      journalOn: '2024-04-04',
      definitive: true,
    };
    expect(publishedOn(t4, 'insee', '2024-04-01')).toBe(true);
    expect(publishedOn(t4, 'journal_officiel', '2024-04-01')).toBe(false);
    expect(publishedOn(t4, 'journal_officiel', '2024-04-04')).toBe(true);
    expect(revise({ referenceIndex: icc('2023-Q4'), newIndex: icc('2024-Q4') }).newRentCents).toBe(
      195_005,
    );
    expect(revise({ referenceIndex: icc('2023-Q3'), newIndex: icc('2024-Q4') }).newRentCents).toBe(
      200_190,
    );
  });
});

/** The clause of F.4: lease of 01/11/2022, base T2 2022, revised every 1 November. */
function clauseF4(method: 'chain' | 'base' = 'chain'): IndexTerms {
  return {
    ...defaultIndexTerms({
      startDate: '2022-11-01',
      rentCents: RENT,
      baseQuarter: '2022-Q2',
      baseValue: icc('2022-Q2'),
      firstRevisionDate: '2023-11-01',
    }),
    method,
  };
}

/** The monthly notices of a period, billed 2 000 € each. */
function monthlyCalls(from: string, count: number) {
  return Array.from({ length: count }, (_, index) => {
    const start = shiftMonth(from, index);
    return {
      id: `call-${start}`,
      periodStart: start,
      periodEnd: lastDay(start),
      frequency: 'monthly' as const,
    };
  });
}

function shiftMonth(day: string, months: number): string {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.toISOString().slice(0, 10);
}

function lastDay(day: string): string {
  const date = new Date(`${day}T00:00:00Z`);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0))
    .toISOString()
    .slice(0, 10);
}

describe('D.2 and F.4: two revisions forgotten, then caught up year by year', () => {
  it('the tasks start with the oldest revision, two of them late on 01/03/2025', () => {
    const terms = clauseF4();
    expect(revisionDate(terms, 1)).toBe('2023-11-01');
    expect(revisionQuarter(terms, 1)).toBe('2023-Q2');
    expect(revisionQuarter(terms, 2)).toBe('2024-Q2');
    expect(nextRevision(terms, [], '2028-10-31', '2025-03-01')).toEqual({
      sequence: 1,
      date: '2023-11-01',
      quarter: '2023-Q2',
      referenceQuarter: '2022-Q2',
      referenceValue: '1966',
      overdueCount: 2,
    });
  });

  it('each revision applied adds its catch-up: 2 889,16 € from the base, 2 889,20 € in chain', () => {
    for (const [method, second, total] of [
      ['base', 224_313, 288_916],
      ['chain', 224_314, 288_920],
    ] as const) {
      const terms = clauseF4(method);
      const calls = monthlyCalls('2023-11-01', 16);
      const first = reviseRent({
        method,
        direction: 'symmetric',
        floorBps: null,
        capBps: null,
        previousRentCents: RENT,
        baseRentCents: RENT,
        referenceIndex: terms.baseValue,
        newIndex: icc('2023-Q2'),
      });
      expect(first.newRentCents).toBe(215_972);
      const decided: IndexationDecision[] = [
        {
          revisionDate: '2023-11-01',
          status: 'applied',
          newQuarter: '2023-Q2',
          newValue: icc('2023-Q2'),
          oldRentCents: RENT,
          newRentCents: first.newRentCents,
        },
      ];
      const firstLines = catchUpLines(
        calls,
        rentScheduleOf(RENT, []),
        rentScheduleOf(RENT, decided),
        '2023-11-01',
      );
      expect(firstLines).toHaveLength(16);
      const firstTotal = firstLines.reduce((sum, line) => sum + line.deltaCents, 0);
      expect(firstTotal).toBe(16 * 15_972);

      const next = nextRevision(terms, decided, '2028-10-31', '2025-03-01');
      expect(next).toMatchObject({ sequence: 2, date: '2024-11-01', quarter: '2024-Q2' });
      expect(next?.referenceValue).toBe(method === 'chain' ? icc('2023-Q2') : icc('2022-Q2'));
      const secondRevision = reviseRent({
        method,
        direction: 'symmetric',
        floorBps: null,
        capBps: null,
        previousRentCents: first.newRentCents,
        baseRentCents: RENT,
        referenceIndex: next?.referenceValue ?? '',
        newIndex: icc('2024-Q2'),
      });
      expect(secondRevision.newRentCents).toBe(second);
      const after = [
        ...decided,
        {
          revisionDate: '2024-11-01',
          status: 'applied' as const,
          newQuarter: '2024-Q2',
          newValue: icc('2024-Q2'),
          oldRentCents: first.newRentCents,
          newRentCents: second,
        },
      ];
      const secondLines = catchUpLines(
        calls,
        rentScheduleOf(RENT, decided),
        rentScheduleOf(RENT, after),
        '2024-11-01',
      );
      expect(secondLines.map((line) => line.periodStart)).toEqual([
        '2024-11-01',
        '2024-12-01',
        '2025-01-01',
        '2025-02-01',
      ]);
      expect(firstTotal + secondLines.reduce((sum, line) => sum + line.deltaCents, 0)).toBe(total);
    }
  });

  it('the revision of 01/11/2025 brings the rent back to 2 122,08 € either way', () => {
    expect(
      reviseRent({
        method: 'base',
        direction: 'symmetric',
        floorBps: null,
        capBps: null,
        previousRentCents: 224_313,
        baseRentCents: RENT,
        referenceIndex: icc('2022-Q2'),
        newIndex: icc('2025-Q2'),
      }).newRentCents,
    ).toBe(212_208);
    expect(
      reviseRent({
        method: 'chain',
        direction: 'symmetric',
        floorBps: null,
        capBps: null,
        previousRentCents: 224_314,
        baseRentCents: RENT,
        referenceIndex: icc('2024-Q2'),
        newIndex: icc('2025-Q2'),
      }).newRentCents,
    ).toBe(212_208);
  });
});

describe('D.4 and F.5: a revision within a quarter paid in advance', () => {
  const quarter = {
    id: 'q4',
    periodStart: '2025-10-01',
    periodEnd: '2025-12-31',
    frequency: 'quarterly' as const,
  };

  it('to the day, on a rent stipulated by the quarter: credit of 214,70 €, 165,42 € from the 15th', () => {
    const revised = revise({ previousRentCents: 600_000, newIndex: icc('2025-Q2') });
    expect(revised.newRentCents).toBe(567_619);
    expect(prorataCents(revised.newRentCents - 600_000, 61, 92)).toBe(-21_470);
    expect(prorataCents(revised.newRentCents - 600_000, 47, 92)).toBe(-16_542);
    const floor = revise({ previousRentCents: 600_000, newIndex: icc('2025-Q2'), floorBps: 300 });
    expect(floor.newRentCents).toBe(618_000);
    expect(prorataCents(floor.newRentCents - 600_000, 61, 92)).toBe(11_935);
  });

  it('by the month, on notices of a month: credit of 215,88 €, complement of 120,00 € with the floor', () => {
    const calls = monthlyCalls('2025-11-01', 2);
    for (const [newRent, total] of [
      [189_206, -21_588],
      [206_000, 12_000],
    ] as const) {
      const lines = catchUpLines(
        calls,
        rentScheduleOf(RENT, []),
        rentScheduleOf(RENT, [
          {
            revisionDate: '2025-11-01',
            status: 'applied',
            newQuarter: '2025-Q2',
            newValue: icc('2025-Q2'),
            oldRentCents: RENT,
            newRentCents: newRent,
          },
        ]),
        '2025-11-01',
      );
      expect(lines.reduce((sum, line) => sum + line.deltaCents, 0)).toBe(total);
    }
  });

  it('our notices, whose rent is monthly: the quarter cut at the revision, part by part', () => {
    const decided: IndexationDecision[] = [
      {
        revisionDate: '2025-11-01',
        status: 'applied',
        newQuarter: '2025-Q2',
        newValue: icc('2025-Q2'),
        oldRentCents: RENT,
        newRentCents: 189_206,
      },
    ];
    // 2 000 × 3 × 31 ÷ 92 = 2 021,74 € and 1 892,06 × 3 × 61 ÷ 92 = 3 763,55 €: 5 785,29 €
    // instead of 6 000 €. The research's 214,70 € rounds the quarter revised (5 676,19 €) where
    // the monthly rent is rounded here (1 892,06 €, so 5 676,18 € a quarter).
    const lines = catchUpLines(
      [quarter],
      rentScheduleOf(RENT, []),
      rentScheduleOf(RENT, decided),
      '2025-11-01',
    );
    expect(lines).toEqual([
      { rentCallId: 'q4', periodStart: '2025-10-01', periodEnd: '2025-12-31', deltaCents: -21_471 },
    ]);
    const schedule = leaseSchedule(
      {
        status: 'active',
        startDate: '2024-11-01',
        endDate: null,
        endedOn: null,
        rentFrequency: 'quarterly',
        rhythmChanges: [],
        chargesCents: 25_000,
        ...rentScheduleOf(RENT, decided),
      },
      '2026-01-01',
    );
    const q4 = schedule.find((call) => call.periodStart === '2025-10-01');
    expect(q4?.rentParts).toEqual([
      { start: '2025-10-01', end: '2025-10-31', monthlyRentCents: 200_000, rentCents: 202_174 },
      { start: '2025-11-01', end: '2025-12-31', monthlyRentCents: 189_206, rentCents: 376_355 },
    ]);
    expect(q4?.rentCents).toBe(578_529);
    // The charges are not cut: three months of them.
    expect(q4?.chargesCents).toBe(75_000);
    expect(schedule.find((call) => call.periodStart === '2026-01-01')?.rentCents).toBe(567_618);
  });
});

describe('D.1: the index of the quarter is not published on the day of the revision', () => {
  it('due on 01/09/2025, published on 23/09 by the INSEE and on 24/09 in the Journal officiel', () => {
    const t2 = {
      quarter: '2025-Q2',
      value: icc('2025-Q2'),
      journalOn: '2025-09-24',
      definitive: true,
    };
    expect(publishedOn(t2, 'journal_officiel', '2025-09-01')).toBe(false);
    expect(publishedOn(t2, 'journal_officiel', '2025-09-23')).toBe(false);
    expect(publishedOn(t2, 'journal_officiel', '2025-09-24')).toBe(true);
    expect(revisionLate('2025-09-01', '2025-09-24')).toBe(true);
  });

  it('a task shows a month before its day, late from its day on', () => {
    expect(revisionShown('2026-12-01', '2026-10-31')).toBe(false);
    expect(revisionShown('2026-12-01', '2026-11-01')).toBe(true);
    expect(revisionLate('2026-12-01', '2026-11-30')).toBe(false);
    expect(revisionShown('2026-03-31', '2026-02-28')).toBe(true);
  });
});

describe('the clause', () => {
  it('defaults to the ICC, every 12 months, in chain, symmetric, without floor', () => {
    const terms = clauseF4();
    expect(terms).toMatchObject({
      index: 'icc',
      periodMonths: 12,
      method: 'chain',
      direction: 'symmetric',
      floorBps: null,
      capBps: null,
      publicationCriterion: 'journal_officiel',
    });
    expect(indexTermsSchema.safeParse(terms).success).toBe(true);
  });

  it('refuses a first revision before the base, a cap under the floor, a broken quarter', () => {
    const terms = clauseF4();
    expect(indexTermsSchema.safeParse({ ...terms, firstRevisionDate: '2022-10-01' }).success).toBe(
      false,
    );
    expect(indexTermsSchema.safeParse({ ...terms, floorBps: 300, capBps: 200 }).success).toBe(
      false,
    );
    expect(indexTermsSchema.safeParse({ ...terms, baseQuarter: '2022-Q5' }).success).toBe(false);
    expect(indexTermsSchema.safeParse({ ...terms, periodMonths: 7 }).success).toBe(false);
    const typed = indexTermsSchema.safeParse({ ...terms, baseValue: '1 966,00' });
    expect(typed.success && typed.data.baseValue).toBe('1966.00');
  });

  it('a revision left aside keeps the rent, and the next compares a year of the index', () => {
    const terms = clauseF4();
    const next = nextRevision(
      terms,
      [
        {
          revisionDate: '2023-11-01',
          status: 'waived',
          newQuarter: '2023-Q2',
          newValue: icc('2023-Q2'),
          oldRentCents: RENT,
          newRentCents: RENT,
        },
      ],
      null,
      '2024-10-15',
    );
    expect(next).toMatchObject({
      sequence: 2,
      date: '2024-11-01',
      referenceQuarter: '2023-Q2',
      overdueCount: 0,
    });
    expect(rentScheduleOf(RENT, [])).toEqual({ rentCents: RENT, rentChanges: [] });
  });

  it('takes a value entered by hand with the web page it was read on, nothing else', () => {
    const page = 'https://www.insee.fr/fr/statistiques/9053527';
    expect(manualIndexValueSchema.parse({ value: '2 103', url: page })).toEqual({
      value: '2103',
      url: page,
      journalOn: null,
      confirmed: false,
    });
    for (const url of ['javascript:alert(1)', 'ftp://insee.fr/icc', 'insee.fr']) {
      expect(manualIndexValueSchema.safeParse({ value: '2103', url }).success).toBe(false);
    }
  });

  it('no revision on or after the end of the lease', () => {
    expect(nextRevision(clauseF4(), [], '2023-11-01', '2023-10-15')).toBeNull();
    expect(nextRevision(clauseF4(), [], '2023-11-02', '2023-10-15')?.date).toBe('2023-11-01');
  });
});

describe('the review of 2026-11-07', () => {
  it('G1: a year of the index revises once, whatever the day the clause gives it', () => {
    // 2 000 € on T2 2025 = 2 086, a floor of 3 %, revised on 01/09/2026 on T2 2026, applied.
    const terms: IndexTerms = {
      ...defaultIndexTerms({
        startDate: '2025-09-01',
        rentCents: RENT,
        baseQuarter: '2025-Q2',
        baseValue: icc('2025-Q2'),
        firstRevisionDate: '2026-09-01',
      }),
      floorBps: 300,
    };
    const applied: IndexationDecision = {
      revisionDate: '2026-09-01',
      status: 'applied',
      newQuarter: '2026-Q2',
      newValue: icc('2026-Q2'),
      oldRentCents: RENT,
      newRentCents: 206_000,
    };
    // The first revision moved a day, a month, or every 6 or 3 months: never T2 2026 again,
    // nor a quarter before it.
    for (const shifted of [
      { firstRevisionDate: '2026-09-02' },
      { firstRevisionDate: '2026-10-01' },
      { periodMonths: 6 },
      { periodMonths: 3 },
    ]) {
      const next = nextRevision({ ...terms, ...shifted }, [applied], null, '2026-11-07');
      expect((next?.quarter ?? '') > '2026-Q2').toBe(true);
      expect(next?.referenceQuarter).toBe('2026-Q2');
    }
    expect(nextRevision(terms, [applied], null, '2026-11-07')).toMatchObject({
      date: '2027-09-01',
      quarter: '2027-Q2',
    });
  });

  it('G2: a quarter is typed by hand only once it should be out, as the INSEE writes it', () => {
    // The T3 2026 of the ICC: « fin décembre 2026 » (research, A.3), 89 days at most, 8 for the JO.
    expect(expectedReleaseDay('icc', '2026-Q3', 'insee')).toBe('2026-12-28');
    expect(expectedReleaseDay('icc', '2026-Q3', 'journal_officiel')).toBe('2027-01-05');
    // The T2 2026 came out on 23/09 (INSEE) and 25/09 (JO): within the delays measured.
    expect(expectedReleaseDay('icc', '2026-Q2', 'insee') >= '2026-09-23').toBe(true);
    expect(expectedReleaseDay('icc', '2026-Q2', 'journal_officiel') >= '2026-09-25').toBe(true);
    expect(manualIndexValue('icc', '2103')).toBe('2103');
    expect(manualIndexValue('icc', '2 103')).toBe('2103');
    for (const typed of [
      '2.103',
      '2,103',
      '2103.5',
      '0.0001',
      '',
      'deux mille',
      '99999999999999999999',
    ]) {
      expect(manualIndexValue('icc', typed)).toBeNull();
    }
    expect(manualIndexValue('irl', '148,37')).toBe('148.37');
    expect(manualIndexValue('irl', '148.37')).toBe('148.37');
    expect(manualIndexValue('irl', '148')).toBeNull();
    // Within 25 % of the value known last, either way.
    expect(MANUAL_VALUE_RANGE_BPS).toBe(2_500);
    expect(manualValueInRange('2100', '2103')).toBe(true);
    expect(manualValueInRange('2628', '2103')).toBe(true);
    expect(manualValueInRange('2629', '2103')).toBe(false);
    expect(manualValueInRange('1578', '2103')).toBe(true);
    expect(manualValueInRange('1577', '2103')).toBe(false);
    expect(manualValueInRange('2100000', '2103')).toBe(false);
  });

  it('M6: a clause whose first revision does not fall a period after its base is flagged', () => {
    const regular = clauseF4();
    expect(clauseDistortion(regular)).toBeNull();
    // The 1st of the month after the anniversary stays regular, a month either way.
    expect(clauseDistortion({ ...regular, firstRevisionDate: '2023-12-01' })).toBeNull();
    expect(
      clauseDistortion({ ...regular, baseDate: '2026-08-15', firstRevisionDate: '2026-09-01' }),
    ).toEqual({ expected: '2027-08-15', days: -348 });
    expect(clauseDistortion({ ...regular, firstRevisionDate: '2025-11-01' })).toEqual({
      expected: '2023-11-01',
      days: 731,
    });
    // Flagged, never refused: whether it holds is a point of law.
    expect(
      indexTermsSchema.safeParse({ ...regular, firstRevisionDate: '2025-11-01' }).success,
    ).toBe(true);
  });
});
