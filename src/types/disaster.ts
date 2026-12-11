export type DisasterCategory =
  | "Terremotos"
  | "Volcanes"
  | "Tormentas e inundaciones"
  | "Incendios"
  | "Accidentes de transporte";

export interface DisasterItem {
  id: string;
  title: string;
  wikiTitle: string | null;
  wikiLang: string | null;
  category: DisasterCategory;
  date: string;
  year: number;
  lat: number;
  lon: number;
  approxLocation: boolean;
  deaths: number | null;
  magnitude: string | null;
}

export type ViewMode = 'globe' | 'map';
export type ThemeMode = 'dark' | 'light';
/** points = marcadores; bars = hexabin 3D (globo) / círculos ponderados (mapa) */
export type RepresentationMode = 'points' | 'bars';

export interface FilterState {
  searchQuery: string;
  categories: Record<DisasterCategory, boolean>;
  yearRange: [number, number];
  minDeaths: number;
  viewMode: ViewMode;
  theme: ThemeMode;
  representation: RepresentationMode;
  selectedId: string | null;
  hoveredId: string | null;
}

/** Cámara compartida globe ↔ map (lat/lon + altitud del globo o zoom del mapa) */
export interface CameraState {
  lat: number;
  lng: number;
  /** Altitud del globo (radio terrestre ≈ 1). Típico 0.5–2.5 */
  altitude: number;
  /** Zoom MapLibre (0–22). Se sincroniza con altitude al cambiar de vista */
  zoom: number;
}

export interface MapLayerVisibility {
  heatmap: boolean;
  clusters: boolean;
  points: boolean;
}

export const DEFAULT_CAMERA: CameraState = {
  lat: 20,
  lng: 0,
  altitude: 2.2,
  zoom: 1.8
};

export const DEFAULT_MAP_LAYERS: MapLayerVisibility = {
  heatmap: true,
  clusters: true,
  points: true
};

/** Aprox. conversión altitude (globe) → zoom (map) */
export function altitudeToZoom(altitude: number): number {
  // altitude 2.5 → ~1.2, 1.5 → ~3, 0.8 → ~5, 0.3 → ~8
  const z = 2.8 - Math.log2(Math.max(altitude, 0.08) + 0.15);
  return Math.max(0.5, Math.min(12, z));
}

export function zoomToAltitude(zoom: number): number {
  // inverso aproximado
  const a = Math.pow(2, 2.8 - zoom) - 0.15;
  return Math.max(0.15, Math.min(3.5, a));
}

export const CATEGORY_COLORS: Record<
  DisasterCategory,
  { bg: string; text: string; hex: string; border: string }
> = {
  Terremotos: {
    bg: "bg-red-500/10",
    text: "text-red-500 dark:text-red-400",
    hex: "#EF4444",
    border: "border-red-500/30"
  },
  Volcanes: {
    bg: "bg-orange-500/10",
    text: "text-orange-500 dark:text-orange-400",
    hex: "#F97316",
    border: "border-orange-500/30"
  },
  "Tormentas e inundaciones": {
    bg: "bg-blue-500/10",
    text: "text-blue-500 dark:text-blue-400",
    hex: "#3B82F6",
    border: "border-blue-500/30"
  },
  Incendios: {
    bg: "bg-amber-500/10",
    text: "text-amber-500 dark:text-amber-400",
    hex: "#F59E0B",
    border: "border-amber-500/30"
  },
  "Accidentes de transporte": {
    bg: "bg-purple-500/10",
    text: "text-purple-500 dark:text-purple-400",
    hex: "#A855F7",
    border: "border-purple-500/30"
  }
};

export const CATEGORY_LIST: DisasterCategory[] = [
  "Terremotos",
  "Volcanes",
  "Tormentas e inundaciones",
  "Incendios",
  "Accidentes de transporte"
];
