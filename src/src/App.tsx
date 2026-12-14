import React, { useCallback, useEffect, useState, Suspense, lazy } from 'react';
import { useDisasters } from './hooks/useDisasters';
import { useLiveEvents } from './hooks/useLiveEvents';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { LayerControl } from './components/LayerControl';
import { MapLegend } from './components/MapLegend';
import { DisasterCard } from './components/DisasterCard';
import { Footer } from './components/Footer';
import { ViewFallback } from './components/ViewFallback';
import { TimelineBar } from './components/TimelineBar';
import { ShieldAlert, Loader2 } from 'lucide-react';
import { useI18n } from './i18n/I18nContext';
import {
  DisasterItem,
  RepresentationMode,
  ViewMode,
  CameraState,
  MapLayerVisibility,
  DEFAULT_CAMERA,
  altitudeToZoom,
  zoomToAltitude
} from './types/disaster';

const GlobeView = lazy(() =>
  import('./components/GlobeView').then((m) => ({ default: m.GlobeView }))
);
const MapView = lazy(() =>
  import('./components/MapView').then((m) => ({ default: m.MapView }))
);
const AnalyticsModal = lazy(() =>
  import('./components/AnalyticsModal').then((m) => ({ default: m.AnalyticsModal }))
);
const AboutModal = lazy(() =>
  import('./components/AboutModal').then((m) => ({ default: m.AboutModal }))
);
const PrivacyModal = lazy(() =>
  import('./components/PrivacyModal').then((m) => ({ default: m.PrivacyModal }))
);

export default function App() {
  const { t, locale, setLocale } = useI18n();
  const {
    disasters,
    filteredDisasters,
    loading,
    error,
    filters,
    stats,
    yearBounds,
    playYear,
    isPlaying,
    setIsPlaying,
    timelineMode,
    setTimelineMode,
    mapLayers,
    setMapLayers,
    setPlayYear,
    updateFilters,
    toggleCategory,
    setAllCategories,
    toggleTheme,
    resetFilters
  } = useDisasters(locale, setLocale);

  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [camera, setCamera] = useState<CameraState>(DEFAULT_CAMERA);

  const live = useLiveEvents(mapLayers.live);
  // La capa en vivo respeta categorías y búsqueda, pero no el rango histórico de años
  const visibleLive = mapLayers.live
    ? live.events.filter(
        (d) =>
          filters.categories[d.category] &&
          (filters.searchQuery.trim() === '' ||
            d.title.toLowerCase().includes(filters.searchQuery.toLowerCase()))
      )
    : [];
  const visibleDisasters = [...filteredDisasters, ...visibleLive];

  const selectedDisaster =
    visibleDisasters.find((d) => d.id === filters.selectedId) ||
    disasters.find((d) => d.id === filters.selectedId) ||
    null;

  // Título dinámico: enlaces compartidos e historial más descriptivos
  useEffect(() => {
    document.title = selectedDisaster
      ? `${selectedDisaster.title} (${selectedDisaster.year}) · Radar Global de Catástrofes`
      : 'Radar Global de Catástrofes · Mapa 3D de desastres 1960-2026';
  }, [selectedDisaster]);

  const handleSelectDisaster = useCallback(
    (disaster: DisasterItem) => {
      updateFilters({ selectedId: disaster.id });
    },
    [updateFilters]
  );

  const handleHoverDisaster = useCallback(
    (id: string | null) => {
      updateFilters({ hoveredId: id });
    },
    [updateFilters]
  );

  const handleCameraChange = useCallback((partial: Partial<CameraState>) => {
    setCamera((prev) => {
      const next = { ...prev, ...partial };
      if (partial.altitude != null && partial.zoom == null) {
        next.zoom = altitudeToZoom(partial.altitude);
      }
      if (partial.zoom != null && partial.altitude == null) {
        next.altitude = zoomToAltitude(partial.zoom);
      }
      return next;
    });
  }, []);

  const handleViewModeChange = useCallback(
    (mode: ViewMode) => {
      updateFilters({ viewMode: mode });
    },
    [updateFilters]
  );

  const handleMapLayersChange = useCallback((partial: Partial<MapLayerVisibility>) => {
    setMapLayers((prev) => ({ ...prev, ...partial }));
  }, []);

  if (loading) {
    return (
      <div
        className="flex flex-col items-center justify-center h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 gap-4"
        role="status"
        aria-live="polite"
      >
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-500 dark:text-red-400 animate-pulse">
          <ShieldAlert className="w-8 h-8" aria-hidden />
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
          <Loader2 className="w-4 h-4 animate-spin text-red-500" aria-hidden />
          <span>{t('loadingData')}</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="flex flex-col items-center justify-center h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 gap-4 p-6"
        role="alert"
      >
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-500 dark:text-red-400">
          <ShieldAlert className="w-8 h-8" aria-hidden />
        </div>
        <h2 className="text-lg font-bold">{t('errorTitle')}</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md text-center">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      <a
        href="#main-view"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus:bg-red-600 focus:text-white focus:rounded-lg"
      >
        {t('skipToContent')}
      </a>

      <Header
        viewMode={filters.viewMode}
        onViewModeChange={handleViewModeChange}
        theme={filters.theme}
        onToggleTheme={toggleTheme}
        representation={filters.representation}
        onRepresentationChange={(rep: RepresentationMode) =>
          updateFilters({ representation: rep })
        }
        onOpenAnalytics={() => setIsAnalyticsOpen(true)}
        totalVisible={visibleDisasters.length}
        totalEvents={disasters.length}
        filters={filters}
      />

      <div
        id="main-view"
        className="relative flex-1 w-full h-[calc(100vh-7rem)] overflow-hidden"
        role="main"
      >
        <Suspense
          fallback={
            <ViewFallback kind={filters.viewMode === 'globe' ? 'globe' : 'map'} />
          }
        >
          {filters.viewMode === 'globe' ? (
            <GlobeView
              disasters={visibleDisasters}
              selectedId={filters.selectedId}
              onSelectDisaster={handleSelectDisaster}
              hoveredId={filters.hoveredId}
              onHoverDisaster={handleHoverDisaster}
              theme={filters.theme}
              representation={filters.representation}
              camera={camera}
              onCameraChange={handleCameraChange}
            />
          ) : (
            <MapView
              disasters={visibleDisasters}
              selectedId={filters.selectedId}
              onSelectDisaster={handleSelectDisaster}
              hoveredId={filters.hoveredId}
              onHoverDisaster={handleHoverDisaster}
              theme={filters.theme}
              representation={filters.representation}
              camera={camera}
              onCameraChange={handleCameraChange}
              layers={mapLayers}
            />
          )}
        </Suspense>

        <Sidebar
          filters={filters}
          updateFilters={updateFilters}
          toggleCategory={toggleCategory}
          setAllCategories={setAllCategories}
          resetFilters={resetFilters}
          yearBounds={yearBounds}
          stats={stats}
          totalDatasetCount={disasters.length}
          filteredDisasters={filteredDisasters}
        />

        <LayerControl
          layers={mapLayers}
          onChange={handleMapLayersChange}
          theme={filters.theme}
          showMapLayers={filters.viewMode === 'map'}
          liveStatus={{
            loading: live.loading,
            count: visibleLive.length,
            errors: live.errors,
            fetchedAt: live.fetchedAt,
            onRefresh: live.refresh
          }}
        />

        {/* Leyenda encima del reproductor de tiempo, misma columna y ancho */}
        <div className="absolute z-30 bottom-3 right-3 md:bottom-4 md:right-4 w-[min(calc(100vw-1.5rem),24rem)] flex flex-col gap-2 pointer-events-none">
          <MapLegend theme={filters.theme} liveActive={mapLayers.live} />
          <TimelineBar
            yearBounds={yearBounds}
            playYear={playYear}
            isPlaying={isPlaying}
            onPlayYearChange={setPlayYear}
            onPlayingChange={setIsPlaying}
            mode={timelineMode}
            onModeChange={setTimelineMode}
            visibleCount={filteredDisasters.length}
            visibleDeaths={stats.totalDeaths}
          />
        </div>

        <DisasterCard
          disaster={selectedDisaster}
          onClose={() => updateFilters({ selectedId: null })}
        />

        {visibleDisasters.length === 0 && (
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 p-6 bg-white dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-700/80 rounded-2xl text-center shadow-2xl max-w-sm text-slate-900 dark:text-slate-100"
            role="status"
          >
            <h3 className="text-sm font-bold mb-1">{t('noResults')}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">{t('noResultsHint')}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-medium transition-colors"
            >
              {t('resetFilters')}
            </button>
          </div>
        )}
      </div>

      <Footer
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenPrivacy={() => setIsPrivacyOpen(true)}
      />

      <Suspense fallback={null}>
        {isAnalyticsOpen && (
          <AnalyticsModal
            isOpen={isAnalyticsOpen}
            onClose={() => setIsAnalyticsOpen(false)}
            filteredDisasters={filteredDisasters}
            allDisasters={disasters}
          />
        )}
        {isAboutOpen && (
          <AboutModal
            isOpen={isAboutOpen}
            onClose={() => setIsAboutOpen(false)}
            onOpenPrivacy={() => {
              setIsAboutOpen(false);
              setIsPrivacyOpen(true);
            }}
          />
        )}
        {isPrivacyOpen && (
          <PrivacyModal isOpen={isPrivacyOpen} onClose={() => setIsPrivacyOpen(false)} />
        )}
      </Suspense>
    </div>
  );
}
