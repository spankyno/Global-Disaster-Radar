import React, { useEffect, useRef, useCallback, useState } from 'react';
import { TimelineMode } from '../types/disaster';
import { Play, Pause, SkipBack } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

interface TimelineBarProps {
  yearBounds: [number, number];
  playYear: number;
  isPlaying: boolean;
  onPlayYearChange: (year: number) => void;
  onPlayingChange: (playing: boolean) => void;
  mode: TimelineMode;
  onModeChange: (mode: TimelineMode) => void;
  visibleCount: number;
  visibleDeaths: number;
}

/**
 * Reproductor temporal (storytelling): slider + play/pause + velocidad +
 * modo acumulado / solo año. Se sitúa bajo la leyenda (ver App).
 */
const SPEEDS = [
  { label: '1×', ms: 550 },
  { label: '2×', ms: 280 },
  { label: '4×', ms: 140 }
];

export const TimelineBar: React.FC<TimelineBarProps> = ({
  yearBounds,
  playYear,
  isPlaying,
  onPlayYearChange,
  onPlayingChange,
  mode,
  onModeChange,
  visibleCount,
  visibleDeaths
}) => {
  const [speedIdx, setSpeedIdx] = useState(0);
  const intervalMs = SPEEDS[speedIdx].ms;
  const { t } = useI18n();
  const [minY, maxY] = yearBounds;
  const playYearRef = useRef(playYear);
  playYearRef.current = playYear;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearTimer();
    if (!isPlaying) return;

    timerRef.current = setInterval(() => {
      const next = Math.min(maxY, playYearRef.current + 1);
      onPlayYearChange(next);
      if (next >= maxY) {
        onPlayingChange(false);
      }
    }, intervalMs);

    return clearTimer;
  }, [isPlaying, maxY, intervalMs, onPlayYearChange, onPlayingChange, clearTimer]);

  const handleReset = () => {
    onPlayingChange(false);
    onPlayYearChange(minY);
  };

  const progress = maxY > minY ? ((playYear - minY) / (maxY - minY)) * 100 : 0;

  return (
    <div role="region" aria-label={t('timeline')}>
      <div className="pointer-events-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-xl px-3 py-2.5 text-slate-900 dark:text-slate-100">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"
            aria-label={t('resetFilters')}
            title={String(minY)}
          >
            <SkipBack className="w-4 h-4" aria-hidden />
          </button>

          <button
            type="button"
            onClick={() => {
              if (playYear >= maxY) onPlayYearChange(minY);
              onPlayingChange(!isPlaying);
            }}
            className="p-2 rounded-xl bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/20 transition-colors shrink-0"
            aria-label={isPlaying ? t('pause') : t('play')}
            aria-pressed={isPlaying}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" aria-hidden />
            ) : (
              <Play className="w-4 h-4" aria-hidden />
            )}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 mb-1">
              <span>{minY}</span>
              <span className="font-bold text-red-500 dark:text-red-400 text-xs tabular-nums">
                {playYear}
              </span>
              <span>{maxY}</span>
            </div>
            <label className="sr-only" htmlFor="timeline-year">
              {t('timeline')}
            </label>
            <input
              id="timeline-year"
              type="range"
              min={minY}
              max={maxY}
              step={1}
              value={playYear}
              onChange={(e) => {
                onPlayingChange(false);
                onPlayYearChange(Number(e.target.value));
              }}
              className="w-full h-2 rounded-full appearance-none cursor-pointer accent-red-600"
              style={{
                background: `linear-gradient(to right, #dc2626 0%, #dc2626 ${progress}%, rgb(100 116 139 / 0.35) ${progress}%, rgb(100 116 139 / 0.35) 100%)`
              }}
              aria-valuemin={minY}
              aria-valuemax={maxY}
              aria-valuenow={playYear}
              aria-valuetext={String(playYear)}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-200 dark:border-slate-700/80">
          <div className="flex rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 text-[10px] font-medium">
            <button
              type="button"
              onClick={() => onModeChange('cumulative')}
              aria-pressed={mode === 'cumulative'}
              className={`px-2 py-1 transition-colors ${
                mode === 'cumulative'
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              Acumulado
            </button>
            <button
              type="button"
              onClick={() => onModeChange('year')}
              aria-pressed={mode === 'year'}
              className={`px-2 py-1 transition-colors ${
                mode === 'year'
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              Solo año
            </button>
          </div>
          <button
            type="button"
            onClick={() => setSpeedIdx((i) => (i + 1) % SPEEDS.length)}
            className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[10px] font-mono font-bold text-slate-600 dark:text-slate-300 transition-colors"
            aria-label="Velocidad de reproducción"
            title="Velocidad de reproducción"
          >
            {SPEEDS[speedIdx].label}
          </button>
          <span className="ml-auto text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {mode === 'year' ? `En ${playYear}: ` : `Hasta ${playYear}: `}
            <strong className="text-slate-700 dark:text-slate-200">
              {visibleCount.toLocaleString('es-ES')}
            </strong>{' '}
            eventos · {visibleDeaths.toLocaleString('es-ES')} fallecidos
          </span>
        </div>
      </div>
    </div>
  );
};
