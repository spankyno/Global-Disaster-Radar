import { useState, useEffect, useMemo, useCallback } from 'react';
import { DisasterItem, DisasterCategory, FilterState } from '../types/disaster';

const ALL_CATEGORIES_ON: Record<DisasterCategory, boolean> = {
  "Terremotos": true,
  "Volcanes": true,
  "Tormentas e inundaciones": true,
  "Incendios": true,
  "Accidentes de transporte": true
};

export function useDisasters() {
  const [disasters, setDisasters] = useState<DisasterItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  /** Rango real del dataset (se actualiza al cargar) */
  const [yearBounds, setYearBounds] = useState<[number, number]>([1960, 2026]);

  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    categories: { ...ALL_CATEGORIES_ON },
    yearRange: [1960, 2026],
    minDeaths: 0,
    viewMode: 'globe',
    theme: 'dark',
    representation: 'points',
    selectedId: null,
    hoveredId: null
  });

  // Sync theme with document.documentElement class
  useEffect(() => {
    if (filters.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [filters.theme]);

  useEffect(() => {
    fetch('/assets/aistudio/disasters_5b099630.json')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load disaster dataset');
        return res.json();
      })
      .then((data: DisasterItem[]) => {
        setDisasters(data);
        if (data.length > 0) {
          const years = data.map(d => d.year).filter(y => !isNaN(y));
          const minY = Math.min(...years);
          const maxY = Math.max(...years);
          setYearBounds([minY, maxY]);
          setFilters(prev => ({
            ...prev,
            yearRange: [minY, maxY]
          }));
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const filteredDisasters = useMemo(() => {
    return disasters.filter(item => {
      if (!filters.categories[item.category]) return false;
      if (item.year < filters.yearRange[0] || item.year > filters.yearRange[1]) return false;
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
  }, [disasters, filters]);

  const stats = useMemo(() => {
    const totalEvents = filteredDisasters.length;
    const totalDeaths = filteredDisasters.reduce((acc, curr) => acc + (curr.deaths || 0), 0);
    const maxMagnitude = filteredDisasters.reduce((max, curr) => {
      const mag = curr.magnitude ? parseFloat(curr.magnitude) : 0;
      return mag > max ? mag : max;
    }, 0);

    const byCategory = filteredDisasters.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { totalEvents, totalDeaths, maxMagnitude, byCategory };
  }, [filteredDisasters]);

  const updateFilters = useCallback((updater: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...updater }));
  }, []);

  const toggleCategory = useCallback((category: DisasterCategory) => {
    setFilters(prev => ({
      ...prev,
      categories: {
        ...prev.categories,
        [category]: !prev.categories[category]
      }
    }));
  }, []);

  const setAllCategories = useCallback((value: boolean) => {
    setFilters(prev => ({
      ...prev,
      categories: {
        "Terremotos": value,
        "Volcanes": value,
        "Tormentas e inundaciones": value,
        "Incendios": value,
        "Accidentes de transporte": value
      }
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setFilters(prev => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark'
    }));
  }, []);

  /** Restablece búsqueda, años (al rango del dataset), min. fallecidos y categorías. */
  const resetFilters = useCallback(() => {
    setFilters(prev => ({
      ...prev,
      searchQuery: '',
      categories: { ...ALL_CATEGORIES_ON },
      yearRange: [...yearBounds] as [number, number],
      minDeaths: 0,
      selectedId: null,
      hoveredId: null
    }));
  }, [yearBounds]);

  return {
    disasters,
    filteredDisasters,
    loading,
    error,
    filters,
    stats,
    yearBounds,
    updateFilters,
    toggleCategory,
    setAllCategories,
    toggleTheme,
    resetFilters
  };
}
