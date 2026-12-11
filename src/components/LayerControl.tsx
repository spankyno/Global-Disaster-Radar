import React from 'react';
import { Layers, Flame, CircleDot, Grid3x3 } from 'lucide-react';
import { MapLayerVisibility, ThemeMode } from '../types/disaster';

interface LayerControlProps {
  layers: MapLayerVisibility;
  onChange: (next: Partial<MapLayerVisibility>) => void;
  theme: ThemeMode;
  /** Solo visible en vista mapa */
  visible: boolean;
}

export const LayerControl: React.FC<LayerControlProps> = ({
  layers,
  onChange,
  theme,
  visible
}) => {
  if (!visible) return null;

  const items: {
    key: keyof MapLayerVisibility;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      key: 'heatmap',
      label: 'Heatmap',
      icon: <Flame className="w-3.5 h-3.5" />
    },
    {
      key: 'clusters',
      label: 'Clusters',
      icon: <Grid3x3 className="w-3.5 h-3.5" />
    },
    {
      key: 'points',
      label: 'Puntos',
      icon: <CircleDot className="w-3.5 h-3.5" />
    }
  ];

  return (
    <div
      className={`absolute top-20 right-4 z-30 ${
        theme === 'dark' ? '' : ''
      }`}
    >
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-xl px-3 py-2.5 text-slate-900 dark:text-slate-100">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2 px-0.5">
          <Layers className="w-3 h-3" />
          Capas
        </div>
        <div className="flex flex-col gap-1">
          {items.map(({ key, label, icon }) => {
            const on = layers[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChange({ [key]: !on })}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  on
                    ? 'bg-red-600/15 text-red-600 dark:text-red-400 border border-red-500/30'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border border-transparent hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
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
        </div>
      </div>
    </div>
  );
};
