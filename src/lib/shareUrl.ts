import {
  FilterState,
  DisasterCategory,
  ViewMode,
  ThemeMode,
  RepresentationMode,
  CATEGORY_LIST
} from '../types/disaster';
import { Locale } from '../i18n/translations';

export interface ShareState {
  view?: ViewMode;
  yearMin?: number;
  yearMax?: number;
  cats?: DisasterCategory[];
  rep?: RepresentationMode;
  theme?: ThemeMode;
  minDeaths?: number;
  lang?: Locale;
  q?: string;
}

/** Build query string from current filters + locale */
export function buildShareSearchParams(
  filters: FilterState,
  locale: Locale
): URLSearchParams {
  const p = new URLSearchParams();
  p.set('view', filters.viewMode);
  p.set('year', `${filters.yearRange[0]}-${filters.yearRange[1]}`);
  const activeCats = CATEGORY_LIST.filter((c) => filters.categories[c]);
  if (activeCats.length > 0 && activeCats.length < CATEGORY_LIST.length) {
    p.set('cat', activeCats.join(','));
  }
  if (filters.representation !== 'points') p.set('rep', filters.representation);
  if (filters.theme !== 'dark') p.set('theme', filters.theme);
  if (filters.minDeaths > 0) p.set('deaths', String(filters.minDeaths));
  if (filters.searchQuery.trim()) p.set('q', filters.searchQuery.trim());
  if (locale !== 'es') p.set('lang', locale);
  return p;
}

export function buildShareUrl(filters: FilterState, locale: Locale): string {
  const params = buildShareSearchParams(filters, locale);
  const base = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '';
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

/** Parse URL search into partial filter updates */
export function parseShareSearchParams(search: string): {
  filterPatch: Partial<FilterState>;
  locale?: Locale;
} {
  const p = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const filterPatch: Partial<FilterState> = {};
  let locale: Locale | undefined;

  const view = p.get('view');
  if (view === 'globe' || view === 'map') filterPatch.viewMode = view;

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
    const set = new Set(cat.split(',').map((s) => s.trim()));
    const categories = { ...Object.fromEntries(CATEGORY_LIST.map((c) => [c, false])) } as Record<
      DisasterCategory,
      boolean
    >;
    CATEGORY_LIST.forEach((c) => {
      if (set.has(c)) categories[c] = true;
    });
    // if nothing matched, leave alone
    if (Object.values(categories).some(Boolean)) filterPatch.categories = categories;
  }

  const rep = p.get('rep');
  if (rep === 'points' || rep === 'bars') filterPatch.representation = rep;

  const theme = p.get('theme');
  if (theme === 'dark' || theme === 'light') filterPatch.theme = theme;

  const deaths = p.get('deaths');
  if (deaths != null && deaths !== '') {
    const n = parseInt(deaths, 10);
    if (!isNaN(n) && n >= 0) filterPatch.minDeaths = n;
  }

  const q = p.get('q');
  if (q) filterPatch.searchQuery = q;

  const lang = p.get('lang');
  if (lang === 'es' || lang === 'en') locale = lang;

  return { filterPatch, locale };
}
