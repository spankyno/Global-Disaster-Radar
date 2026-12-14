import React, { useState } from 'react';
import {
  Globe,
  Map,
  BarChart2,
  ShieldAlert,
  Sun,
  Moon,
  Layers,
  CircleDot,
  Share2,
  Check
} from 'lucide-react';
import { ViewMode, ThemeMode, RepresentationMode, FilterState } from '../types/disaster';
import { useI18n } from '../i18n/I18nContext';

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
  filters: FilterState;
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
  totalEvents,
  filters
}) => {
  const { t, locale, setLocale } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    // La URL ya lleva sincronizados filtros, timeline, capas y live (useDisasters)
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: t('appTitle'), url });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        /* ignore */
      }
    }
  };

  return (
    <header
      className="relative z-30 flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 shadow-lg"
      role="banner"
    >
      <div className="flex items-center gap-3 shrink-0 min-w-0">
        <div
          className="p-2 bg-red-500/10 border border-red-500/30 rounded-xl text-red-500 dark:text-red-400"
          aria-hidden
        >
          <ShieldAlert className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h1 className="text-base font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
            <span className="truncate">{t('appTitle')}</span>
            <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400 border border-slate-300 dark:border-slate-700 shrink-0">
              {t('liveBadge')}
            </span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 hidden sm:block truncate">
            {t('appSubtitle')}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2" role="group" aria-label="View mode">
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950/60 p-1 rounded-xl border border-slate-200 dark:border-slate-800/80">
          <button
            type="button"
            onClick={() => onViewModeChange('globe')}
            aria-pressed={viewMode === 'globe'}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
              viewMode === 'globe'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/50'
            }`}
          >
            <Globe className="w-3.5 h-3.5" aria-hidden />
            <span className="hidden xs:inline sm:inline">{t('globe')}</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('map')}
            aria-pressed={viewMode === 'map'}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 ${
              viewMode === 'map'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/50'
            }`}
          >
            <Map className="w-3.5 h-3.5" aria-hidden />
            <span>{t('map')}</span>
          </button>
        </div>

        <div
          className="hidden md:flex items-center gap-1 bg-slate-100 dark:bg-slate-950/60 p-1 rounded-xl border border-slate-200 dark:border-slate-800/80"
          role="group"
          aria-label={t('representation')}
        >
          <button
            type="button"
            onClick={() => onRepresentationChange('points')}
            aria-pressed={representation === 'points'}
            title={t('points')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap ${
              representation === 'points'
                ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <CircleDot className="w-3.5 h-3.5" aria-hidden />
            <span>{t('points')}</span>
          </button>
          <button
            type="button"
            onClick={() => onRepresentationChange('bars')}
            aria-pressed={representation === 'bars'}
            title={viewMode === 'globe' ? t('bars') : t('weighted')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap ${
              representation === 'bars'
                ? 'bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" aria-hidden />
            <span>{viewMode === 'globe' ? t('bars') : t('weighted')}</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <span className="hidden lg:inline text-[11px] font-mono text-slate-500 dark:text-slate-400">
          {totalVisible}/{totalEvents}
        </span>

        <button
          type="button"
          onClick={handleShare}
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          aria-label={copied ? t('shareCopied') : t('share')}
          title={copied ? t('shareCopied') : t('share')}
        >
          {copied ? (
            <Check className="w-4 h-4 text-green-500" aria-hidden />
          ) : (
            <Share2 className="w-4 h-4" aria-hidden />
          )}
        </button>

        <div
          className="flex rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden text-[11px] font-semibold"
          role="group"
          aria-label={t('language')}
        >
          <button
            type="button"
            onClick={() => setLocale('es')}
            aria-pressed={locale === 'es'}
            className={`px-2 py-1.5 transition-colors ${
              locale === 'es'
                ? 'bg-red-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            ES
          </button>
          <button
            type="button"
            onClick={() => setLocale('en')}
            aria-pressed={locale === 'en'}
            className={`px-2 py-1.5 transition-colors ${
              locale === 'en'
                ? 'bg-red-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            EN
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          aria-label={theme === 'dark' ? t('themeLight') : t('themeDark')}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4" aria-hidden />
          ) : (
            <Moon className="w-4 h-4" aria-hidden />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenAnalytics}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium transition-colors"
          aria-label={t('analytics')}
        >
          <BarChart2 className="w-4 h-4" aria-hidden />
          <span className="hidden sm:inline">{t('analytics')}</span>
        </button>
      </div>
    </header>
  );
};
