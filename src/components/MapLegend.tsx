import React from 'react';
import {
  CATEGORY_COLORS,
  CATEGORY_LIST,
  CATEGORY_SHORT_LABELS,
  ThemeMode
} from '../types/disaster';

/**
 * Leyenda compacta. Se renderiza dentro de la columna inferior derecha,
 * justo encima del reproductor de tiempo (ver App).
 */
export const MapLegend: React.FC<{ theme: ThemeMode; liveActive?: boolean }> = ({
  theme,
  liveActive = false
}) => {
  void theme;
  return (
    <div className="pointer-events-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-xl px-3.5 py-2.5 text-slate-900 dark:text-slate-100">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Leyenda
        </span>
        {CATEGORY_LIST.map((cat) => (
          <span key={cat} className="flex items-center gap-1.5 text-[11px]" title={cat}>
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/40"
              style={{ backgroundColor: CATEGORY_COLORS[cat].hex }}
            />
            <span className="text-slate-600 dark:text-slate-300">
              {CATEGORY_SHORT_LABELS[cat]}
            </span>
          </span>
        ))}
        {liveActive && (
          <span className="flex items-center gap-1.5 text-[11px]">
            <span className="w-2.5 h-2.5 rounded-full shrink-0 bg-white border-2 border-red-500 animate-pulse" />
            <span className="text-slate-600 dark:text-slate-300">En vivo</span>
          </span>
        )}
      </div>
      <div className="flex items-center gap-3 pt-1.5 mt-1.5 border-t border-slate-200 dark:border-slate-700/80 text-[10px] text-slate-500 dark:text-slate-400">
        <span className="uppercase tracking-wide font-medium">Fallecidos</span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500" />
          pocos
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3.5 h-3.5 rounded-full bg-slate-400 dark:bg-slate-500" />
          muchos
        </span>
        <span className="flex items-center gap-1.5 ml-1">
          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-500 text-[9px] text-white font-bold">
            12
          </span>
          cluster
        </span>
      </div>
    </div>
  );
};
