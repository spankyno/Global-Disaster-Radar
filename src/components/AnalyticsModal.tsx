import React from 'react';
import { X, BarChart2, Skull, Globe, Activity, TrendingUp } from 'lucide-react';
import { DisasterItem, DisasterCategory, CATEGORY_COLORS } from '../types/disaster';

interface AnalyticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  filteredDisasters: DisasterItem[];
  allDisasters: DisasterItem[];
}

export const AnalyticsModal: React.FC<AnalyticsModalProps> = ({
  isOpen,
  onClose,
  filteredDisasters,
  allDisasters
}) => {
  if (!isOpen) return null;

  const totalDeaths = filteredDisasters.reduce((acc, d) => acc + (d.deaths || 0), 0);
  const deadliest = [...filteredDisasters]
    .filter(d => d.deaths !== null)
    .sort((a, b) => (b.deaths || 0) - (a.deaths || 0))
    .slice(0, 5);

  const categories: DisasterCategory[] = [
    "Terremotos",
    "Volcanes",
    "Tormentas e inundaciones",
    "Incendios",
    "Accidentes de transporte"
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-3xl shadow-2xl p-6 md:p-8 text-slate-900 dark:text-slate-100 max-h-[90vh] overflow-y-auto custom-scrollbar">
        {/* Cabecera */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-500 dark:text-red-400">
              <BarChart2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Estadísticas y Analítica de Catástrofes</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Informes agregados del conjunto de datos filtrado</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tarjetas de métricas superiores */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-red-500 dark:text-red-400" />
              <span>Eventos Filtrados</span>
            </div>
            <div className="text-2xl font-bold font-mono">
              {filteredDisasters.length.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-400">
              De {allDisasters.length.toLocaleString()} totales
            </div>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Skull className="w-4 h-4 text-orange-500 dark:text-orange-400" />
              <span>Fallecidos Totales</span>
            </div>
            <div className="text-2xl font-bold font-mono text-orange-600 dark:text-orange-400">
              {totalDeaths.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-400">
              Víctimas registradas
            </div>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-blue-500 dark:text-blue-400" />
              <span>Promedio de Muertes</span>
            </div>
            <div className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">
              {filteredDisasters.length > 0 ? Math.round(totalDeaths / filteredDisasters.length) : 0}
            </div>
            <div className="text-[10px] text-slate-400">
              Índice de severidad
            </div>
          </div>
        </div>

        {/* Desglose por categoría */}
        <div className="space-y-4 mb-8">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Eventos por Categoría
          </h3>
          <div className="space-y-3">
            {categories.map(cat => {
              const count = filteredDisasters.filter(d => d.category === cat).length;
              const pct = filteredDisasters.length > 0 ? (count / filteredDisasters.length) * 100 : 0;
              const colors = CATEGORY_COLORS[cat];
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className={`font-medium ${colors.text}`}>{cat}</span>
                    <span className="font-mono text-slate-600 dark:text-slate-300">{count} eventos ({pct.toFixed(1)}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-200 dark:border-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        cat === 'Terremotos' ? 'bg-red-500' :
                        cat === 'Volcanes' ? 'bg-orange-500' :
                        cat === 'Tormentas e inundaciones' ? 'bg-blue-500' :
                        cat === 'Incendios' ? 'bg-amber-500' : 'bg-purple-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Eventos más mortíferos */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Eventos Más Mortíferos Filtrados
          </h3>
          <div className="space-y-2">
            {deadliest.length > 0 ? (
              deadliest.map(d => (
                <div key={d.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-xl">
                  <div>
                    <div className="text-sm font-bold mb-0.5">{d.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                      <span>{d.category}</span>
                      <span>·</span>
                      <span className="font-mono">{d.date}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold font-mono text-orange-600 dark:text-orange-400">
                      {d.deaths?.toLocaleString()} muertos
                    </div>
                    {d.magnitude && (
                      <div className="text-xs font-mono text-slate-400">{d.magnitude} M</div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-slate-400 text-xs">
                No hay muertes registradas para los filtros actuales
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
