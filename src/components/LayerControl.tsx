import React from 'react';
import { Layers, Flame, CircleDot, Grid3x3, Radio, RefreshCw, Loader2 } from 'lucide-react';
import { MapLayerVisibility, ThemeMode } from '../types/disaster';

export interface LiveStatus {
  loading: boolean;
  count: number;
  errors: string[];
  fetchedAt: number | null;
  onRefresh: () => void;
}

interface LayerControlProps {
  layers: MapLayerVisibility;
  onChange: (next: Partial<MapLayerVisibility>) => void;
  theme: ThemeMode;
  /** Heatmap/clusters/puntos solo tienen sentido en el mapa 2D */
  showMapLayers: boolean;
  liveStatus: LiveStatus;
}

export const LayerControl: React.FC<LayerControlProps> = ({
  layers,
  onChange,
  theme,
  showMapLayers,
  liveStatus
}) => {
  void theme;
  const items: {
    key: 'heatmap' | 'clusters' | 'points';
    label: string;
    icon: React.ReactNode;
  }[] = [
    { key: 'heatmap', label: 'Heatmap', icon: <Flame className="w-3.5 h-3.5" /> },
    { key: 'clusters', label: 'Clusters', icon: <Grid3x3 className="w-3.5 h-3.5" /> },
    { key: 'points', label: 'Puntos', icon: <CircleDot className="w-3.5 h-3.5" /> }
  ];

  const btnClass = (on: boolean) =>
    `flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
      on
        ? 'bg-red-600/15 text-red-600 dark:text-red-400 border border-red-500/30'
        : 'bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border border-transparent hover:bg-slate-200 dark:hover:bg-slate-800'
    }`;

  return (
    <div className="absolute top-20 right-4 z-30">
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-xl px-3 py-2.5 text-slate-900 dark:text-slate-100 w-44">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 px-0.5">
          <Layers className="w-3 h-3" />
          Capas
        </div>
        <div className="flex flex-col gap-1">
          {showMapLayers &&
            items.map(({ key, label, icon }) => {
              const on = layers[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChange({ [key]: !on })}
                  aria-pressed={on}
                  className={btnClass(on)}
                >
                  {icon}
                  <span>{label}</span>
                  <span
                    className={`ml-auto w-1.5 h-1.5 rounded-full ${
                      on ? 'bg-red-500' : 'bg-slate-400/50'
                    }`}
                  />
                </button>
              );
            })}

          <button
            type="button"
            onClick={() => onChange({ live: !layers.live })}
            aria-pressed={layers.live}
            className={btnClass(layers.live)}
            title="Terremotos USGS (24 h) y eventos NASA EONET (30 días), sin clave"
          >
            <Radio className="w-3.5 h-3.5" />
            <span>En vivo</span>
            <span
              className={`ml-auto w-1.5 h-1.5 rounded-full ${
                layers.live ? 'bg-red-500 animate-pulse' : 'bg-slate-400/50'
              }`}
            />
          </button>

          {layers.live && (
            <div className="px-1 pt-1 text-[10px] leading-snug text-slate-500 dark:text-slate-400">
              {liveStatus.loading ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="w-3 h-3 animate-spin" /> Consultando USGS/EONET…
                </span>
              ) : (
                <>
                  <span>
                    {liveStatus.count.toLocaleString('es-ES')} eventos USGS + EONET
                    {liveStatus.fetchedAt
                      ? ` · ${new Date(liveStatus.fetchedAt).toLocaleTimeString('es-ES', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}`
                      : ''}
                  </span>
                  {liveStatus.errors.length > 0 && (
                    <span className="block text-amber-600 dark:text-amber-400">
                      {liveStatus.errors.join(' · ')}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={liveStatus.onRefresh}
                    className="mt-1 flex items-center gap-1 text-red-600 dark:text-red-400 hover:text-red-500 font-medium"
                  >
                    <RefreshCw className="w-3 h-3" /> Actualizar
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
