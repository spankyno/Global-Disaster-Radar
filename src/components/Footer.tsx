import React from 'react';
import { ExternalLink, ShieldCheck, Info, Mail, Globe, Code } from 'lucide-react';

interface FooterProps {
  onOpenAbout: () => void;
  onOpenPrivacy: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAbout, onOpenPrivacy }) => {
  return (
    <footer className="relative z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 py-3 px-6 text-xs shadow-inner">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Copyright */}
        <div className="text-center sm:text-left">
          <span className="font-medium text-slate-800 dark:text-slate-200">
            Autor: Aitor Sánchez Gutiérrez.
          </span>
          <span className="ml-1.5 text-slate-500">
            © 2026 - Todos los derechos reservados.
          </span>
        </div>

        {/* Links */}
        <div className="flex flex-wrap items-center justify-center gap-5 font-medium">
          <button
            onClick={onOpenAbout}
            className="flex items-center gap-1.5 hover:text-red-600 dark:hover:text-red-400 transition-colors"
          >
            <Info className="w-3.5 h-3.5" />
            <span>Acerca de</span>
          </button>

          <a
            href="https://aitorsanchez.pages.dev/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 hover:text-red-600 dark:hover:text-red-400 transition-colors"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Blog</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </a>

          <a
            href="https://aitorhub.vercel.app/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 hover:text-red-600 dark:hover:text-red-400 transition-colors"
          >
            <Code className="w-3.5 h-3.5" />
            <span>Aitor Hub</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </a>

          <a
            href="https://aitorsanchez.pages.dev/contacto/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 hover:text-red-600 dark:hover:text-red-400 transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Contacto</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </a>

          <button
            onClick={onOpenPrivacy}
            className="flex items-center gap-1.5 hover:text-red-600 dark:hover:text-red-400 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Privacidad</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
