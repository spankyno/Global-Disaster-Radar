# Radar Global de Catástrofes (3D & 2D)

Visualización interactiva de catástrofes naturales e industriales a escala mundial: globo 3D (globe.gl + Three.js) y mapa 2D (MapLibre GL), con filtros, estadísticas y tema claro/oscuro.

Dataset histórico limpio y auditado (**4.277 eventos, 1960–2026**) servido desde `public/data/disasters.json`, más capa en vivo opcional (USGS + NASA EONET). **No requiere API keys** ni variables de entorno.

## Stack

- React 19 + TypeScript + Vite 6
- Tailwind CSS 4
- globe.gl / Three.js (vista 3D)
- MapLibre GL (vista 2D)
- Lucide React, Motion

## Requisitos

- Node.js 20+ (o Bun)
- Navegador con WebGL

## Desarrollo local

```bash
# Con npm (recomendado; Vercel usa lo mismo)
npm install
npm run dev

# O con Bun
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
4. Build Command: `npm run build`.
5. Output Directory: `dist`.
6. Install Command: `npm install` (el repo incluye `.npmrc` con `legacy-peer-deps=true`).
7. **No hace falta** ninguna variable de entorno.
8. Deploy.

Mapas base: Carto (Positron / Dark Matter) vía CDN — gratuito y sin API key. Texturas del globo en `public/globe/`. Capa en vivo: USGS (terremotos M2.5+, 24 h) y NASA EONET (eventos abiertos, 30 días), sin clave, con caché de 10 min en el navegador.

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
  data/disasters.json     # Dataset histórico (4.277 eventos)
  og-image.jpg
```

## Notas técnicas

- Ruta del dataset en runtime: `/data/disasters.json` (archivos de `public/` se sirven en la raíz). El rewrite SPA de `vercel.json` excluye `/data/` para no devolver `index.html` en su lugar.
- Categorías (6): Terremotos, Volcanes, Tormentas e inundaciones, Incendios, Accidentes de transporte y Accidentes industriales/nucleares (84 eventos: Bhopal, Chernóbil, Fukushima, Rana Plaza, Derna, Los Alfaques…).
- Mapa 2D: clustering + heatmap + puntos (capas conmutables). Globo 3D: puntos o hexabin ponderado.
- Reproductor temporal con slider, play/pause, velocidad 1×/2×/4× y modo acumulado o solo año; la leyenda va justo encima.
- Code-split: globo (Three.js) y mapa (MapLibre) se cargan bajo demanda (`React.lazy`); la carga inicial solo trae el shell.
- Query params compartibles: `?view=map&year=1970-2026&cat=eq,ind&play=1990&tmode=year&live=1&layers=heat,points&id=Q486` (códigos: eq, vol, storm, fire, trans, ind; los enlaces antiguos con nombres completos siguen funcionando).
- Tests: `npm test` (Vitest) y tipos: `npm run lint`.
- SEO: canonical, Open Graph/Twitter absolutos, hreflang es/en, JSON-LD (WebSite + WebApplication + Dataset + autor), `robots.txt`, `sitemap.xml`, contenido estático indexable en `index.html` y título dinámico al seleccionar un evento.
- Seguimiento propio: script asíncrono de Aitor's Dashboard (`data-app="disaster-radar"`) al final de `index.html`; la CSP de `vercel.json` permite su origen.
- Rendimiento: precarga del dataset en paralelo, caché inmutable de assets con hash, caché larga de globo/iconos/og-image, og-image a 1200×630 (127 KB) y cabeceras de seguridad en `vercel.json`.

## Licencia / datos

Dataset derivado de fuentes públicas (p. ej. Wikidata). Revisa la política de privacidad incluida en la app para el uso en producción.
