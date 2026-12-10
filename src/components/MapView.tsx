import React, { useEffect, useRef } from 'react';
import 'maplibre-gl/dist/maplibre-gl.css';
import * as maplibregl from 'maplibre-gl';
import {
  DisasterItem,
  DisasterCategory,
  CATEGORY_COLORS,
  ThemeMode,
  RepresentationMode
} from '../types/disaster';

interface MapViewProps {
  disasters: DisasterItem[];
  selectedId: string | null;
  onSelectDisaster: (disaster: DisasterItem) => void;
  hoveredId: string | null;
  onHoverDisaster: (id: string | null) => void;
  theme: ThemeMode;
  representation: RepresentationMode;
}

const SOURCE_ID = 'disasters';
const LAYER_CLUSTERS = 'disasters-clusters';
const LAYER_CLUSTER_COUNT = 'disasters-cluster-count';
const LAYER_POINTS = 'disasters-points';
const LAYER_SELECTED = 'disasters-selected';
const LAYER_HEATMAP = 'disasters-heatmap';

const CATEGORY_LIST: DisasterCategory[] = [
  'Terremotos',
  'Volcanes',
  'Tormentas e inundaciones',
  'Incendios',
  'Accidentes de transporte'
];

/** MapLibre match expression: category → color */
const categoryColorExpr: any = [
  'match',
  ['get', 'category'],
  'Terremotos',
  CATEGORY_COLORS['Terremotos'].hex,
  'Volcanes',
  CATEGORY_COLORS['Volcanes'].hex,
  'Tormentas e inundaciones',
  CATEGORY_COLORS['Tormentas e inundaciones'].hex,
  'Incendios',
  CATEGORY_COLORS['Incendios'].hex,
  'Accidentes de transporte',
  CATEGORY_COLORS['Accidentes de transporte'].hex,
  '#EF4444'
];

function toFeatureCollection(disasters: DisasterItem[]): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: disasters.map((d) => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [d.lon, d.lat]
      },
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
        approxLocation: d.approxLocation
      }
    }))
  };
}

function styleUrlForTheme(theme: ThemeMode): string {
  return theme === 'dark'
    ? 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
    : 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';
}

function addDisasterLayers(
  map: maplibregl.Map,
  representation: RepresentationMode,
  showHeatmap: boolean
) {
  if (map.getSource(SOURCE_ID)) return;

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

  // Heatmap (under points; low opacity)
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
      'heatmap-opacity': showHeatmap ? 0.55 : 0
    }
  });

  // Cluster circles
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
      'circle-radius': [
        'step',
        ['get', 'point_count'],
        16,
        25,
        22,
        100,
        30,
        500,
        38
      ],
      'circle-stroke-width': 2,
      'circle-stroke-color': 'rgba(255,255,255,0.85)',
      'circle-opacity': 0.9
    }
  });

  // Cluster count labels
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
    paint: {
      'text-color': '#ffffff'
    }
  });

  // Unclustered points — size by deaths / representation
  const radiusExpr: any =
    representation === 'bars'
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

  map.addLayer({
    id: LAYER_POINTS,
    type: 'circle',
    source: SOURCE_ID,
    filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-color': categoryColorExpr,
      'circle-radius': radiusExpr,
      'circle-stroke-width': 1.5,
      'circle-stroke-color': 'rgba(255,255,255,0.9)',
      'circle-opacity': 0.92
    }
  });

  // Selected highlight (ring)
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

function updatePointRadius(map: maplibregl.Map, representation: RepresentationMode) {
  if (!map.getLayer(LAYER_POINTS)) return;
  const radiusExpr: any =
    representation === 'bars'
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
  map.setPaintProperty(LAYER_POINTS, 'circle-radius', radiusExpr);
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
  if (source) {
    source.setData(toFeatureCollection(disasters));
  }
}

export const MapView: React.FC<MapViewProps> = ({
  disasters,
  selectedId,
  onSelectDisaster,
  hoveredId,
  onHoverDisaster,
  theme,
  representation
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<maplibregl.Map | null>(null);
  const themeInitRef = useRef(true);
  const disastersRef = useRef(disasters);
  const selectedIdRef = useRef(selectedId);
  const representationRef = useRef(representation);
  const onSelectRef = useRef(onSelectDisaster);
  const onHoverRef = useRef(onHoverDisaster);
  const disasterByIdRef = useRef<Map<string, DisasterItem>>(new Map());

  disastersRef.current = disasters;
  selectedIdRef.current = selectedId;
  representationRef.current = representation;
  onSelectRef.current = onSelectDisaster;
  onHoverRef.current = onHoverDisaster;

  useEffect(() => {
    const m = new Map<string, DisasterItem>();
    disasters.forEach((d) => m.set(d.id, d));
    disasterByIdRef.current = m;
  }, [disasters]);

  // Init map once
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: styleUrlForTheme(theme),
      center: [0, 20],
      zoom: 1.8,
      attributionControl: true
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: false }), 'top-right');
    mapInstanceRef.current = map;

    const onLoad = () => {
      addDisasterLayers(map, representationRef.current, true);
      setData(map, disastersRef.current);
      setSelectedFilter(map, selectedIdRef.current);
    };
    map.on('load', onLoad);

    // Cluster click → zoom in
    map.on('click', LAYER_CLUSTERS, (e) => {
      const features = map.queryRenderedFeatures(e.point, { layers: [LAYER_CLUSTERS] });
      if (!features.length) return;
      const clusterId = features[0].properties?.cluster_id as number | undefined;
      const source = map.getSource(SOURCE_ID) as maplibregl.GeoJSONSource;
      if (clusterId == null || !source) return;
      source.getClusterExpansionZoom(clusterId, (err, zoom) => {
        if (err || zoom == null) return;
        const coords = (features[0].geometry as GeoJSON.Point).coordinates as [number, number];
        map.easeTo({ center: coords, zoom, duration: 600 });
      });
    });

    // Point click → select disaster
    map.on('click', LAYER_POINTS, (e) => {
      const f = e.features?.[0];
      if (!f?.properties?.id) return;
      const item = disasterByIdRef.current.get(String(f.properties.id));
      if (item) onSelectRef.current(item);
    });

    // Hover cursor + hoveredId
    const setPointer = () => {
      map.getCanvas().style.cursor = 'pointer';
    };
    const clearPointer = () => {
      map.getCanvas().style.cursor = '';
      onHoverRef.current(null);
    };

    map.on('mouseenter', LAYER_CLUSTERS, setPointer);
    map.on('mouseleave', LAYER_CLUSTERS, () => {
      map.getCanvas().style.cursor = '';
    });
    map.on('mouseenter', LAYER_POINTS, (e) => {
      setPointer();
      const id = e.features?.[0]?.properties?.id;
      if (id) onHoverRef.current(String(id));
    });
    map.on('mouseleave', LAYER_POINTS, clearPointer);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Theme change: setStyle clears sources/layers; re-add after style.load
  useEffect(() => {
    if (themeInitRef.current) {
      themeInitRef.current = false;
      return;
    }
    const map = mapInstanceRef.current;
    if (!map) return;

    map.setStyle(styleUrlForTheme(theme));
    map.once('style.load', () => {
      addDisasterLayers(map, representationRef.current, true);
      setData(map, disastersRef.current);
      updatePointRadius(map, representationRef.current);
      setSelectedFilter(map, selectedIdRef.current);
    });
  }, [theme]);

  // Data updates
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !map.isStyleLoaded()) return;
    if (!map.getSource(SOURCE_ID)) {
      addDisasterLayers(map, representationRef.current, true);
    }
    setData(map, disasters);
  }, [disasters]);

  // Representation → point radius
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !map.getLayer(LAYER_POINTS)) return;
    updatePointRadius(map, representation);
  }, [representation]);

  // Selection ring
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !map.isStyleLoaded()) return;
    setSelectedFilter(map, selectedId);
  }, [selectedId]);

  // Fly to selection only when selectedId changes (not on every filter refresh)
  const prevSelectedRef = useRef<string | null>(null);
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedId || selectedId === prevSelectedRef.current) {
      prevSelectedRef.current = selectedId;
      return;
    }
    prevSelectedRef.current = selectedId;
    const target = disasterByIdRef.current.get(selectedId);
    if (target) {
      map.flyTo({
        center: [target.lon, target.lat],
        zoom: Math.max(map.getZoom(), 6),
        duration: 1400,
        essential: true
      });
    }
  }, [selectedId]);

  // Hover is tracked for potential external UI; map highlight uses selected ring primarily
  void hoveredId;

  return (
    <div
      ref={mapContainerRef}
      className={`absolute inset-0 w-full h-full ${theme === 'dark' ? 'bg-slate-950' : 'bg-slate-100'}`}
    />
  );
};

/** Fixed legend for map/globe category colors + size scale */
export const MapLegend: React.FC<{ theme: ThemeMode }> = ({ theme }) => {
  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none md:left-[22rem] md:translate-x-0">
      <div className="pointer-events-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700/80 rounded-2xl shadow-xl px-4 py-3 text-slate-900 dark:text-slate-100 max-w-[min(100vw-2rem,20rem)]">
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          Leyenda
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1.5 mb-2.5">
          {CATEGORY_LIST.map((cat) => (
            <div key={cat} className="flex items-center gap-1.5 text-[11px]">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/40"
                style={{ backgroundColor: CATEGORY_COLORS[cat].hex }}
              />
              <span className="text-slate-600 dark:text-slate-300 truncate max-w-[7.5rem]">
                {cat}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 pt-2 border-t border-slate-200 dark:border-slate-700/80 text-[10px] text-slate-500 dark:text-slate-400">
          <span className="uppercase tracking-wide font-medium">Fallecidos</span>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-slate-400 dark:bg-slate-500" />
            <span>pocos</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="inline-block w-3.5 h-3.5 rounded-full bg-slate-400 dark:bg-slate-500" />
            <span>muchos</span>
          </div>
          <div className="flex items-center gap-1.5 ml-1">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-500 text-[9px] text-white font-bold">
              12
            </span>
            <span>cluster</span>
          </div>
        </div>
      </div>
    </div>
  );
};
