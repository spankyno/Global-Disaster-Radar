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
export type RepresentationMode = 'points' | 'bars'; // Points vs 3D Columns/Bars (or scaled visual weights)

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

export const CATEGORY_COLORS: Record<DisasterCategory, { bg: string; text: string; hex: string; border: string }> = {
  "Terremotos": {
    bg: "bg-red-500/10",
    text: "text-red-500 dark:text-red-400",
    hex: "#EF4444",
    border: "border-red-500/30"
  },
  "Volcanes": {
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
  "Incendios": {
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
