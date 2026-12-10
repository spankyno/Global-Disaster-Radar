import React, { useCallback, useState } from 'react';
import { useDisasters } from './hooks/useDisasters';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { GlobeView } from './components/GlobeView';
import { MapView, MapLegend } from './components/MapView';
import { DisasterCard } from './components/DisasterCard';
import { AnalyticsModal } from './components/AnalyticsModal';
import { AboutModal } from './components/AboutModal';
import { PrivacyModal } from './components/PrivacyModal';
import { Footer } from './components/Footer';
import { ShieldAlert, Loader2 } from 'lucide-react';
import { DisasterItem, RepresentationMode } from './types/disaster';

export default function App() {
  const {
    disasters,
    filteredDisasters,
    loading,
    error,
    filters,
    stats,
    yearBounds,
    updateFilters,
    toggleCategory,
    setAllCategories,
    toggleTheme,
    resetFilters
  } = useDisasters();

  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  const selectedDisaster = disasters.find(d => d.id === filters.selectedId) || null;

  const handleSelectDisaster = useCallback((disaster: DisasterItem) => {
    updateFilters({ selectedId: disaster.id });
  }, [updateFilters]);

  const handleHoverDisaster = useCallback((id: string | null) => {
    updateFilters({ hoveredId: id });
  }, [updateFilters]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 gap-4">
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-500 dark:text-red-400 animate-pulse">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
          <Loader2 className="w-4 h-4 animate-spin text-red-500" />
          <span>Cargando conjunto de datos de catástrofes...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 gap-4 p-6">
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-500 dark:text-red-400">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-bold">Error al cargar las catástrofes</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md text-center">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-300">
      {/* Cabecera */}
      <Header
        viewMode={filters.viewMode}
        onViewModeChange={(mode) => updateFilters({ viewMode: mode })}
        theme={filters.theme}
        onToggleTheme={toggleTheme}
        representation={filters.representation}
        onRepresentationChange={(rep: RepresentationMode) => updateFilters({ representation: rep })}
        onOpenAnalytics={() => setIsAnalyticsOpen(true)}
        totalVisible={filteredDisasters.length}
        totalEvents={disasters.length}
      />

      {/* Área de Visualización */}
      <div className="relative flex-1 w-full h-[calc(100vh-7rem)] overflow-hidden">
        {filters.viewMode === 'globe' ? (
          <GlobeView
            disasters={filteredDisasters}
            selectedId={filters.selectedId}
            onSelectDisaster={handleSelectDisaster}
            hoveredId={filters.hoveredId}
            onHoverDisaster={handleHoverDisaster}
            theme={filters.theme}
            representation={filters.representation}
          />
        ) : (
          <MapView
            disasters={filteredDisasters}
            selectedId={filters.selectedId}
            onSelectDisaster={handleSelectDisaster}
            hoveredId={filters.hoveredId}
            onHoverDisaster={handleHoverDisaster}
            theme={filters.theme}
            representation={filters.representation}
          />
        )}

        {/* Barra lateral de filtros y estadísticas */}
        <Sidebar
          filters={filters}
          updateFilters={updateFilters}
          toggleCategory={toggleCategory}
          setAllCategories={setAllCategories}
          resetFilters={resetFilters}
          yearBounds={yearBounds}
          stats={stats}
          totalDatasetCount={disasters.length}
        />

        {/* Leyenda de categorías y escala (mapa y globo) */}
        <MapLegend theme={filters.theme} />

        {/* Tarjeta flotante de desastre seleccionado */}
        <DisasterCard
          disaster={selectedDisaster}
          onClose={() => updateFilters({ selectedId: null })}
        />

        {/* Estado vacío si no hay resultados */}
        {filteredDisasters.length === 0 && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 p-6 bg-white dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-700/80 rounded-2xl text-center shadow-2xl max-w-sm text-slate-900 dark:text-slate-100">
            <h3 className="text-sm font-bold mb-1">No se encontraron catástrofes</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Prueba a ajustar los filtros o la búsqueda para ver eventos.</p>
            <button
              onClick={resetFilters}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-medium transition-colors"
            >
              Restablecer Filtros
            </button>
          </div>
        )}
      </div>

      {/* Pie de página */}
      <Footer
        onOpenAbout={() => setIsAboutOpen(true)}
        onOpenPrivacy={() => setIsPrivacyOpen(true)}
      />

      {/* Modal de Estadísticas */}
      <AnalyticsModal
        isOpen={isAnalyticsOpen}
        onClose={() => setIsAnalyticsOpen(false)}
        filteredDisasters={filteredDisasters}
        allDisasters={disasters}
      />

      {/* Modal Acerca de */}
      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        onOpenPrivacy={() => {
          setIsAboutOpen(false);
          setIsPrivacyOpen(true);
        }}
      />

      {/* Modal de Política de Privacidad */}
      <PrivacyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />
    </div>
  );
}
