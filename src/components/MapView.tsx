import React, { useEffect, useRef } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import * as maplibregl from 'maplibre-gl';
/**
 * Same-origin MapLibre worker.
 * - unpkg CDN → SecurityError (cross-origin Worker)
 * - workerClass = … → TypeError (bundled export is frozen / not extensible)
 * Use setWorkerUrl() with a same-origin asset instead.
 */
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-csp-worker.js?url';
import {
  DisasterItem,
  DisasterCategory,
  CATEGORY_COLORS,
  CATEGORY_LIST,
  ThemeMode,
  RepresentationMode,
  CameraState,
  MapLayerVisibility
} from '../types/disaster';

function registerMaplibreWorker(url: string): boolean {
  const ml = maplibregl as unknown as {
    setWorkerUrl?: (u: string) => void;
    config?: { WORKER_URL?: string };
  };
  if (typeof ml.setWorkerUrl === 'function') {
    ml.setWorkerUrl(url);
    return true;
  }
  if (ml.config && typeof ml.config === 'object') {
    try {
      ml.config.WORKER_URL = url;
      return true;
    } catch {
      /* frozen config */
    }
  }
  return false;
}

// Vite-emitted asset first; public/ copy as fallback
if (!registerMaplibreWorker(maplibreWorkerUrl)) {
  registerMaplibreWorker('/maplibre-gl-csp-worker.js');
}

interface MapViewProps {
  disasters: DisasterItem[];
  selectedId: string | null;
  onSelectDisaster: (disaster: DisasterItem) => void;
  hoveredId: string | null;
  onHoverDisaster: (id: string | null) => void;
  theme: ThemeMode;
  representation: RepresentationMode;
  camera: CameraState;
  onCameraChange: (cam: Partial<CameraState>) => void;
  layers: MapLayerVisibility;
}

const SOURCE_ID = 'disasters';
const LAYER_CLUSTERS = 'disasters-clusters';
const LAYER_CLUSTER_COUNT = 'disasters-cluster-count';
const LAYER_POINTS = 'disasters-points';
const LAYER_SELECTED = 'disasters-selected';
const LAYER_HEATMAP = 'disasters-heatmap';
const LIVE_SOURCE_ID = 'disasters-live';
const LAYER_LIVE = 'disasters-live-points';

const categoryColorExpr: any = [
  'match',
  ['get', 'category'],
  ...CATEGORY_LIST.flatMap((c) => [c, CATEGORY_COLORS[c].hex]),
  '#EF4444'
];

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toFeatureCollection(disasters: DisasterItem[]): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: disasters.map((d) => ({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [d.lon, d.lat] },
      properties: {
        id: d.id,
        title: d.title,
        category: d.category,
        deaths: d.deaths ?? 0,
        year: d.year,
        date: d.date,
        magnitude: d.magnitude,
        wikiTitle: d.wikiTitle,
        wikiLang: d.wikiLang,
        approxLocation: d.approxLocation,
        isLive: d.isLive ? 1 : 0,
        sourceName: d.sourceName ?? ''
      }
    }))
  };
}

function styleUrlForTheme(theme: ThemeMode): string {
  return theme === 'dark'
    ? 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
    : 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';
}

function radiusExpr(representation: RepresentationMode): any {
  return representation === 'bars'
    ? [
        'interpolate',
        ['linear'],
        ['log10', ['+', ['get', 'deaths'], 1]],
        0,
        6,
        2,
        12,
        3,
        18,
        4,
        26
      ]
    : [
        'interpolate',
        ['linear'],
        ['log10', ['+', ['get', 'deaths'], 1]],
        0,
        4,
        2,
        7,
        3,
        11,
        4,
        16
      ];
}

function popupHtml(props: Record<string, unknown>): string {
  const cat = String(props.category ?? '');
  const color = CATEGORY_COLORS[cat as DisasterCategory]?.hex ?? '#EF4444';
  const title = escapeHtml(props.title);
  const date = escapeHtml(props.date);
  const deaths = Number(props.deaths ?? 0);
  const mag = props.magnitude ? `${escapeHtml(props.magnitude)} M` : 'N/D';
  const liveBadge = props.isLive
    ? `<span style="background:#dc2626;color:#fff;border-radius:4px;padding:1px 5px;font-size:9px;font-weight:700;margin-left:6px;">EN VIVO · ${escapeHtml(props.sourceName)}</span>`
    : '';
  return `
    <div style="font-family:system-ui,sans-serif;min-width:180px;max-width:260px;">
      <div style="font-size:10px;text-transform:uppercase;font-weight:700;color:${color};margin-bottom:2px;">${escapeHtml(cat)}${liveBadge}</div>
      <div style="font-size:13px;font-weight:700;line-height:1.3;margin-bottom:6px;color:#0f172a;">${title}</div>
      <div style="font-size:11px;color:#64748b;">${date}</div>
      <div style="display:flex;gap:12px;margin-top:8px;font-size:11px;color:#334155;">
        <span><strong>${deaths.toLocaleString('es-ES')}</strong> fallecidos</span>
        <span>Mag. <strong>${mag}</strong></span>
      </div>
    </div>`;
}

function addDisasterLayers(map: maplibregl.Map, representation: RepresentationMode) {
  if (map.getSource(SOURCE_ID)) return;

  // Capa en vivo (USGS/EONET): fuente separada, sin clustering histórico
  map.addSource(LIVE_SOURCE_ID, {
    type: 'geojson',
    data: { type: 'FeatureCollection', features: [] }
  });

  map.addSource(SOURCE_ID, {
    type: 'geojson',
    data: { type: 'FeatureCollection', features: [] },
    cluster: true,
    clusterMaxZoom: 11,
    clusterRadius: 48,
    clusterProperties: {
      sum_deaths: ['+', ['get', 'deaths']]
    }
  });

  map.addLayer({
    id: LAYER_HEATMAP,
    type: 'heatmap',
    source: SOURCE_ID,
    maxzoom: 9,
    paint: {
      'heatmap-weight': [
        'interpolate',
        ['linear'],
        ['get', 'deaths'],
        0,
        0.2,
        100,
        0.5,
        1000,
        0.8,
        10000,
        1
      ],
      'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 0.6, 9, 1.4],
      'heatmap-color': [
        'interpolate',
        ['linear'],
        ['heatmap-density'],
        0,
        'rgba(0,0,0,0)',
        0.2,
        'rgba(239,68,68,0.15)',
        0.4,
        'rgba(249,115,22,0.35)',
        0.6,
        'rgba(245,158,11,0.5)',
        0.8,
        'rgba(239,68,68,0.7)',
        1,
        'rgba(185,28,28,0.9)'
      ],
      'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 12, 9, 28],
      'heatmap-opacity': 0.55
    }
  });

  map.addLayer({
    id: LAYER_CLUSTERS,
    type: 'circle',
    source: SOURCE_ID,
    filter: ['has', 'point_count'],
    paint: {
      'circle-color': [
        'step',
        ['get', 'point_count'],
        '#64748b',
        25,
        '#f59e0b',
        100,
        '#ef4444',
        500,
        '#b91c1c'
      ],
      'circle-radius': ['step', ['get', 'point_count'], 16, 25, 22, 100, 30, 500, 38],
      'circle-stroke-width': 2,
      'circle-stroke-color': 'rgba(255,255,255,0.85)',
      'circle-opacity': 0.9
    }
  });

  map.addLayer({
    id: LAYER_CLUSTER_COUNT,
    type: 'symbol',
    source: SOURCE_ID,
    filter: ['has', 'point_count'],
    layout: {
      'text-field': '{point_count_abbreviated}',
      'text-font': ['Open Sans Bold', 'Arial Unicode MS Bold'],
      'text-size': 12
    },
    paint: { 'text-color': '#ffffff' }
  });

  map.addLayer({
    id: LAYER_POINTS,
    type: 'circle',
    source: SOURCE_ID,
    filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-color': categoryColorExpr,
      'circle-radius': radiusExpr(representation),
      'circle-stroke-width': 1.5,
      'circle-stroke-color': 'rgba(255,255,255,0.9)',
      'circle-opacity': 0.92
    }
  });

  map.addLayer({
    id: LAYER_LIVE,
    type: 'circle',
    source: LIVE_SOURCE_ID,
    paint: {
      'circle-color': categoryColorExpr,
      'circle-radius': 7,
      'circle-stroke-width': 2.5,
      'circle-stroke-color': '#ffffff',
      'circle-opacity': 0.95
    }
  });

  map.addLayer({
    id: LAYER_SELECTED,
    type: 'circle',
    source: SOURCE_ID,
    filter: ['==', ['get', 'id'], ''],
    paint: {
      'circle-radius': [
        'interpolate',
        ['linear'],
        ['log10', ['+', ['get', 'deaths'], 1]],
        0,
        10,
        4,
        30
      ],
      'circle-color': 'transparent',
      'circle-stroke-width': 3,
      'circle-stroke-color': '#ffffff',
      'circle-opacity': 1
    }
  });
}

function applyLayerVisibility(map: maplibregl.Map, layers: MapLayerVisibility) {
  const setVis = (id: string, on: boolean) => {
    if (!map.getLayer(id)) return;
    map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
  };
  setVis(LAYER_HEATMAP, layers.heatmap);
  setVis(LAYER_CLUSTERS, layers.clusters);
  setVis(LAYER_CLUSTER_COUNT, layers.clusters);
  setVis(LAYER_POINTS, layers.points);
  setVis(LAYER_SELECTED, layers.points);
  setVis(LAYER_LIVE, layers.live);
}

function setSelectedFilter(map: maplibregl.Map, selectedId: string | null) {
  if (!map.getLayer(LAYER_SELECTED)) return;
  map.setFilter(LAYER_SELECTED, [
    'all',
    ['!', ['has', 'point_count']],
    ['==', ['get', 'id'], selectedId ?? '']
  ]);
}

function setData(map: maplibregl.Map, disasters: DisasterItem[]) {
  const source = map.getSource(SOURCE_ID) as maplibregl.GeoJSONSource | undefined;
  if (source) source.setData(toFeatureCollection(disasters.filter((d) => !d.isLive)));
  const liveSource = map.getSource(LIVE_SOURCE_ID) as maplibregl.GeoJSONSource | undefined;
  if (liveSource) liveSource.setData(toFeatureCollection(disasters.filter((d) => d.isLive)));
}

export const MapView: React.FC<MapViewProps> = ({
  disasters,
  selectedId,
  onSelectDisaster,
  hoveredId,
  onHoverDisaster,
  theme,
  representation,
  camera,
  onCameraChange,
  layers
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<maplibregl.Map | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const themeInitRef = useRef(true);
  const suppressMoveEmit = useRef(false);
  const disastersRef = useRef(disasters);
  const selectedIdRef = useRef(selectedId);
  const representationRef = useRef(representation);
  const layersRef = useRef(layers);
  const onSelectRef = useRef(onSelectDisaster);
  const onHoverRef = useRef(onHoverDisaster);
  const onCameraRef = useRef(onCameraChange);
  const disasterByIdRef = useRef<Map<string, DisasterItem>>(new Map());

  disastersRef.current = disasters;
  selectedIdRef.current = selectedId;
  representationRef.current = representation;
  layersRef.current = layers;
  onSelectRef.current = onSelectDisaster;
  onHoverRef.current = onHoverDisaster;
  onCameraRef.current = onCameraChange;

  useEffect(() => {
    const m = new Map<string, DisasterItem>();
    disasters.forEach((d) => m.set(d.id, d));
    disasterByIdRef.current = m;
  }, [disasters]);

  // Init once
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: styleUrlForTheme(theme),
      center: [camera.lng, camera.lat],
      zoom: camera.zoom,
      attributionControl: { compact: true }
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: false }), 'top-right');
    mapInstanceRef.current = map;

    popupRef.current = new maplibregl.Popup({
      closeButton: true,
      closeOnClick: false,
      maxWidth: '280px',
      className: 'disaster-popup'
    });

    map.on('load', () => {
      addDisasterLayers(map, representationRef.current);
      setData(map, disastersRef.current);
      setSelectedFilter(map, selectedIdRef.current);
      applyLayerVisibility(map, layersRef.current);
    });

    // Camera emit
    map.on('moveend', () => {
      if (suppressMoveEmit.current) return;
      const c = map.getCenter();
      onCameraRef.current({
        lat: c.lat,
        lng: c.lng,
        zoom: map.getZoom()
      });
    });

    // Cluster click → expand
    map.on('click', LAYER_CLUSTERS, (e) => {
      const features = map.queryRenderedFeatures(e.point, { layers: [LAYER_CLUSTERS] });
      if (!features.length) return;
      const clusterId = features[0].properties?.cluster_id as number | undefined;
      const source = map.getSource(SOURCE_ID) as maplibregl.GeoJSONSource;
      if (clusterId == null || !source) return;
      const coords = (features[0].geometry as GeoJSON.Point).coordinates as [number, number];
      source
        .getClusterExpansionZoom(clusterId)
        .then((zoom) => map.easeTo({ center: coords, zoom, duration: 600 }))
        .catch(() => undefined);
    });

    // Point click → select + popup
    const handlePointClick = (e: maplibregl.MapLayerMouseEvent) => {
      const f = e.features?.[0];
      if (!f?.properties?.id) return;
      const id = String(f.properties.id);
      const item = disasterByIdRef.current.get(id);
      if (item) onSelectRef.current(item);

      const coords = (f.geometry as GeoJSON.Point).coordinates.slice() as [number, number];
      popupRef.current
        ?.setLngLat(coords)
        .setHTML(popupHtml(f.properties as Record<string, unknown>))
        .addTo(map);
    };
    map.on('click', LAYER_POINTS, handlePointClick);
    map.on('click', LAYER_LIVE, handlePointClick);

    // Hover
    map.on('mouseenter', LAYER_CLUSTERS, () => {
      map.getCanvas().style.cursor = 'pointer';
    });
    map.on('mouseleave', LAYER_CLUSTERS, () => {
      map.getCanvas().style.cursor = '';
    });
    map.on('mouseenter', LAYER_POINTS, (e) => {
      map.getCanvas().style.cursor = 'pointer';
      const id = e.features?.[0]?.properties?.id;
      if (id) onHoverRef.current(String(id));
    });
    map.on('mouseleave', LAYER_POINTS, () => {
      map.getCanvas().style.cursor = '';
      onHoverRef.current(null);
    });
    map.on('mouseenter', LAYER_LIVE, (e) => {
      map.getCanvas().style.cursor = 'pointer';
      const id = e.features?.[0]?.properties?.id;
      if (id) onHoverRef.current(String(id));
    });
    map.on('mouseleave', LAYER_LIVE, () => {
      map.getCanvas().style.cursor = '';
      onHoverRef.current(null);
    });

    // Close popup on empty map click
    map.on('click', (e) => {
      const hits = map.queryRenderedFeatures(e.point, {
        layers: [LAYER_POINTS, LAYER_CLUSTERS, LAYER_LIVE].filter((id) => map.getLayer(id))
      });
      if (!hits.length) popupRef.current?.remove();
    });

    return () => {
      popupRef.current?.remove();
      map.remove();
      mapInstanceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Theme
  useEffect(() => {
    if (themeInitRef.current) {
      themeInitRef.current = false;
      return;
    }
    const map = mapInstanceRef.current;
    if (!map) return;
    map.setStyle(styleUrlForTheme(theme));
    map.once('style.load', () => {
      addDisasterLayers(map, representationRef.current);
      setData(map, disastersRef.current);
      map.setPaintProperty(LAYER_POINTS, 'circle-radius', radiusExpr(representationRef.current));
      setSelectedFilter(map, selectedIdRef.current);
      applyLayerVisibility(map, layersRef.current);
    });
  }, [theme]);

  // Data (debounced — timeline steps would otherwise thrash the main thread)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const t = window.setTimeout(() => {
      if (!mapInstanceRef.current) return;
      const m = mapInstanceRef.current;
      if (!m.isStyleLoaded()) return;
      if (!m.getSource(SOURCE_ID)) addDisasterLayers(m, representationRef.current);
      setData(m, disasters);
    }, 60);
    return () => clearTimeout(t);
  }, [disasters]);

  // Representation radius
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map?.getLayer(LAYER_POINTS)) return;
    map.setPaintProperty(LAYER_POINTS, 'circle-radius', radiusExpr(representation));
  }, [representation]);

  // Layer visibility (no React refilter)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map?.isStyleLoaded()) return;
    applyLayerVisibility(map, layers);
  }, [layers]);

  // Selection ring + flyTo + popup
  const prevSelectedRef = useRef<string | null>(null);
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !map.isStyleLoaded()) return;
    setSelectedFilter(map, selectedId);

    if (!selectedId) {
      popupRef.current?.remove();
      prevSelectedRef.current = null;
      return;
    }
    if (selectedId === prevSelectedRef.current) return;
    prevSelectedRef.current = selectedId;

    const target = disasterByIdRef.current.get(selectedId);
    if (!target) return;

    suppressMoveEmit.current = true;
    map.flyTo({
      center: [target.lon, target.lat],
      zoom: Math.max(map.getZoom(), 6),
      duration: 1200,
      essential: true
    });
    map.once('moveend', () => {
      suppressMoveEmit.current = false;
    });

    popupRef.current
      ?.setLngLat([target.lon, target.lat])
      .setHTML(
        popupHtml({
          title: target.title,
          category: target.category,
          date: target.date,
          deaths: target.deaths ?? 0,
          magnitude: target.magnitude,
          isLive: target.isLive ? 1 : 0,
          sourceName: target.sourceName ?? ''
        })
      )
      .addTo(map);
  }, [selectedId]);

  void hoveredId;

  return (
    <div
      ref={mapContainerRef}
      className={`absolute inset-0 w-full h-full ${theme === 'dark' ? 'bg-slate-950' : 'bg-slate-100'}`}
    />
  );
};
