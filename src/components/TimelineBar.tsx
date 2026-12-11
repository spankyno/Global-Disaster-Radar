import React, { useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipBack } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

interface TimelineBarProps {
  yearBounds: [number, number];
  /** Current animated / selected end year (playhead) */
  playYear: number;
  isPlaying: boolean;
  onPlayYearChange: (year: number) => void;
  onPlayingChange: (playing: boolean) => void;
  /** ms per year step */
  intervalMs?: number;
}

export const TimelineBar: React.FC<TimelineBarProps> = ({
  yearBounds,
  playYear,
  isPlaying,
  onPlayYearChange,
  onPlayingChange,
  intervalMs = 400
}) => {
  const { t } = useI18n();
  const [minY, maxY] = yearBounds;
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
      onPlayYearChange(
        // functional-style via parent; we advance from current playYear prop
        Math.min(maxY, playYear + 1)
      );
    }, intervalMs);

    return clearTimer;
  }, [isPlaying, playYear, maxY, intervalMs, onPlayYearChange, clearTimer]);

  // Auto-pause at end
  useEffect(() => {
    if (isPlaying && playYear >= maxY) {
      onPlayingChange(false);
    }
  }, [playYear, maxY, isPlaying, onPlayingChange]);

  const handleReset = () => {
    onPlayingChange(false);
    onPlayYearChange(minY);
  };

  const progress = maxY > minY ? ((playYear - minY) / (maxY - minY)) * 100 : 0;

  return (
    <div
      className="absolute bottom-24 left-1/2 -translate-x-1/2 z-30 w-[min(92vw,36rem)] pointer-events-auto"
      role="region"
      aria-label={t('timeline')}
    >
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-xl px-4 py-3 text-slate-900 dark:text-slate-100">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            aria-label={t('resetFilters')}
            title={String(minY)}
          >
            <SkipBack className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (playYear >= maxY) onPlayYearChange(minY);
              onPlayingChange(!isPlaying);
            }}
            className="p-2 rounded-xl bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/20 transition-colors"
            aria-label={isPlaying ? t('pause') : t('play')}
            aria-pressed={isPlaying}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 mb-1">
              <span>{minY}</span>
              <span className="font-bold text-red-500 dark:text-red-400 text-xs">{playYear}</span>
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
              className="w-full h-2 rounded-full appearance-none cursor-pointer bg-slate-200 dark:bg-slate-700 accent-red-600"
              style={{
                background: `linear-gradient(to right, #dc2626 0%, #dc2626 ${progress}%, rgb(51 65 85 / 0.4) ${progress}%, rgb(51 65 85 / 0.4) 100%)`
              }}
              aria-valuemin={minY}
              aria-valuemax={maxY}
              aria-valuenow={playYear}
              aria-valuetext={String(playYear)}
            />
          </div>
        </div>
        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 text-center">
          {t('timeline')}: {minY} → {playYear}
        </p>
      </div>
    </div>
  );
};
