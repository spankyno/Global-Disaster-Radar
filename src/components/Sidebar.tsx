import React, { useState } from 'react';
import {
  Search,
  Filter,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  AlertTriangle,
  Flame,
  Wind,
  Mountain,
  Activity,
  Skull,
  Globe2,
  Layers,
  CircleDot,
  Download,
  FileJson,
  Factory
} from 'lucide-react';
import {
  DisasterCategory,
  DisasterItem,
  FilterState,
  CATEGORY_COLORS,
  CATEGORY_LIST,
  CATEGORY_SHORT_LABELS
} from '../types/disaster';
import { downloadFilteredCsv, downloadFilteredGeoJSON } from '../lib/exportData';
import { useI18n } from '../i18n/I18nContext';

interface SidebarProps {
  filters: FilterState;
  updateFilters: (updater: Partial<FilterState>) => void;
  toggleCategory: (category: DisasterCategory) => void;
  setAllCategories: (value: boolean) => void;
  resetFilters: () => void;
  yearBounds: [number, number];
  stats: {
    totalEvents: number;
    totalDeaths: number;
    maxMagnitude: number;
    byCategory: Record<string, number>;
  };
  totalDatasetCount: number;
  filteredDisasters: DisasterItem[];
}

const CATEGORY_ICONS: Record<DisasterCategory, React.ReactNode> = {
  "Terremotos": <Activity className="w-4 h-4 text-red-500 dark:text-red-400" />,
  "Volcanes": <Mountain className="w-4 h-4 text-orange-500 dark:text-orange-400" />,
  "Tormentas e inundaciones": <Wind className="w-4 h-4 text-blue-500 dark:text-blue-400" />,
  "Incendios": <Flame className="w-4 h-4 text-amber-500 dark:text-amber-400" />,
  "Accidentes de transporte": <AlertTriangle className="w-4 h-4 text-purple-500 dark:text-purple-400" />,
  "Accidentes industriales/nucleares": <Factory className="w-4 h-4 text-teal-600 dark:text-teal-400" />
};

export const Sidebar: React.FC<SidebarProps> = ({
  filters,
  updateFilters,
  toggleCategory,
  setAllCategories,
  resetFilters,
  yearBounds,
  stats,
  totalDatasetCount,
  filteredDisasters
}) => {
  const { t } = useI18n();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [minYear, maxYear] = yearBounds;

  const categories: DisasterCategory[] = CATEGORY_LIST;

  const handleYearMin = (value: number) => {
    const nextMin = Math.min(value, filters.yearRange[1]);
    updateFilters({ yearRange: [nextMin, filters.yearRange[1]] });
  };

  const handleYearMax = (value: number) => {
    const nextMax = Math.max(value, filters.yearRange[0]);
    updateFilters({ yearRange: [filters.yearRange[0], nextMax] });
  };

  return (
    <aside
      className={`absolute top-16 left-0 z-20 h-[calc(100vh-7rem)] bg-white/95 dark:bg-slate-900/90 backdrop-blur-xl border-r border-slate-200 dark:border-slate-800 transition-all duration-300 flex flex-col shadow-2xl ${
        isCollapsed ? 'w-16' : 'w-80 sm:w-96'
      }`}
    >
      {/* Botón de contraer */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3.5 top-6 z-30 p-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 shadow-lg transition-colors"
        title={isCollapsed ? "Expandir barra lateral" : "Contraer barra lateral"}
      >
        {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>

      {isCollapsed ? (
        <div className="flex flex-col items-center py-6 gap-6">
          <div className="p-2 bg-red-500/10 rounded-xl text-red-500 dark:text-red-400">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div className="text-xs font-mono text-slate-500 dark:text-slate-400 writing-mode-vertical rotate-180">
            {stats.totalEvents} Eventos
          </div>
        </div>
      ) : (
        <div className="flex flex-col h-full overflow-y-auto p-6 gap-6 custom-scrollbar text-slate-900 dark:text-slate-100">
          {/* Cuadro de búsqueda */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Buscar Catástrofes
            </label>
            <div className="relative">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={filters.searchQuery}
                onChange={e => updateFilters({ searchQuery: e.target.value })}
                placeholder="Buscar por título, lugar..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>
          </div>

          {/* Modo de Representación */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Modo de Representación
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => updateFilters({ representation: 'points' })}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                  filters.representation === 'points'
                    ? 'bg-red-600 text-white border-red-600 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <CircleDot className="w-3.5 h-3.5" />
                <span>Puntos</span>
              </button>
              <button
                onClick={() => updateFilters({ representation: 'bars' })}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                  filters.representation === 'bars'
                    ? 'bg-red-600 text-white border-red-600 shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Gráficos 3D</span>
              </button>
            </div>
          </div>

          {/* Resumen estadístico en vivo */}
          <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-2xl">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Globe2 className="w-3.5 h-3.5 text-red-500 dark:text-red-400" />
                <span>Eventos Visibles</span>
              </div>
              <div className="text-xl font-bold font-mono text-slate-900 dark:text-white">
                {stats.totalEvents.toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-400 font-mono">
                de {totalDatasetCount.toLocaleString()}
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Skull className="w-3.5 h-3.5 text-orange-500 dark:text-orange-400" />
                <span>Fallecidos Total</span>
              </div>
              <div className="text-xl font-bold font-mono text-orange-600 dark:text-orange-400">
                {stats.totalDeaths.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Filtro de Categorías */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-red-500 dark:text-red-400" />
                <span>Categorías</span>
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setAllCategories(true)}
                  className="text-[11px] text-red-600 dark:text-red-400 hover:text-red-500 transition-colors"
                >
                  Todas
                </button>
                <span className="text-slate-400">·</span>
                <button
                  onClick={() => setAllCategories(false)}
                  className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-300 transition-colors"
                >
                  Ninguna
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {categories.map(cat => {
                const isSelected = filters.categories[cat];
                const count = stats.byCategory[cat] || 0;
                const colors = CATEGORY_COLORS[cat];
                return (
                  <button
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? `${colors.bg} ${colors.border} ${colors.text} shadow-sm font-medium`
                        : 'bg-slate-50 dark:bg-slate-950/30 border-slate-200 dark:border-slate-800/80 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/30'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-white/80 dark:bg-slate-900/60' : 'bg-slate-200 dark:bg-slate-900/30'}`}>
                        {CATEGORY_ICONS[cat]}
                      </div>
                      <span className="text-xs truncate max-w-[170px]" title={cat}>{CATEGORY_SHORT_LABELS[cat]}</span>
                    </div>
                    <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-800">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rango de Años — usa yearBounds del dataset */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Rango de Años
              </label>
              <span className="text-xs font-mono text-red-600 dark:text-red-400 font-bold">
                {filters.yearRange[0]} – {filters.yearRange[1]}
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={minYear}
                  max={maxYear}
                  value={filters.yearRange[0]}
                  onChange={e => handleYearMin(parseInt(e.target.value, 10))}
                  className="w-full accent-red-600 bg-slate-200 dark:bg-slate-800 rounded-lg h-1.5 cursor-pointer"
                  aria-label="Año mínimo"
                />
                <input
                  type="range"
                  min={minYear}
                  max={maxYear}
                  value={filters.yearRange[1]}
                  onChange={e => handleYearMax(parseInt(e.target.value, 10))}
                  className="w-full accent-red-600 bg-slate-200 dark:bg-slate-800 rounded-lg h-1.5 cursor-pointer"
                  aria-label="Año máximo"
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                <span>{minYear}</span>
                <span>{maxYear}</span>
              </div>
            </div>
          </div>

          {/* Mínimo de Fallecidos */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Mínimo de Fallecidos
              </label>
              <span className="text-xs font-mono text-orange-600 dark:text-orange-400 font-bold">
                {filters.minDeaths === 0 ? 'Cualquiera' : `≥ ${filters.minDeaths}`}
              </span>
            </div>
            <select
              value={filters.minDeaths}
              onChange={e => updateFilters({ minDeaths: parseInt(e.target.value, 10) })}
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-red-500 transition-colors font-mono"
            >
              <option value={0}>Todos los eventos (0+ muertos)</option>
              <option value={1}>1+ muertos</option>
              <option value={10}>10+ muertos</option>
              <option value={50}>50+ muertos</option>
              <option value={100}>100+ muertos</option>
              <option value={500}>500+ muertos</option>
              <option value={1000}>1,000+ muertos</option>
            </select>
          </div>


          {/* Export filtered selection */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('export')}
            </label>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">{t('exportHint')}</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={filteredDisasters.length === 0}
                onClick={() => downloadFilteredCsv(filteredDisasters)}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-medium transition-all bg-slate-100 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Download className="w-3.5 h-3.5" aria-hidden />
                {t('exportCsv')}
              </button>
              <button
                type="button"
                disabled={filteredDisasters.length === 0}
                onClick={() => downloadFilteredGeoJSON(filteredDisasters)}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border text-xs font-medium transition-all bg-slate-100 dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <FileJson className="w-3.5 h-3.5" aria-hidden />
                {t('exportGeojson')}
              </button>
            </div>
          </div>

          {/* Restablecer Filtros */}
          <button
            onClick={resetFilters}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-slate-100 dark:bg-slate-800/60 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-medium transition-colors mt-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restablecer Filtros</span>
          </button>
        </div>
      )}
    </aside>
  );
};
