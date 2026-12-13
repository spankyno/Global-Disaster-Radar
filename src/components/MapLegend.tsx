import React from 'react';
import { CATEGORY_COLORS, CATEGORY_LIST, ThemeMode } from '../types/disaster';

export const MapLegend: React.FC<{ theme: ThemeMode }> = ({ theme }) => {
  void theme;
  return (
    {/* Bottom-left: clears timeline (bottom-right) and sidebar */}
    <div className="absolute bottom-3 left-3 z-30 pointer-events-none md:left-[22rem] max-w-[min(calc(100vw-8rem),18rem)]">
      <div className="pointer-events-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-xl px-4 py-3 text-slate-900 dark:text-slate-100 max-w-[min(100vw-2rem,20rem)]">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          Leyenda
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1.5 mb-2.5">
          {CATEGORY_LIST.map((cat) => (
            <div key={cat} className="flex items-center gap-1.5 text-[11px]">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/40"
                style={{ backgroundColor: CATEGORY_COLORS[cat].hex }}
              />
              <span className="text-slate-600 dark:text-slate-300 truncate max-w-[7.5rem]">
                {cat}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-700/80 text-[10px] text-slate-500 dark:text-slate-400">
          <span className="uppercase tracking-wide font-medium">Fallecidos</span>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500" />
            <span>pocos</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-3.5 h-3.5 rounded-full bg-slate-400 dark:bg-slate-500" />
            <span>muchos</span>
          </div>
          <div className="flex items-center gap-1.5 ml-1">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-500 text-[9px] text-white font-bold">
              12
            </span>
            <span>cluster / hex</span>
          </div>
        </div>
      </div>
    </div>
  );
};
