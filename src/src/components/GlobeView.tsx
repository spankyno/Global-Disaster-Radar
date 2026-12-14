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
  points?: DisasterItem[];
  sumWeight?: number;
  center?: { lat: number; lng: number };
};

function weightColor(sumWeight: number): string {
  const t = Math.min(1, Math.log10((sumWeight || 0) + 1) / 5);
  if (t < 0.33) return '#F59E0B';
  if (t < 0.66) return '#F97316';
  return '#EF4444';
}

function isValidPoint(d: unknown): d is DisasterItem {
  if (!d || typeof d !== 'object') return false;
  const p = d as DisasterItem;
  return (
    typeof p.lat === 'number' &&
    typeof p.lon === 'number' &&
    !Number.isNaN(p.lat) &&
    !Number.isNaN(p.lon)
  );
}

function sanitize(data: DisasterItem[]): DisasterItem[] {
  return data.filter(isValidPoint);
}

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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
  const dataDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suppressCameraEmit = useRef(false);
  const mountedRef = useRef(true);

  /** Pause auto-rotate; resume after 3s without interaction */
  const bumpIdleRotate = () => {
    const globe = globeInstanceRef.current;
    if (!globe) return;
    try {
      const controls = globe.controls();
      controls.autoRotate = false;
    } catch {
      /* ignore */
    }
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      if (!mountedRef.current || !globeInstanceRef.current) return;
      try {
        globeInstanceRef.current.controls().autoRotate = true;
        globeInstanceRef.current.controls().autoRotateSpeed = 0.35;
      } catch {
        /* ignore */
      }
    }, 3000);
  };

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
      if (!globe || !mountedRef.current) return;
      if (representationRef.current === 'bars') return;
      try {
        globe.pointsData(sanitize(disastersRef.current));
      } catch {
        /* ignore transient three-globe errors */
      }
    });
  };

  const applyRepresentation = (
    globe: any,
    rep: RepresentationMode,
    data: DisasterItem[]
  ) => {
    const safe = sanitize(data);
    try {
      if (rep === 'bars') {
        globe
          .pointsData([])
          .hexBinPointsData(safe)
          .hexBinPointLat((d: DisasterItem | undefined) => d?.lat ?? 0)
          .hexBinPointLng((d: DisasterItem | undefined) => d?.lon ?? 0)
          .hexBinPointWeight((d: DisasterItem | undefined) =>
            Math.max(1, d?.deaths || 1)
          )
          .hexBinResolution(3)
          .hexMargin(0.15)
          .hexAltitude((d: HexBin | undefined) =>
            Math.min(0.45, 0.02 + Math.log10((d?.sumWeight ?? 0) + 1) * 0.06)
          )
          .hexTopColor((d: HexBin | undefined) => weightColor(d?.sumWeight ?? 0))
          .hexSideColor((d: HexBin | undefined) => weightColor(d?.sumWeight ?? 0))
          .hexLabel((d: HexBin | undefined) => {
            if (!d) return '';
            const n = d.points?.length ?? 0;
            const deaths = Math.round(d.sumWeight ?? 0);
            const lat = d.center?.lat;
            const lng = d.center?.lng;
            const coords =
              lat != null && lng != null
                ? `${lat.toFixed(1)}°, ${lng.toFixed(1)}°`
                : '';
            return `
            <div style="background:rgba(15,23,42,0.95);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.15);padding:10px 14px;border-radius:12px;color:#fff;font-family:sans-serif;max-width:220px;">
              <div style="font-size:10px;text-transform:uppercase;color:#F59E0B;font-weight:bold;margin-bottom:2px;">Hexabin · ${n} eventos</div>
              <div style="font-size:12px;color:#94A3B8;">Σ fallecidos ≈ ${deaths.toLocaleString()}</div>
              ${coords ? `<div style="font-size:11px;color:#64748B;margin-top:2px;">${coords}</div>` : ''}
            </div>`;
          })
          .onHexClick((d: HexBin | undefined) => {
            if (!d?.points?.length) return;
            const best = [...d.points].sort(
              (a, b) => (b.deaths || 0) - (a.deaths || 0)
            )[0];
            if (best) onSelectRef.current(best);
          })
          .onHexHover((d: HexBin | null | undefined) => {
            if (!d?.points?.length) {
              onHoverRef.current(null);
              return;
            }
            const best = [...d.points].sort(
              (a, b) => (b.deaths || 0) - (a.deaths || 0)
            )[0];
            onHoverRef.current(best?.id ?? null);
          });
      } else {
        globe
          .hexBinPointsData([])
          .pointsData(safe)
          .pointLat((d: DisasterItem | undefined) => d?.lat ?? 0)
          .pointLng((d: DisasterItem | undefined) => d?.lon ?? 0)
          .pointColor((d: DisasterItem | undefined) => {
            if (!d) return '#EF4444';
            if (d.id === selectedIdRef.current) return '#FFFFFF';
            if (d.id === hoveredIdRef.current) return '#FACC15';
            if (d.isLive) return '#FFFFFF';
            return CATEGORY_COLORS[d.category]?.hex || '#EF4444';
          })
          .pointAltitude((d: DisasterItem | undefined) => {
            if (!d) return 0.01;
            if (d.id === selectedIdRef.current) return 0.3;
            if (d.id === hoveredIdRef.current) return 0.2;
            const deaths = d.deaths || 0;
            return Math.min(0.15, 0.02 + Math.log10(deaths + 1) * 0.04);
          })
          .pointRadius((d: DisasterItem | undefined) => {
            if (!d) return 0.2;
            if (d.id === selectedIdRef.current) return 1.0;
            if (d.id === hoveredIdRef.current) return 0.8;
            if (d.isLive) return 0.55;
            const deaths = d.deaths || 0;
            return Math.max(0.3, Math.min(0.7, 0.3 + deaths / 400));
          })
          .pointLabel((d: DisasterItem | undefined) => {
            if (!d) return '';
            return `
          <div style="background:rgba(15,23,42,0.95);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.15);padding:12px 16px;border-radius:12px;color:#fff;font-family:sans-serif;max-width:260px;box-shadow:0 15px 30px rgba(0,0,0,0.6);">
            <div style="font-size:10px;text-transform:uppercase;color:#EF4444;font-weight:bold;margin-bottom:2px;">${escapeHtml(d.category)}${d.isLive ? ` · EN VIVO (${escapeHtml(d.sourceName)})` : ''}</div>
            <div style="font-size:13px;font-weight:bold;margin-bottom:4px;line-height:1.3;">${escapeHtml(d.title)}</div>
            <div style="font-size:11px;color:#94A3B8;">${escapeHtml(d.date)}${d.deaths != null ? ` · ${d.deaths.toLocaleString('es-ES')} fallecidos` : ''}</div>
          </div>`;
          })
          .onPointClick((d: DisasterItem | undefined) => {
            if (d) onSelectRef.current(d);
          })
          .onPointHover((d: DisasterItem | null | undefined) =>
            onHoverRef.current(d?.id ?? null)
          );
      }
    } catch (err) {
      console.warn('[GlobeView] applyRepresentation', err);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    if (!globeContainerRef.current) return;

    const width = globeContainerRef.current.clientWidth;
    const height = globeContainerRef.current.clientHeight;

    const GlobeFn = (Globe as any)();
    const globe = GlobeFn(globeContainerRef.current).width(width).height(height);
    globeInstanceRef.current = globe;

    // Instant shell: atmosphere only (no multi-MB decode on first paint)
    globe
      .showAtmosphere(true)
      .atmosphereColor('#4a90d9')
      .atmosphereAltitude(0.15)
      .backgroundColor('#020617');

    // Progressive textures: color Earth → bump → sky (when idle)
    const loadTex = (url: string) =>
      new Promise<string>((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(url);
        img.onerror = () => reject(new Error(url));
        img.src = url;
      });

    const applyTextures = async () => {
      try {
        await loadTex('/globe/earth-blue-marble.jpg');
        if (!mountedRef.current || !globeInstanceRef.current) return;
        globeInstanceRef.current.globeImageUrl('/globe/earth-blue-marble.jpg');

        // Bump + sky after first meaningful paint
        const idle =
          typeof requestIdleCallback === 'function'
            ? (cb: () => void) => requestIdleCallback(cb, { timeout: 2000 })
            : (cb: () => void) => setTimeout(cb, 400);

        idle(async () => {
          try {
            await loadTex('/globe/earth-topology.jpg');
            if (mountedRef.current && globeInstanceRef.current) {
              globeInstanceRef.current.bumpImageUrl('/globe/earth-topology.jpg');
            }
          } catch {
            /* optional */
          }
          try {
            await loadTex('/globe/night-sky.jpg');
            if (mountedRef.current && globeInstanceRef.current) {
              // Respect current theme for background
              const isDark = document.documentElement.classList.contains('dark');
              globeInstanceRef.current.backgroundImageUrl(
                isDark ? '/globe/night-sky.jpg' : ''
              );
            }
          } catch {
            /* optional */
          }
        });
      } catch (err) {
        console.warn('[GlobeView] texture load failed', err);
      }
    };
    void applyTextures();

    suppressCameraEmit.current = true;
    globe.pointOfView(
      { lat: camera.lat, lng: camera.lng, altitude: camera.altitude },
      0
    );
    const camTimer = setTimeout(() => {
      suppressCameraEmit.current = false;
    }, 150);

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
    controls.autoRotateSpeed = 0.35;
    controls.enableZoom = true;

    // Pause rotation while the user interacts; resume after 3s idle
    const onUserInteract = () => bumpIdleRotate();
    const el = globeContainerRef.current;
    el.addEventListener('pointerdown', onUserInteract);
    el.addEventListener('wheel', onUserInteract, { passive: true });
    el.addEventListener('touchstart', onUserInteract, { passive: true });
    // OrbitControls fires 'start' when drag/zoom begins
    controls.addEventListener?.('start', onUserInteract);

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
      mountedRef.current = false;
      clearTimeout(camTimer);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      el.removeEventListener('pointerdown', onUserInteract);
      el.removeEventListener('wheel', onUserInteract);
      el.removeEventListener('touchstart', onUserInteract);
      controls.removeEventListener?.('start', onUserInteract);
      window.removeEventListener('resize', handleResize);
      if (refreshRafRef.current != null) cancelAnimationFrame(refreshRafRef.current);
      if (dataDebounceRef.current) clearTimeout(dataDebounceRef.current);
      if (globeContainerRef.current) globeContainerRef.current.innerHTML = '';
      globeInstanceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Color Earth kept; theme only tweaks sky / atmosphere (paths must match optimized assets)
  useEffect(() => {
    const globe = globeInstanceRef.current;
    if (!globe) return;
    globe.showAtmosphere(true);
    if (theme === 'dark') {
      globe
        .backgroundImageUrl('/globe/night-sky.jpg')
        .backgroundColor('#020617')
        .atmosphereColor('#4a90d9')
        .atmosphereAltitude(0.15);
    } else {
      globe
        .backgroundImageUrl('')
        .backgroundColor('#dbeafe')
        .atmosphereColor('#7dd3fc')
        .atmosphereAltitude(0.12);
    }
  }, [theme]);

  // Debounce data updates (timeline fires often — avoids freezes)
  useEffect(() => {
    const globe = globeInstanceRef.current;
    if (!globe) return;
    if (dataDebounceRef.current) clearTimeout(dataDebounceRef.current);
    dataDebounceRef.current = setTimeout(() => {
      if (!mountedRef.current || !globeInstanceRef.current) return;
      applyRepresentation(globeInstanceRef.current, representation, disasters);
    }, 80);
    return () => {
      if (dataDebounceRef.current) clearTimeout(dataDebounceRef.current);
    };
  }, [disasters, representation]);

  useEffect(() => {
    schedulePointsRefresh();
  }, [selectedId, hoveredId]);

  useEffect(() => {
    const globe = globeInstanceRef.current;
    if (!globe || !selectedId) return;
    const target = disasters.find((d) => d.id === selectedId);
    if (!target || !isValidPoint(target)) return;
    try {
      bumpIdleRotate(); // pause rotate; resume 3s after this interaction
      suppressCameraEmit.current = true;
      globe.pointOfView({ lat: target.lat, lng: target.lon, altitude: 1.5 }, 1200);
      setTimeout(() => {
        suppressCameraEmit.current = false;
        onCameraRef.current({
          lat: target.lat,
          lng: target.lon,
          altitude: 1.5
        });
      }, 1300);
    } catch {
      /* ignore */
    }
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div
      ref={globeContainerRef}
      className={`absolute inset-0 w-full h-full overflow-hidden cursor-grab active:cursor-grabbing ${
        theme === 'dark' ? 'bg-slate-950' : 'bg-slate-100'
      }`}
    />
  );
};
