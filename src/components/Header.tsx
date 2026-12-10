import React from 'react';
import { Globe, Map, BarChart2, ShieldAlert, Sun, Moon, Layers, CircleDot } from 'lucide-react';
import { ViewMode, ThemeMode, RepresentationMode } from '../types/disaster';

interface HeaderProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  representation: RepresentationMode;
  onRepresentationChange: (rep: RepresentationMode) => void;
  onOpenAnalytics: () => void;
  totalVisible: number;
  totalEvents: number;
}

export const Header: React.FC<HeaderProps> = ({
  viewMode,
  onViewModeChange,
  theme,
  onToggleTheme,
  representation,
  onRepresentationChange,
  onOpenAnalytics,
  totalVisible,
  totalEvents
}) => {
  return (
    <header className="relative z-30 flex items-center justify-between gap-4 px-6 py-3.5 bg-slate-900/90 dark:bg-slate-900/90 bg-white/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-lg">
      {/* Zona 1: Título y marca */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="p-2 bg-red-500/10 border border-red-500/30 rounded-xl text-red-500 dark:text-red-400">
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Radar Global de Catástrofes
            <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400 border border-slate-300 dark:border-slate-700">3D / 2D en Vivo</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 hidden sm:block">
            Catástrofes naturales e industriales a escala mundial
          </p>
        </div>
      </div>

      {/* Zona 2: Modos de vista y representación */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950/60 p-1 rounded-xl border border-slate-200 dark:border-slate-800/80">
          <button
            onClick={() => onViewModeChange('globe')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
              viewMode === 'globe'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/50'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Globo 3D</span>
          </button>

          <button
            onClick={() => onViewModeChange('map')}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
              viewMode === 'map'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/50'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Mapa 2D</span>
          </button>
        </div>

        {/* Selector de Representación */}
        <div className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-950/60 p-1 rounded-xl border border-slate-200 dark:border-slate-800/80">
          <button
            onClick={() => onRepresentationChange('points')}
            title="Marcadores de puntos estándar"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap ${
              representation === 'points'
                ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <CircleDot className="w-3.5 h-3.5" />
            <span>Puntos</span>
          </button>
          <button
            onClick={() => onRepresentationChange('bars')}
            title="Gráficos de barras 3D / Ponderación"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap ${
              representation === 'bars'
                ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{viewMode === 'globe' ? 'Gráficos 3D' : 'Ponderado'}</span>
          </button>
        </div>
      </div>

      {/* Zona 3: Tema y Analíticas */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          className="p-2.5 bg-slate-100 dark:bg-slate-800/60 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 rounded-xl transition-all shadow-sm"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
        </button>

        <button
          onClick={onOpenAnalytics}
          className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 border border-slate-700 rounded-xl transition-all shadow-sm whitespace-nowrap shrink-0"
        >
          <BarChart2 className="w-4 h-4 text-red-400" />
          <span className="hidden sm:inline">Estadísticas</span>
        </button>
      </div>
    </header>
  );
};
