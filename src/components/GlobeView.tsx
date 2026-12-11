import React, { useEffect, useRef } from 'react';
import Globe from 'globe.gl';
import {
  DisasterItem,
  CATEGORY_COLORS,
  ThemeMode,
  RepresentationMode,
  CameraState
} from '../types/disaster';

interface GlobeViewProps {
  disasters: DisasterItem[];
  selectedId: string | null;
  onSelectDisaster: (disaster: DisasterItem) => void;
  hoveredId: string | null;
  onHoverDisaster: (id: string | null) => void;
  theme: ThemeMode;
  representation: RepresentationMode;
  camera: CameraState;
  onCameraChange: (cam: Partial<CameraState>) => void;
}

type HexBin = {
  points: DisasterItem[];
  sumWeight: number;
  center: { lat: number; lng: number };
};

function weightColor(sumWeight: number): string {
  // log scale: few deaths → amber, many → deep red
  const t = Math.min(1, Math.log10(sumWeight + 1) / 5);
  if (t < 0.33) return '#F59E0B';
  if (t < 0.66) return '#F97316';
  return '#EF4444';
}

export const GlobeView: React.FC<GlobeViewProps> = ({
  disasters,
  selectedId,
  onSelectDisaster,
  hoveredId,
  onHoverDisaster,
  theme,
  representation,
  camera,
  onCameraChange
}) => {
  const globeContainerRef = useRef<HTMLDivElement>(null);
  const globeInstanceRef = useRef<any>(null);
  const selectedIdRef = useRef(selectedId);
  const hoveredIdRef = useRef(hoveredId);
  const representationRef = useRef(representation);
  const onSelectRef = useRef(onSelectDisaster);
  const onHoverRef = useRef(onHoverDisaster);
  const onCameraRef = useRef(onCameraChange);
  const disastersRef = useRef(disasters);
  const refreshRafRef = useRef<number | null>(null);
  const cameraInitRef = useRef(false);
  const suppressCameraEmit = useRef(false);

  selectedIdRef.current = selectedId;
  hoveredIdRef.current = hoveredId;
  representationRef.current = representation;
  onSelectRef.current = onSelectDisaster;
  onHoverRef.current = onHoverDisaster;
  onCameraRef.current = onCameraChange;
  disastersRef.current = disasters;

  const schedulePointsRefresh = () => {
    if (refreshRafRef.current != null) return;
    refreshRafRef.current = requestAnimationFrame(() => {
      refreshRafRef.current = null;
      const globe = globeInstanceRef.current;
      if (!globe) return;
      if (representationRef.current === 'bars') {
        // hex mode: no per-point refresh needed for hover selection of points
        return;
      }
      globe.pointsData(disastersRef.current);
    });
  };

  const applyRepresentation = (globe: any, rep: RepresentationMode, data: DisasterItem[]) => {
    if (rep === 'bars') {
      // Hexabin columns
      globe
        .pointsData([])
        .hexBinPointsData(data)
        .hexBinPointLat((d: DisasterItem) => d.lat)
        .hexBinPointLng((d: DisasterItem) => d.lon)
        .hexBinPointWeight((d: DisasterItem) => Math.max(1, d.deaths || 1))
        .hexBinResolution(3)
        .hexMargin(0.15)
        .hexAltitude((d: HexBin) =>
          Math.min(0.45, 0.02 + Math.log10(d.sumWeight + 1) * 0.06)
        )
        .hexTopColor((d: HexBin) => weightColor(d.sumWeight))
        .hexSideColor((d: HexBin) => weightColor(d.sumWeight))
        .hexLabel((d: HexBin) => {
          const n = d.points?.length ?? 0;
          const deaths = Math.round(d.sumWeight);
          return `
            <div style="background:rgba(15,23,42,0.95);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.15);padding:10px 14px;border-radius:12px;color:#fff;font-family:sans-serif;max-width:220px;">
              <div style="font-size:10px;text-transform:uppercase;color:#F59E0B;font-weight:bold;margin-bottom:2px;">Hexabin · ${n} eventos</div>
              <div style="font-size:12px;color:#94A3B8;">Σ fallecidos ≈ ${deaths.toLocaleString()}</div>
              <div style="font-size:11px;color:#64748B;margin-top:2px;">${d.center.lat.toFixed(1)}°, ${d.center.lng.toFixed(1)}°</div>
            </div>`;
        })
        .onHexClick((d: HexBin) => {
          // Select the deadliest event in the bin
          if (!d.points?.length) return;
          const best = [...d.points].sort(
            (a, b) => (b.deaths || 0) - (a.deaths || 0)
          )[0];
          onSelectRef.current(best);
        })
        .onHexHover((d: HexBin | null) => {
          if (!d?.points?.length) {
            onHoverRef.current(null);
            return;
          }
          const best = [...d.points].sort(
            (a, b) => (b.deaths || 0) - (a.deaths || 0)
          )[0];
          onHoverRef.current(best.id);
        });
    } else {
      globe
        .hexBinPointsData([])
        .pointsData(data)
        .pointLat((d: DisasterItem) => d.lat)
        .pointLng((d: DisasterItem) => d.lon)
        .pointColor((d: DisasterItem) => {
          if (d.id === selectedIdRef.current) return '#FFFFFF';
          if (d.id === hoveredIdRef.current) return '#FACC15';
          return CATEGORY_COLORS[d.category]?.hex || '#EF4444';
        })
        .pointAltitude((d: DisasterItem) => {
          if (d.id === selectedIdRef.current) return 0.3;
          if (d.id === hoveredIdRef.current) return 0.2;
          const deaths = d.deaths || 0;
          return Math.min(0.15, 0.02 + Math.log10(deaths + 1) * 0.04);
        })
        .pointRadius((d: DisasterItem) => {
          if (d.id === selectedIdRef.current) return 1.0;
          if (d.id === hoveredIdRef.current) return 0.8;
          const deaths = d.deaths || 0;
          return Math.max(0.3, Math.min(0.7, 0.3 + deaths / 400));
        })
        .pointLabel((d: DisasterItem) => `
          <div style="background:rgba(15,23,42,0.95);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.15);padding:12px 16px;border-radius:12px;color:#fff;font-family:sans-serif;max-width:260px;box-shadow:0 15px 30px rgba(0,0,0,0.6);">
            <div style="font-size:10px;text-transform:uppercase;color:#EF4444;font-weight:bold;margin-bottom:2px;">${d.category}</div>
            <div style="font-size:13px;font-weight:bold;margin-bottom:4px;line-height:1.3;">${d.title}</div>
            <div style="font-size:11px;color:#94A3B8;">${d.date}${d.deaths !== null ? ` · ${d.deaths.toLocaleString()} fallecidos` : ''}</div>
          </div>`)
        .onPointClick((d: DisasterItem) => onSelectRef.current(d))
        .onPointHover((d: DisasterItem | null) =>
          onHoverRef.current(d ? d.id : null)
        );
    }
  };

  useEffect(() => {
    if (!globeContainerRef.current) return;

    const width = globeContainerRef.current.clientWidth;
    const height = globeContainerRef.current.clientHeight;

    const GlobeFn = (Globe as any)();
    const globe = GlobeFn(globeContainerRef.current)
      .width(width)
      .height(height);

    globeInstanceRef.current = globe;

    // Initial camera from shared state
    suppressCameraEmit.current = true;
    globe.pointOfView(
      { lat: camera.lat, lng: camera.lng, altitude: camera.altitude },
      0
    );
    setTimeout(() => {
      suppressCameraEmit.current = false;
      cameraInitRef.current = true;
    }, 100);

    // Emit camera changes (debounced via rAF)
    let camRaf: number | null = null;
    globe.onZoom(() => {
      if (suppressCameraEmit.current) return;
      if (camRaf != null) return;
      camRaf = requestAnimationFrame(() => {
        camRaf = null;
        const pov = globe.pointOfView();
        if (pov) {
          onCameraRef.current({
            lat: pov.lat,
            lng: pov.lng,
            altitude: pov.altitude
          });
        }
      });
    });

    const controls = globe.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.4;
    controls.enableZoom = true;

    applyRepresentation(globe, representationRef.current, disastersRef.current);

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
      }
      if (globeContainerRef.current) {
        globeContainerRef.current.innerHTML = '';
      }
      globeInstanceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Theme textures
  useEffect(() => {
    const globe = globeInstanceRef.current;
    if (!globe) return;
    if (theme === 'dark') {
      globe
        .globeImageUrl('//unpkg.com/three-globe@2.31.1/example/img/earth-night.jpg')
        .bumpImageUrl('//unpkg.com/three-globe@2.31.1/example/img/earth-topology.png')
        .backgroundImageUrl('//unpkg.com/three-globe@2.31.1/example/img/night-sky.png');
    } else {
      globe
        .globeImageUrl('//unpkg.com/three-globe@2.31.1/example/img/earth-blue-marble.jpg')
        .bumpImageUrl('//unpkg.com/three-globe@2.31.1/example/img/earth-topology.png')
        .backgroundImageUrl('');
    }
  }, [theme]);

  // Data / representation
  useEffect(() => {
    const globe = globeInstanceRef.current;
    if (!globe) return;
    applyRepresentation(globe, representation, disasters);
  }, [disasters, representation]);

  // Selection / hover refresh (points mode)
  useEffect(() => {
    schedulePointsRefresh();
  }, [selectedId, hoveredId]);

  // Focus on selection
  useEffect(() => {
    const globe = globeInstanceRef.current;
    if (!globe || !selectedId) return;
    const target = disasters.find((d) => d.id === selectedId);
    if (!target) return;
    globe.controls().autoRotate = false;
    suppressCameraEmit.current = true;
    globe.pointOfView({ lat: target.lat, lng: target.lon, altitude: 1.5 }, 1500);
    setTimeout(() => {
      suppressCameraEmit.current = false;
      onCameraRef.current({
        lat: target.lat,
        lng: target.lon,
        altitude: 1.5
      });
    }, 1600);
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  // External camera (e.g. after switching from map) — only when view mounts with existing camera
  // Handled at init; further external updates while on globe come from selection focus.

  return (
    <div
      ref={globeContainerRef}
      className={`absolute inset-0 w-full h-full overflow-hidden cursor-grab active:cursor-grabbing ${
        theme === 'dark' ? 'bg-slate-950' : 'bg-slate-100'
      }`}
    />
  );
};
