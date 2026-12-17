import React from 'react';
import { Loader2, Globe, Map } from 'lucide-react';

/** Placeholder while a heavy view chunk (Globe / Map) is loading */
export const ViewFallback: React.FC<{ kind?: 'globe' | 'map' | 'generic' }> = ({
  kind = 'generic'
}) => {
  const Icon = kind === 'map' ? Map : Globe;
  const label =
    kind === 'map'
      ? 'Cargando mapa 2D…'
      : kind === 'globe'
        ? 'Cargando globo 3D…'
        : 'Cargando vista…';

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-100/90 dark:bg-slate-950/90 text-slate-700 dark:text-slate-300 z-10">
      <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/25 text-red-500 dark:text-red-400">
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex items-center gap-2 text-sm font-medium">
        <Loader2 className="w-4 h-4 animate-spin text-red-500" />
        <span>{label}</span>
      </div>
      <p className="text-[11px] text-slate-500 dark:text-slate-500 max-w-xs text-center px-4">
        Three.js / MapLibre se cargan bajo demanda para acelerar el arranque.
      </p>
    </div>
  );
};
