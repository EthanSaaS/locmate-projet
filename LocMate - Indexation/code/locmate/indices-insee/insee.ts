import { XMLParser } from 'fast-xml-parser';
import {
  type IndexSource,
  IndexSourceError,
  type IndexSourceWay,
  type SeriesObservation,
  type SeriesReading,
  type SeriesRequest,
} from '../types';

/*
 * The values of the INSEE's indices, read from its SDMX service without any key (docs/adr/0027;
 * tested on 2026-11-04, research B.1): the BDM first, its gateway api.insee.fr when the BDM does
 * not answer (B.2). Measured behaviours this code relies on:
 * - `If-Modified-Since` in the ISO form of the guide (`2026-10-01T00:00:00`) gives 304 when
 *   nothing changed; the HTTP form is ignored (B.4);
 * - « no data » comes back as HTTP 200 with an SDMX error, code 100 (B.4, B.7): read the body;
 *   nothing new only for a conditional request, an error otherwise (the review of 2026-11-07);
 * - the observations come newest first: sorted here on their period, never by position (B.1);
 * - a stopped series is titled « … Séries arrêtées » (D.6).
 * The INSEE limits the number of requests (its legal notice): one reading a day is far from it.
 */

const WAYS: ReadonlyArray<{ way: IndexSourceWay; base: string }> = [
  { way: 'insee_bdm', base: 'https://bdm.insee.fr/series/sdmx/data/SERIES_BDM/' },
  { way: 'insee_api', base: 'https://api.insee.fr/series/BDM/V1/data/SERIES_BDM/' },
];

/** A reading that takes longer than this has failed: the next way, or the next run, tries again. */
const TIMEOUT_MS = 20_000;

const SERIES_ID = /^\d{9}$/;
/** A quarter (`2026-Q2`), or a month for the monthly series of the BDM (`2025-12`). */
const PERIOD = /^\d{4}-(Q[1-4]|(0[1-9]|1[0-2]))$/;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const DECIMAL = /^\d+(\.\d+)?$/;
/** A value of zero: the INSEE never publishes one (the review of 2026-11-07, M4). */
const ZERO = /^0+(\.0+)?$/;

type Fetch = typeof fetch;
type Node = Record<string, unknown>;

function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

function node(value: unknown): Node | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Node)
    : null;
}

function attribute(element: Node, name: string): string | null {
  const value = element[`@_${name}`];
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

/** `2026-10-01T00:00:00`: the form of `If-Modified-Since` the INSEE reads (its guide, B.4). */
export function inseeInstant(instant: Date): string {
  return instant.toISOString().slice(0, 19);
}

export function seriesUrl(base: string, request: SeriesRequest): string {
  if (!SERIES_ID.test(request.seriesId)) throw new RangeError('invalid series id');
  const query = request.startQuarter
    ? `startPeriod=${encodeURIComponent(request.startQuarter)}`
    : `lastNObservations=${request.lastObservations ?? 4}`;
  return `${base}${request.seriesId}?${query}`;
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  removeNSPrefix: true,
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true,
  // Entities are not expanded: an answer never defines any (no XXE, no expansion bomb).
  processEntities: false,
});

export type ParsedSdmx =
  | { kind: 'error'; code: string | null; text: string | null }
  | {
      kind: 'data';
      inseeUpdatedOn: string | null;
      stopped: boolean;
      observations: SeriesObservation[];
    };

/**
 * An SDMX answer of the BDM: the series asked for, among the series of the answer, or the SDMX
 * error it holds. Throws on what is no such answer: an unreadable document, a value or a period
 * the INSEE never writes.
 */
export function parseSdmx(xml: string, seriesId: string): ParsedSdmx {
  let document: unknown;
  try {
    document = parser.parse(xml);
  } catch {
    throw new Error('réponse XML illisible');
  }
  const root = node(document);
  const error = node(node(root?.['Error'])?.['ErrorMessage']);
  if (error) {
    const text = node(error['Text'])?.['#text'] ?? error['Text'];
    return {
      kind: 'error',
      code: attribute(error, 'code'),
      text: typeof text === 'string' ? text.trim() : null,
    };
  }
  const data = node(root?.['StructureSpecificData']);
  if (!data) throw new Error('réponse SDMX inattendue');
  const series = asArray(node(data['DataSet'])?.['Series'])
    .map(node)
    .filter((item): item is Node => item !== null)
    .find((item) => attribute(item, 'IDBANK') === seriesId);
  if (!series) return { kind: 'data', inseeUpdatedOn: null, stopped: false, observations: [] };
  const lastUpdate = attribute(series, 'LAST_UPDATE');
  const title = `${attribute(series, 'TITLE_FR') ?? ''} ${attribute(series, 'TITLE_EN') ?? ''}`;
  const observations = asArray(series['Obs']).map((item) => {
    const obs = node(item);
    const quarter = obs ? attribute(obs, 'TIME_PERIOD') : null;
    const value = obs ? attribute(obs, 'OBS_VALUE') : null;
    const status = obs ? attribute(obs, 'OBS_STATUS') : null;
    const journalOn = obs ? attribute(obs, 'DATE_JO') : null;
    if (!obs || !quarter || !PERIOD.test(quarter) || !value || !DECIMAL.test(value) || !status) {
      throw new Error('observation SDMX inattendue');
    }
    if (ZERO.test(value)) throw new Error('valeur SDMX nulle');
    if (journalOn !== null && !ISO_DAY.test(journalOn)) throw new Error('date du JO inattendue');
    return {
      quarter,
      value,
      status,
      quality: attribute(obs, 'OBS_QUAL'),
      journalOn,
    } satisfies SeriesObservation;
  });
  // One observation a period: two of them would leave the choice of the value to their order.
  if (
    new Set(observations.map((observation) => observation.quarter)).size !== observations.length
  ) {
    throw new Error('période SDMX en double');
  }
  return {
    kind: 'data',
    inseeUpdatedOn: lastUpdate !== null && ISO_DAY.test(lastUpdate) ? lastUpdate : null,
    stopped: /s[ée]ries arr[êe]t[ée]es|stopped series/i.test(title),
    observations: observations.sort((a, b) => a.quarter.localeCompare(b.quarter)),
  };
}

export class InseeIndexSource implements IndexSource {
  readonly name = 'insee';

  constructor(private readonly fetchImpl: Fetch = fetch) {}

  async read(request: SeriesRequest): Promise<SeriesReading> {
    const failures: string[] = [];
    let last: { url: string | null; httpStatus: number | null } = { url: null, httpStatus: null };
    for (const { way, base } of WAYS) {
      const url = seriesUrl(base, request);
      const headers: Record<string, string> = { accept: 'application/xml' };
      if (request.ifModifiedSince) {
        headers['if-modified-since'] = inseeInstant(request.ifModifiedSince);
      }
      let response: Response;
      try {
        response = await this.fetchImpl(url, {
          headers,
          signal: AbortSignal.timeout(TIMEOUT_MS),
          redirect: 'error',
        });
      } catch (error) {
        last = { url, httpStatus: null };
        failures.push(`${way} : ${error instanceof Error ? error.message : 'injoignable'}`);
        continue;
      }
      if (response.status === 304) {
        return { kind: 'not_modified', way, url, httpStatus: 304 };
      }
      const body = await response.text().catch(() => '');
      let parsed: ParsedSdmx | null = null;
      try {
        parsed = body ? parseSdmx(body, request.seriesId) : null;
      } catch (error) {
        failures.push(`${way} : HTTP ${response.status}, ${(error as Error).message}`);
      }
      last = { url, httpStatus: response.status };
      if (
        parsed?.kind === 'error' &&
        parsed.code === '100' &&
        response.status === 200 &&
        request.ifModifiedSince
      ) {
        // « À partir de …, aucune donnée n’est disponible pour cette série »: nothing new since
        // the last reading. Asked unconditionally, no data is a failure.
        return { kind: 'not_modified', way, url, httpStatus: response.status };
      }
      if (response.status === 200 && parsed?.kind === 'data') {
        if (parsed.observations.length === 0) {
          failures.push(`${way} : série ${request.seriesId} absente de la réponse`);
          continue;
        }
        return {
          kind: 'data',
          way,
          url,
          httpStatus: response.status,
          inseeUpdatedOn: parsed.inseeUpdatedOn,
          stopped: parsed.stopped,
          observations: parsed.observations,
        };
      }
      if (parsed?.kind === 'error') {
        failures.push(`${way} : HTTP ${response.status}, erreur SDMX ${parsed.code ?? '?'}`);
      } else if (parsed !== null || !body) {
        failures.push(`${way} : HTTP ${response.status}`);
      }
    }
    throw new IndexSourceError(failures.join(' ; '), last);
  }
}
