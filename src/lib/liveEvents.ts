import { DisasterCategory, DisasterItem } from '../types/disaster';

/**
 * Capa en vivo sin clave ni coste:
 * - USGS Earthquake Hazards: terremotos M2.5+ de las últimas 24 h (GeoJSON, CORS abierto)
 * - NASA EONET v3: eventos naturales abiertos de los últimos 30 días (sin clave)
 * Se cachea 10 min en localStorage para no machacar las APIs.
 */
export const USGS_FEED =
  'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson';
export const EONET_FEED =
  'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=200&days=30&category=wildfires,volcanoes,severeStorms,floods,earthquakes';

const CACHE_KEY = 'gdr-live-v1';

/** Solo se enlaza a las fuentes oficiales en vivo; cualquier otra URL se descarta. */
const SOURCE_HOSTS = new Set(['earthquake.usgs.gov', 'eonet.gsfc.nasa.gov']);

export function safeSourceUrl(url: unknown): string | undefined {
  if (typeof url !== 'string') return undefined;
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && SOURCE_HOSTS.has(u.hostname) ? u.href : undefined;
  } catch {
    return undefined;
  }
}
const CACHE_TTL_MS = 10 * 60 * 1000;

const EONET_CATEGORY_MAP: Record<string, DisasterCategory> = {
  wildfires: 'Incendios',
  volcanoes: 'Volcanes',
  severeStorms: 'Tormentas e inundaciones',
  floods: 'Tormentas e inundaciones',
  earthquakes: 'Terremotos'
};

interface UsgsFeature {
  id: string;
  properties: { mag: number | null; place: string | null; time: number; url: string };
  geometry: { coordinates: [number, number, number?] } | null;
}

interface EonetEvent {
  id: string;
  title: string;
  link: string;
  categories: { id: string }[];
  geometry: { date: string; type: string; coordinates: unknown }[];
}

function toDateString(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function parseUsgs(data: { features?: UsgsFeature[] }): DisasterItem[] {
  return (data.features ?? [])
    .filter((f) => f.geometry?.coordinates)
    .map((f) => {
      const [lon, lat] = f.geometry!.coordinates;
      const date = new Date(f.properties.time);
      return {
        id: `live-usgs-${f.id}`,
        title: `Terremoto M${f.properties.mag ?? '?'} — ${f.properties.place ?? 'USGS'}`,
        wikiTitle: null,
        wikiLang: null,
        category: 'Terremotos' as DisasterCategory,
        date: toDateString(date),
        year: date.getUTCFullYear(),
        lat,
        lon,
        approxLocation: false,
        deaths: null,
        magnitude: f.properties.mag != null ? String(f.properties.mag) : null,
        isLive: true,
        sourceName: 'USGS',
        sourceUrl: safeSourceUrl(f.properties.url)
      };
    });
}

export function parseEonet(data: { events?: EonetEvent[] }): DisasterItem[] {
  const out: DisasterItem[] = [];
  for (const ev of data.events ?? []) {
    const catId = ev.categories?.[0]?.id;
    const category = catId ? EONET_CATEGORY_MAP[catId] : undefined;
    if (!category) continue;
    // Última geometría puntual conocida
    const points = (ev.geometry ?? []).filter((g) => g.type === 'Point');
    const last = points[points.length - 1];
    if (!last || !Array.isArray(last.coordinates)) continue;
    const [lon, lat] = last.coordinates as [number, number];
    if (typeof lat !== 'number' || typeof lon !== 'number') continue;
    const date = new Date(last.date);
    out.push({
      id: `live-eonet-${ev.id}`,
      title: ev.title,
      wikiTitle: null,
      wikiLang: null,
      category,
      date: toDateString(date),
      year: date.getUTCFullYear(),
      lat,
      lon,
      approxLocation: true,
      deaths: null,
      magnitude: null,
      isLive: true,
      sourceName: 'NASA EONET',
      sourceUrl: safeSourceUrl(ev.link)
    });
  }
  return out;
}

export interface LiveResult {
  events: DisasterItem[];
  fetchedAt: number;
  errors: string[];
}

export async function fetchLiveEvents(force = false): Promise<LiveResult> {
  if (!force) {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw) as LiveResult;
        if (Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
          cached.events = cached.events.map((e) => ({ ...e, sourceUrl: safeSourceUrl(e.sourceUrl) }));
          return cached;
        }
      }
    } catch {
      /* caché corrupta: se ignora */
    }
  }

  const errors: string[] = [];
  const [usgs, eonet] = await Promise.allSettled([
    fetch(USGS_FEED).then((r) => {
      if (!r.ok) throw new Error(`USGS ${r.status}`);
      return r.json();
    }),
    fetch(EONET_FEED).then((r) => {
      if (!r.ok) throw new Error(`EONET ${r.status}`);
      return r.json();
    })
  ]);

  const events: DisasterItem[] = [];
  if (usgs.status === 'fulfilled') events.push(...parseUsgs(usgs.value));
  else errors.push('USGS no responde');
  if (eonet.status === 'fulfilled') events.push(...parseEonet(eonet.value));
  else errors.push('NASA EONET no responde');

  const result: LiveResult = { events, fetchedAt: Date.now(), errors };
  if (events.length > 0) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(result));
    } catch {
      /* sin espacio: no pasa nada */
    }
  }
  return result;
}
