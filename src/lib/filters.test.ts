/**
 * Minimal pure-function tests (no DOM). Run with: npx vitest run
 * or node --experimental-vm-modules if vitest unavailable.
 */
import { describe, it, expect } from 'vitest';
import { buildShareSearchParams, parseShareSearchParams, buildShareUrl } from './shareUrl';
import { FilterState, CATEGORY_LIST } from '../types/disaster';

const baseFilters: FilterState = {
  searchQuery: '',
  categories: Object.fromEntries(CATEGORY_LIST.map((c) => [c, true])) as FilterState['categories'],
  yearRange: [1960, 2020],
  minDeaths: 0,
  viewMode: 'globe',
  theme: 'dark',
  representation: 'points',
  selectedId: null,
  hoveredId: null
};

describe('shareUrl', () => {
  it('builds year and view params', () => {
    const p = buildShareSearchParams(
      { ...baseFilters, viewMode: 'map', yearRange: [2000, 2015] },
      'es'
    );
    expect(p.get('view')).toBe('map');
    expect(p.get('year')).toBe('2000-2015');
  });

  it('omits default theme and lang=es', () => {
    const p = buildShareSearchParams(baseFilters, 'es');
    expect(p.get('theme')).toBeNull();
    expect(p.get('lang')).toBeNull();
  });

  it('includes lang=en when needed', () => {
    const p = buildShareSearchParams(baseFilters, 'en');
    expect(p.get('lang')).toBe('en');
  });

  it('parses round-trip year and view', () => {
    const qs = buildShareSearchParams(
      { ...baseFilters, viewMode: 'map', yearRange: [1990, 2005], minDeaths: 100 },
      'en'
    ).toString();
    const { filterPatch, locale } = parseShareSearchParams(qs);
    expect(filterPatch.viewMode).toBe('map');
    expect(filterPatch.yearRange).toEqual([1990, 2005]);
    expect(filterPatch.minDeaths).toBe(100);
    expect(locale).toBe('en');
  });

  it('parses category subset', () => {
    const { filterPatch } = parseShareSearchParams('cat=Terremotos,Volcanes');
    expect(filterPatch.categories?.Terremotos).toBe(true);
    expect(filterPatch.categories?.Volcanes).toBe(true);
    expect(filterPatch.categories?.Incendios).toBe(false);
  });
});

describe('filter logic (inline)', () => {
  it('year range filters inclusively', () => {
    const items = [
      { year: 1999 },
      { year: 2000 },
      { year: 2010 },
      { year: 2021 }
    ];
    const range: [number, number] = [2000, 2020];
    const out = items.filter((i) => i.year >= range[0] && i.year <= range[1]);
    expect(out.map((i) => i.year)).toEqual([2000, 2010]);
  });
});
