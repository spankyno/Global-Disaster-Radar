# Radar Global de Catástrofes (3D & 2D)

Visualización interactiva de catástrofes naturales e industriales a escala mundial: globo 3D (globe.gl + Three.js) y mapa 2D (MapLibre GL), con filtros, estadísticas y tema claro/oscuro.

Dataset estático (~4.200 eventos, ~1960–2026) servido desde `public/`. **No requiere API keys** para funcionar.

## Stack

- React 19 + TypeScript + Vite 8
- Tailwind CSS 4
- globe.gl / Three.js (vista 3D)
- MapLibre GL (vista 2D)
- Lucide React, Motion, canvas-confetti

## Requisitos

- Node.js 20+ (o Bun)
- Navegador con WebGL

## Desarrollo local

```bash
# Con npm
npm install --legacy-peer-deps
npm run dev

# O con Bun (hay bun.lock)
bun install
bun run dev
```

Abre `http://localhost:3000`.

## Build de producción

```bash
npm run build
npm run preview
```

Salida en `dist/`.

## Despliegue en Vercel (cuenta gratuita)

1. Sube el repo a GitHub.
2. En [vercel.com](https://vercel.com) → New Project → importa el repo.
3. Framework preset: **Vite**.
4. Build Command: `npm run build` (o `bun run build` si usas Bun).
5. Output Directory: `dist`.
6. Install Command (si hay conflictos de peers): `npm install --legacy-peer-deps`.
7. **No hace falta** variable de entorno `GEMINI_API_KEY` (no se usa en el código actual).
8. Deploy.

Mapas base: Carto (Positron / Dark Matter) vía CDN — gratuito y sin API key. Texturas del globo: unpkg/three-globe (CDN).

## Estructura relevante

```
src/
  App.tsx                 # Layout principal
  hooks/useDisasters.ts   # Carga dataset + filtros + stats
  types/disaster.ts       # Tipos y colores por categoría
  components/
    GlobeView.tsx         # Globo 3D
    MapView.tsx           # Mapa 2D MapLibre
    Sidebar.tsx           # Filtros
    Header.tsx / Footer.tsx
    DisasterCard.tsx      # Detalle del evento
    AnalyticsModal.tsx    # Estadísticas
    AboutModal.tsx / PrivacyModal.tsx
public/
  assets/aistudio/disasters_5b099630.json   # Dataset
  og-image.jpg
```

## Notas técnicas

- Ruta del dataset en runtime: `/assets/aistudio/disasters_5b099630.json` (archivos de `public/` se sirven en la raíz).
- Categorías: Terremotos, Volcanes, Tormentas e inundaciones, Incendios, Accidentes de transporte.
- Representación: puntos vs "barras"/ponderado (altura/radio según fallecidos).

## Licencia / datos

Dataset derivado de fuentes públicas (p. ej. Wikidata). Revisa la política de privacidad incluida en la app para el uso en producción.
