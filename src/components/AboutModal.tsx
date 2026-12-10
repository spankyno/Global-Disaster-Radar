import React from 'react';
import { X, ShieldAlert, Cpu, Globe, MapPin, BarChart2, Layers, ExternalLink, Code2, Sparkles, User, Mail } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPrivacy: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose, onOpenPrivacy }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 rounded-3xl shadow-2xl p-6 md:p-8 text-slate-900 dark:text-slate-100 max-h-[90vh] overflow-y-auto custom-scrollbar">
        {/* Cabecera */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-500 dark:text-red-400">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Acerca del Radar Global de Catástrofes</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Plataforma geoespacial de catástrofes naturales e industriales</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Bento Grid Asimétrico */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {/* Tarjeta 1: Propósito (Span 2) */}
          <div className="md:col-span-2 p-6 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-red-600 dark:text-red-400 mb-2">
                <Sparkles className="w-4 h-4" />
                <span>Propósito del Proyecto</span>
              </div>
              <h3 className="text-lg font-bold mb-2">Visualización geoespacial inmersiva en tiempo real</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Global Disaster Radar analiza y presenta un catálogo histórico y actualizado de catástrofes naturales e industriales globales (terremotos, volcanes, inundaciones, incendios forestales y accidentes de transporte) ofreciendo tanto un Globo 3D interactivo como un Mapa 2D de ultra alto rendimiento.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20">Terremotos</span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20">Volcanes</span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">Tormentas e Inundaciones</span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">Incendios</span>
              <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">Accidentes</span>
            </div>
          </div>

          {/* Tarjeta 2: Autor y Enlaces (Span 1) */}
          <div className="p-6 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                <User className="w-4 h-4 text-red-500" />
                <span>Autor & Creador</span>
              </div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">Aitor Sánchez Gutiérrez</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Senior Frontend & Geospatial Engineer. Especialista en experiencias web modernas y visualización de datos.
              </p>
            </div>
            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <a
                href="https://aitorsanchez.pages.dev/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between text-xs text-red-600 dark:text-red-400 hover:underline font-medium"
              >
                <span>Visitar Blog</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://aitorhub.vercel.app/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between text-xs text-red-600 dark:text-red-400 hover:underline font-medium"
              >
                <span>Aitor Hub</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://aitorsanchez.pages.dev/contacto/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between text-xs text-red-600 dark:text-red-400 hover:underline font-medium"
              >
                <span>Contacto Oficial</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Tarjeta 3: Stack Tecnológico (Span 1) */}
          <div className="p-6 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Cpu className="w-4 h-4 text-blue-500" />
              <span>Stack Tecnológico</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 font-mono">
              <li className="flex items-center justify-between p-1.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <span>React 19 & TypeScript</span>
                <span className="text-red-500">Core</span>
              </li>
              <li className="flex items-center justify-between p-1.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <span>globe.gl & Three.js</span>
                <span className="text-blue-500">Globo 3D</span>
              </li>
              <li className="flex items-center justify-between p-1.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <span>MapLibre GL JS</span>
                <span className="text-amber-500">Mapa 2D</span>
              </li>
              <li className="flex items-center justify-between p-1.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
                <span>Tailwind CSS v4</span>
                <span className="text-purple-500">Estilos</span>
              </li>
            </ul>
          </div>

          {/* Tarjeta 4: Previsualización Open Graph (Span 2) */}
          <div className="md:col-span-2 p-6 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Globe className="w-4 h-4 text-emerald-500" />
                <span>Tarjeta Social Open Graph & Twitter (1200×630)</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">og-image.jpg</span>
            </div>
            <div className="relative aspect-[1200/630] w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 shadow-md">
              <img
                src="/og-image.jpg"
                alt="Vista previa de tarjeta Social OpenGraph"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>

        {/* Acciones de pie de modal */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
          <button
            onClick={onOpenPrivacy}
            className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline font-medium"
          >
            Ver Política de Privacidad
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-medium transition-colors shadow-md shadow-red-600/20"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
