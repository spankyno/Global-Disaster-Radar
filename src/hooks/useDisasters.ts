import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  DisasterItem,
  DisasterCategory,
  FilterState,
  MapLayerVisibility,
  TimelineMode,
  CATEGORY_LIST,
  DEFAULT_MAP_LAYERS
} from '../types/disaster';
import { parseShareSearchParams, buildShareSearchParams } from '../lib/shareUrl';
import { Locale } from '../i18n/translations';

const ALL_CATEGORIES_ON = Object.fromEntries(
  CATEGORY_LIST.map((c) => [c, true])
) as Record<DisasterCategory, boolean>;

export function useDisasters(locale: Locale, setLocale: (l: Locale) => void) {
  const [disasters, setDisasters] = useState<DisasterItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [yearBounds, setYearBounds] = useState<[number, number]>([1960, 2026]);
  /** Playhead for timeline: filter uses [yearBounds[0], playYear] when timeline active */
  const [playYear, setPlayYear] = useState<number>(2026);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timelineMode, setTimelineMode] = useState<TimelineMode>('cumulative');
  const [mapLayers, setMapLayers] = useState<MapLayerVisibility>(DEFAULT_MAP_LAYERS);
  const urlSyncedRef = useRef(false);
  const skipNextUrlWrite = useRef(false);

  const [filters, setFilters] = useState<FilterState>(() => {
    // Hydrate from URL on first render
    const parsed = parseShareSearchParams(
      typeof window !== 'undefined' ? window.location.search : ''
    );
    const { filterPatch, locale: urlLocale } = parsed;
    if (parsed.playYear != null) queueMicrotask(() => setPlayYear(parsed.playYear!));
    if (parsed.timelineMode) queueMicrotask(() => setTimelineMode(parsed.timelineMode!));
    if (parsed.layers) {
      queueMicrotask(() =>
        setMapLayers((prev) => ({ ...prev, ...parsed.layers }))
      );
    }
    if (urlLocale) {
      // defer setLocale to effect to avoid setState during render of parent
      queueMicrotask(() => setLocale(urlLocale));
    }
    return {
      searchQuery: '',
      categories: { ...ALL_CATEGORIES_ON },
      yearRange: [1960, 2026],
      minDeaths: 0,
      viewMode: 'globe',
      theme: 'dark',
      representation: 'points',
      selectedId: null,
      hoveredId: null,
      ...filterPatch
    };
  });

  useEffect(() => {
    if (filters.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [filters.theme]);

  useEffect(() => {
    fetch('/data/disasters.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load disaster dataset');
        return res.json();
      })
      .then((data: DisasterItem[]) => {
        setDisasters(data);
        if (data.length > 0) {
          const years = data.map((d) => d.year).filter((y) => !isNaN(y));
          const minY = Math.min(...years);
          const maxY = Math.max(...years);
          setYearBounds([minY, maxY]);
          setFilters((prev) => {
            // Keep URL year range if already set from share link
            const hasUrlYears =
              typeof window !== 'undefined' &&
              new URLSearchParams(window.location.search).has('year');
            const hasUrlPlay =
              typeof window !== 'undefined' &&
              new URLSearchParams(window.location.search).has('play');
            if (hasUrlYears) {
              if (!hasUrlPlay) setPlayYear(prev.yearRange[1]);
              return prev;
            }
            if (!hasUrlPlay) setPlayYear(maxY);
            return { ...prev, yearRange: [minY, maxY] };
          });
        }
        setLoading(false);
        urlSyncedRef.current = true;
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // Sync filters → URL (shareable)
  useEffect(() => {
    if (!urlSyncedRef.current || loading) return;
    if (skipNextUrlWrite.current) {
      skipNextUrlWrite.current = false;
      return;
    }
    const params = buildShareSearchParams(filters, locale, { playYear, timelineMode, layers: mapLayers });
    const qs = params.toString();
    const next = qs ? `?${qs}` : window.location.pathname;
    const current = window.location.search || '';
    if ((qs ? `?${qs}` : '') !== current) {
      window.history.replaceState(null, '', next);
    }
  }, [filters, locale, loading, playYear, timelineMode, mapLayers]);

  // Timeline: effective year range ends at playYear
  const effectiveYearRange: [number, number] = useMemo(
    () =>
      timelineMode === 'year'
        ? [playYear, playYear]
        : [filters.yearRange[0], Math.min(filters.yearRange[1], playYear)],
    [filters.yearRange, playYear, timelineMode]
  );

  const filteredDisasters = useMemo(() => {
    return disasters.filter((item) => {
      if (!filters.categories[item.category]) return false;
      if (item.year < effectiveYearRange[0] || item.year > effectiveYearRange[1]) return false;
      const deaths = item.deaths ?? 0;
      if (deaths < filters.minDeaths) return false;

      if (filters.searchQuery.trim() !== '') {
        const query = filters.searchQuery.toLowerCase();
        const titleMatch = item.title.toLowerCase().includes(query);
        const wikiMatch = item.wikiTitle?.toLowerCase().includes(query) ?? false;
        const catMatch = item.category.toLowerCase().includes(query);
        if (!titleMatch && !wikiMatch && !catMatch) return false;
      }

      return true;
    });
  }, [disasters, filters, effectiveYearRange]);

  const stats = useMemo(() => {
    const totalEvents = filteredDisasters.length;
    const totalDeaths = filteredDisasters.reduce((acc, curr) => acc + (curr.deaths || 0), 0);
    const maxMagnitude = filteredDisasters.reduce((max, curr) => {
      const mag = curr.magnitude ? parseFloat(curr.magnitude) : 0;
      return mag > max ? mag : max;
    }, 0);

    const byCategory = filteredDisasters.reduce(
      (acc, curr) => {
        acc[curr.category] = (acc[curr.category] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return { totalEvents, totalDeaths, maxMagnitude, byCategory };
  }, [filteredDisasters]);

  const updateFilters = useCallback((updater: Partial<FilterState>) => {
    setFilters((prev) => {
      const next = { ...prev, ...updater };
      if (updater.yearRange) {
        setPlayYear(updater.yearRange[1]);
      }
      return next;
    });
  }, []);

  const toggleCategory = useCallback((category: DisasterCategory) => {
    setFilters((prev) => ({
      ...prev,
      categories: {
        ...prev.categories,
        [category]: !prev.categories[category]
      }
    }));
  }, []);

  const setAllCategories = useCallback((value: boolean) => {
    setFilters((prev) => ({
      ...prev,
      categories: Object.fromEntries(
        CATEGORY_LIST.map((c) => [c, value])
      ) as Record<DisasterCategory, boolean>
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark'
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setIsPlaying(false);
    setTimelineMode('cumulative');
    setPlayYear(yearBounds[1]);
    setFilters((prev) => ({
      ...prev,
      searchQuery: '',
      categories: { ...ALL_CATEGORIES_ON },
      yearRange: [...yearBounds] as [number, number],
      minDeaths: 0,
      selectedId: null,
      hoveredId: null
    }));
  }, [yearBounds]);

  const handlePlayYearChange = useCallback(
    (year: number) => {
      const clamped = Math.max(yearBounds[0], Math.min(yearBounds[1], year));
      setPlayYear(clamped);
    },
    [yearBounds]
  );

  return {
    disasters,
    filteredDisasters,
    loading,
    error,
    filters,
    stats,
    yearBounds,
    playYear,
    isPlaying,
    setIsPlaying,
    timelineMode,
    setTimelineMode,
    mapLayers,
    setMapLayers,
    setPlayYear: handlePlayYearChange,
    updateFilters,
    toggleCategory,
    setAllCategories,
    toggleTheme,
    resetFilters
  };
}
