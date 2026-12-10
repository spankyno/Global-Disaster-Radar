import React, { useEffect, useRef } from 'react';
import Globe from 'globe.gl';
import { DisasterItem, CATEGORY_COLORS, ThemeMode, RepresentationMode } from '../types/disaster';

interface GlobeViewProps {
  disasters: DisasterItem[];
  selectedId: string | null;
  onSelectDisaster: (disaster: DisasterItem) => void;
  hoveredId: string | null;
  onHoverDisaster: (id: string | null) => void;
  theme: ThemeMode;
  representation: RepresentationMode;
}

export const GlobeView: React.FC<GlobeViewProps> = ({
  disasters,
  selectedId,
  onSelectDisaster,
  hoveredId,
  onHoverDisaster,
  theme,
  representation
}) => {
  const globeContainerRef = useRef<HTMLDivElement>(null);
  const globeInstanceRef = useRef<any>(null);
  // Refs so point accessors always read the latest selection without full data rebinds
  const selectedIdRef = useRef(selectedId);
  const hoveredIdRef = useRef(hoveredId);
  const representationRef = useRef(representation);
  const onSelectRef = useRef(onSelectDisaster);
  const onHoverRef = useRef(onHoverDisaster);
  const disastersRef = useRef(disasters);
  const refreshRafRef = useRef<number | null>(null);

  selectedIdRef.current = selectedId;
  hoveredIdRef.current = hoveredId;
  representationRef.current = representation;
  onSelectRef.current = onSelectDisaster;
  onHoverRef.current = onHoverDisaster;
  disastersRef.current = disasters;

  /** Lightweight visual refresh: re-bind same data so accessors re-run (throttled to 1 frame). */
  const schedulePointsRefresh = () => {
    if (refreshRafRef.current != null) return;
    refreshRafRef.current = requestAnimationFrame(() => {
      refreshRafRef.current = null;
      const globe = globeInstanceRef.current;
      if (globe) {
        globe.pointsData(disastersRef.current);
      }
    });
  };

  useEffect(() => {
    if (!globeContainerRef.current) return;

    const width = globeContainerRef.current.clientWidth;
    const height = globeContainerRef.current.clientHeight;

    const GlobeFn = (Globe as any)();
    globeInstanceRef.current = GlobeFn(globeContainerRef.current)
      .width(width)
      .height(height)
      .pointLat((d: unknown) => (d as DisasterItem).lat)
      .pointLng((d: unknown) => (d as DisasterItem).lon)
      .pointColor((d: unknown) => {
        const item = d as DisasterItem;
        if (item.id === selectedIdRef.current) return '#FFFFFF';
        if (item.id === hoveredIdRef.current) return '#FACC15';
        const cat = item.category;
        return CATEGORY_COLORS[cat]?.hex || '#EF4444';
      })
      .pointAltitude((d: unknown) => {
        const item = d as DisasterItem;
        const rep = representationRef.current;
        if (item.id === selectedIdRef.current) return 0.3;
        if (item.id === hoveredIdRef.current) return 0.2;
        const deaths = item.deaths || 0;
        const baseAlt = rep === 'bars' ? 0.05 : 0.02;
        const multiplier = rep === 'bars' ? 0.15 : 0.04;
        return Math.min(baseAlt + Math.log10(deaths + 1) * multiplier, rep === 'bars' ? 0.4 : 0.15);
      })
      .pointRadius((d: unknown) => {
        const item = d as DisasterItem;
        const rep = representationRef.current;
        if (item.id === selectedIdRef.current) return 1.0;
        if (item.id === hoveredIdRef.current) return 0.8;
        const deaths = item.deaths || 0;
        const baseRad = rep === 'bars' ? 0.5 : 0.3;
        return Math.max(baseRad, Math.min(baseRad + deaths / 400, rep === 'bars' ? 1.2 : 0.7));
      })
      .pointLabel((d: unknown) => {
        const item = d as DisasterItem;
        const rep = representationRef.current;
        return `
          <div style="background: rgba(15, 23, 42, 0.95); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.15); padding: 12px 16px; border-radius: 12px; color: white; font-family: sans-serif; max-width: 260px; box-shadow: 0 15px 30px rgba(0,0,0,0.6);">
            <div style="font-size: 10px; text-transform: uppercase; color: #EF4444; font-weight: bold; margin-bottom: 2px;">${item.category} (${rep === 'bars' ? 'Barras 3D' : 'Puntos'})</div>
            <div style="font-size: 13px; font-weight: bold; margin-bottom: 4px; line-height: 1.3;">${item.title}</div>
            <div style="font-size: 11px; color: #94A3B8;">${item.date} ${item.deaths !== null ? `· ${item.deaths.toLocaleString()} fallecidos` : ''}</div>
          </div>
        `;
      })
      .onPointClick((d: unknown) => {
        onSelectRef.current(d as DisasterItem);
      })
      .onPointHover((d: unknown) => {
        onHoverRef.current(d ? (d as DisasterItem).id : null);
      });

    const controls = globeInstanceRef.current.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.4;
    controls.enableZoom = true;

    const handleResize = () => {
      if (globeContainerRef.current && globeInstanceRef.current) {
        globeInstanceRef.current
          .width(globeContainerRef.current.clientWidth)
          .height(globeContainerRef.current.clientHeight);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (refreshRafRef.current != null) {
        cancelAnimationFrame(refreshRafRef.current);
        refreshRafRef.current = null;
      }
      if (globeContainerRef.current) {
        globeContainerRef.current.innerHTML = '';
      }
      globeInstanceRef.current = null;
    };
  }, []);

  // Update globe textures / background by theme
  useEffect(() => {
    if (!globeInstanceRef.current) return;
    if (theme === 'dark') {
      globeInstanceRef.current
        .globeImageUrl('//unpkg.com/three-globe@2.31.1/example/img/earth-night.jpg')
        .bumpImageUrl('//unpkg.com/three-globe@2.31.1/example/img/earth-topology.png')
        .backgroundImageUrl('//unpkg.com/three-globe@2.31.1/example/img/night-sky.png');
    } else {
      globeInstanceRef.current
        .globeImageUrl('//unpkg.com/three-globe@2.31.1/example/img/earth-blue-marble.jpg')
        .bumpImageUrl('//unpkg.com/three-globe@2.31.1/example/img/earth-topology.png')
        .backgroundImageUrl('');
    }
  }, [theme]);

  // Full data bind only when filtered set or representation changes
  useEffect(() => {
    if (globeInstanceRef.current) {
      globeInstanceRef.current.pointsData(disasters);
    }
  }, [disasters, representation]);

  // Selection / hover: throttle visual refresh (accessors read refs)
  useEffect(() => {
    schedulePointsRefresh();
  }, [selectedId, hoveredId]);

  // Camera focus on selection
  useEffect(() => {
    if (globeInstanceRef.current && selectedId) {
      const target = disasters.find((d) => d.id === selectedId);
      if (target) {
        globeInstanceRef.current.controls().autoRotate = false;
        globeInstanceRef.current.pointOfView(
          {
            lat: target.lat,
            lng: target.lon,
            altitude: 1.5
          },
          1500
        );
      }
    }
  }, [selectedId, disasters]);

  return (
    <div
      ref={globeContainerRef}
      className={`absolute inset-0 w-full h-full overflow-hidden cursor-grab active:cursor-grabbing ${
        theme === 'dark' ? 'bg-slate-950' : 'bg-slate-100'
      }`}
    />
  );
};
