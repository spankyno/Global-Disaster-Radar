import React from 'react';
import { X, ExternalLink, Calendar, Skull, Activity, MapPin, Globe } from 'lucide-react';
import { DisasterItem, CATEGORY_COLORS } from '../types/disaster';

interface DisasterCardProps {
  disaster: DisasterItem | null;
  onClose: () => void;
}

export const DisasterCard: React.FC<DisasterCardProps> = ({ disaster, onClose }) => {
  if (!disaster) return null;

  const colors = CATEGORY_COLORS[disaster.category] || {
    bg: 'bg-slate-800',
    text: 'text-slate-300',
    hex: '#94A3B8',
    border: 'border-slate-700'
  };

  const handleWikiClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disaster.wikiTitle) {
      // Solo códigos de idioma de 2-3 letras: evita que un valor raro del dataset cambie el host
      const lang = /^[a-z]{2,3}$/.test(disaster.wikiLang ?? '') ? disaster.wikiLang! : 'es';
      const url = `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(disaster.wikiTitle)}`;
      window.open(url, '_blank', 'noopener');
    }
  };

  return (
    <div className="absolute bottom-[15rem] right-3 md:right-4 z-40 w-[min(calc(100vw-1.5rem),24rem)] max-h-[calc(100vh-22rem)] overflow-y-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-2xl p-5 text-slate-900 dark:text-slate-100 animate-in fade-in slide-in-from-bottom-6 duration-300">
      {/* Cabecera */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded-md font-semibold border ${colors.bg} ${colors.text} ${colors.border}`}>
            {disaster.category}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {disaster.datePrecision === 'year'
              ? disaster.date.slice(0, 4)
              : disaster.datePrecision === 'month'
                ? disaster.date.slice(0, 7)
                : disaster.date}
            {disaster.datePrecision && disaster.datePrecision !== 'day' ? ' (aprox.)' : ''}
          </span>
          {disaster.isLive && (
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-md font-bold bg-red-600 text-white animate-pulse">
              En vivo · {disaster.sourceName}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="p-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Título */}
      <h3 className="text-base font-bold mb-3 leading-snug">
        {disaster.title}
      </h3>

      {/* Métricas */}
      <div className="grid grid-cols-2 gap-2.5 mb-4 p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-orange-500/10 rounded-lg text-orange-600 dark:text-orange-400">
            <Skull className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400 text-[10px] uppercase">Fallecidos</div>
            <div className="font-mono font-bold">
              {disaster.deaths !== null
                ? disaster.deaths.toLocaleString('es-ES')
                : 'Desconocido'}
              {disaster.deathsMin != null &&
              disaster.deathsMax != null &&
              disaster.deathsMax > disaster.deathsMin ? (
                <span className="block text-[10px] font-normal text-slate-500 dark:text-slate-400">
                  rango {disaster.deathsMin.toLocaleString('es-ES')}–
                  {disaster.deathsMax.toLocaleString('es-ES')}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-red-500/10 rounded-lg text-red-600 dark:text-red-400">
            <Activity className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-slate-500 dark:text-slate-400 text-[10px] uppercase">Magnitud</div>
            <div className="font-mono font-bold">
              {disaster.magnitude ? `${disaster.magnitude} M` : 'N/D'}
            </div>
          </div>
        </div>
      </div>

      {/* Ubicación */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-4 px-1">
        <div className="flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-mono">Lat: {disaster.lat.toFixed(3)}°, Lon: {disaster.lon.toFixed(3)}°</span>
        </div>
        {disaster.approxLocation && (
          <span className="text-[10px] italic text-slate-400">Ubicación aprox.</span>
        )}
      </div>

      {/* Enlace a la fuente */}
      {disaster.isLive && disaster.sourceUrl ? (
        <button
          onClick={() => window.open(disaster.sourceUrl, '_blank', 'noopener')}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-medium transition-colors shadow-lg shadow-red-600/20"
        >
          <Globe className="w-4 h-4" />
          <span>Ver en {disaster.sourceName}</span>
          <ExternalLink className="w-3.5 h-3.5 ml-1" />
        </button>
      ) : disaster.wikiTitle ? (
        <button
          onClick={handleWikiClick}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-medium transition-colors shadow-lg shadow-red-600/20"
        >
          <Globe className="w-4 h-4" />
          <span>Leer en Wikipedia ({disaster.wikiLang || 'es'})</span>
          <ExternalLink className="w-3.5 h-3.5 ml-1" />
        </button>
      ) : (
        <div className="w-full text-center py-2 text-xs text-slate-400 italic bg-slate-100 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-800">
          Sin artículo en Wikipedia disponible
        </div>
      )}
    </div>
  );
};
