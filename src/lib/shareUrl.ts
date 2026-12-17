import {
  FilterState,
  DisasterCategory,
  ViewMode,
  ThemeMode,
  RepresentationMode,
  MapLayerVisibility,
  TimelineMode,
  CATEGORY_LIST,
  CATEGORY_CODES
} from '../types/disaster';
import { Locale } from '../i18n/translations';

export interface ShareExtras {
  playYear?: number;
  timelineMode?: TimelineMode;
  layers?: MapLayerVisibility;
}

export interface ParsedShare {
  filterPatch: Partial<FilterState>;
  locale?: Locale;
  playYear?: number;
  timelineMode?: TimelineMode;
  layers?: Partial<MapLayerVisibility>;
}

const CODE_TO_CATEGORY = Object.fromEntries(
  CATEGORY_LIST.map((c) => [CATEGORY_CODES[c], c])
) as Record<string, DisasterCategory>;

/**
 * Query params compartibles. Ejemplo:
 * ?view=map&year=1970-2026&cat=eq,ind&play=1990&tmode=year&live=1&layers=heat,cluster
 * Los enlaces antiguos con nombres completos (?cat=Terremotos,Volcanes) siguen funcionando.
 */
export function buildShareSearchParams(
  filters: FilterState,
  locale: Locale,
  extras: ShareExtras = {}
): URLSearchParams {
  const p = new URLSearchParams();
  p.set('view', filters.viewMode);
  p.set('year', `${filters.yearRange[0]}-${filters.yearRange[1]}`);
  const activeCats = CATEGORY_LIST.filter((c) => filters.categories[c]);
  if (activeCats.length > 0 && activeCats.length < CATEGORY_LIST.length) {
    p.set('cat', activeCats.map((c) => CATEGORY_CODES[c]).join(','));
  }
  if (extras.playYear != null && extras.playYear < filters.yearRange[1]) {
    p.set('play', String(extras.playYear));
  }
  if (extras.timelineMode && extras.timelineMode !== 'cumulative') {
    p.set('tmode', extras.timelineMode);
  }
  if (extras.layers) {
    const on: string[] = [];
    if (extras.layers.heatmap) on.push('heat');
    if (extras.layers.clusters) on.push('cluster');
    if (extras.layers.points) on.push('points');
    if (on.join(',') !== 'heat,cluster,points') {
      p.set('layers', on.length ? on.join(',') : 'none');
    }
    if (extras.layers.live) p.set('live', '1');
  }
  if (filters.selectedId) p.set('id', filters.selectedId);
  if (filters.representation !== 'points') p.set('rep', filters.representation);
  if (filters.theme !== 'dark') p.set('theme', filters.theme);
  if (filters.minDeaths > 0) p.set('deaths', String(filters.minDeaths));
  if (filters.searchQuery.trim()) p.set('q', filters.searchQuery.trim());
  if (locale !== 'es') p.set('lang', locale);
  return p;
}

export function buildShareUrl(
  filters: FilterState,
  locale: Locale,
  extras: ShareExtras = {}
): string {
  const params = buildShareSearchParams(filters, locale, extras);
  const base =
    typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

/** Parse URL search into partial filter updates */
export function parseShareSearchParams(search: string): ParsedShare {
  const p = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const filterPatch: Partial<FilterState> = {};
  let locale: Locale | undefined;
  let playYear: number | undefined;
  let timelineMode: TimelineMode | undefined;
  let layers: Partial<MapLayerVisibility> | undefined;

  const view = p.get('view');
  if (view === 'globe' || view === 'map') filterPatch.viewMode = view as ViewMode;

  const year = p.get('year');
  if (year) {
    const m = year.match(/^(\d{4})-(\d{4})$/);
    if (m) {
      const a = parseInt(m[1], 10);
      const b = parseInt(m[2], 10);
      if (!isNaN(a) && !isNaN(b)) filterPatch.yearRange = [Math.min(a, b), Math.max(a, b)];
    }
  }

  const cat = p.get('cat');
  if (cat) {
    const tokens = cat.split(',').map((s) => s.trim());
    const categories = Object.fromEntries(
      CATEGORY_LIST.map((c) => [c, false])
    ) as Record<DisasterCategory, boolean>;
    for (const token of tokens) {
      const byCode = CODE_TO_CATEGORY[token];
      if (byCode) categories[byCode] = true;
      else if ((CATEGORY_LIST as string[]).includes(token)) {
        categories[token as DisasterCategory] = true;
      }
    }
    if (Object.values(categories).some(Boolean)) filterPatch.categories = categories;
  }

  const play = p.get('play');
  if (play) {
    const n = parseInt(play, 10);
    if (!isNaN(n)) playYear = n;
  }

  const tmode = p.get('tmode');
  if (tmode === 'cumulative' || tmode === 'year') timelineMode = tmode;

  const layersParam = p.get('layers');
  if (layersParam) {
    const set = new Set(layersParam.split(',').map((s) => s.trim()));
    layers = {
      heatmap: set.has('heat'),
      clusters: set.has('cluster'),
      points: set.has('points')
    };
  }
  if (p.get('live') === '1') {
    layers = { ...(layers ?? {}), live: true };
  }

  const id = p.get('id');
  if (id) filterPatch.selectedId = id;

  const rep = p.get('rep');
  if (rep === 'points' || rep === 'bars') filterPatch.representation = rep as RepresentationMode;

  const theme = p.get('theme');
  if (theme === 'dark' || theme === 'light') filterPatch.theme = theme as ThemeMode;

  const deaths = p.get('deaths');
  if (deaths != null && deaths !== '') {
    const n = parseInt(deaths, 10);
    if (!isNaN(n) && n >= 0) filterPatch.minDeaths = n;
  }

  const q = p.get('q');
  if (q) filterPatch.searchQuery = q;

  const lang = p.get('lang');
  if (lang === 'es' || lang === 'en') locale = lang;

  return { filterPatch, locale, playYear, timelineMode, layers };
}
