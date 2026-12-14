# Hoja de ruta — Radar Global de Catástrofes

Análisis del estado actual (dic 2026) y mejoras priorizadas para visualización, rendimiento, datos y despliegue (GitHub + Vercel, solo capas gratuitas).

---

## Estado actual (resumen)

| Área | Estado |
|------|--------|
| Carga de datos | Dataset limpio JSON 4.277 eventos (1960–2026) en `public/data/disasters.json` + capa live USGS/EONET |
| Vista 3D | globe.gl + puntos/altitud por fallecidos |
| Vista 2D | MapLibre GeoJSON + cluster + heatmap + círculos por categoría |
| Filtros | Categoría, rango de años, min. fallecidos, búsqueda |
| UI | Dark/light, sidebar, card, modales About/Privacy/Analytics |
| APIs | Ninguna obligatoria (Carto + unpkg CDNs) |
| Deploy | Listo para Vite → Vercel |

### Bugs / issues corregidos o detectados

1. **Crítico (corregido):** `fetch('/public/assets/...')` → debe ser `/assets/...` (Vite sirve `public/` en la raíz). Sin esto la app no carga datos.
2. **CSS MapLibre:** versión alineada con la dependencia (v6.x); import desde el bundle.
3. **Reset de filtros (corregido):** usa `yearBounds` calculados del dataset, no 2015 fijo.
4. **Dependencias huérfanas (corregido):** eliminados `@google/genai`, `canvas-confetti` y tipos asociados.
5. **Markers DOM en MapLibre (mejorado):** ya no se recrean ~4k nodos en cada hover/selección; solo se actualiza el estilo del elemento afectado. Rebuild solo al cambiar filtros o representación. Tras `setStyle` (tema) se re-añaden en `style.load`.
6. **Globe recrea puntos (mejorado):** `pointsData` completo solo con datos/representación; selección y hover refrescan con `requestAnimationFrame` y accessors vía refs.
7. **Confetti (corregido):** eliminado al abrir Wikipedia (inapropiado en contexto de catástrofes).
8. **vercel.json:** rewrites SPA presentes (excluye `/assets/`).

---

## Prioridad P0 — Estabilidad y deploy

- [x] Corregir ruta del JSON de desastres.
- [x] Alinear CSS de MapLibre con la versión del paquete.
- [x] README orientado a GitHub + Vercel (sin secretos obligatorios).
- [x] `npm install --legacy-peer-deps` documentado en README.
- [x] Quitar dependencias no usadas (`@google/genai`, `canvas-confetti`).
- [x] Añadir `vercel.json` con rewrites SPA.
- [x] Reset de filtros: usar `minYear`/`maxYear` del dataset.
- [x] MapView: no reconstruir todos los marcadores en hover/select.
- [x] MapView: restaurar marcadores tras cambio de tema (`style.load`).
- [x] GlobeView: refresh visual de selección/hover sin rebind constante.
- [x] Quitar confetti en DisasterCard.

---

## Prioridad P1 — Visualización

### Globo 3D
- [x] **Hexabin** en modo “Barras / Gráficos 3D” (`hexBinPointsData`, altura ∝ log(fallecidos)).
- [x] Modo puntos con color por categoría; hexabin con color por peso agregado.
- Arcos o líneas de tiempo (animación por año).
- Labels HTML solo en hover/selección (ya está bien); evitar labels permanentes.
- [x] Texturas del globo en `public/globe/` (sin unpkg en producción).
- [x] Pausar `autoRotate` en interacción; reanudar tras 3 s de inactividad.

### Mapa 2D
- [x] Sustituir marcadores DOM por **capas GeoJSON + circle/symbol + cluster** de MapLibre.
- [x] Heatmap layer bajo los puntos (zoom bajo / densidad).
- [x] Click en cluster → zoom de expansión; click en punto → selección (card).
- [x] Popups nativos de MapLibre (click en punto + al seleccionar).
- [x] Control de capas (heatmap / clusters / puntos) sin refiltrar estado React.
- Estilos Carto siguen siendo gratuitos; alternativa: MapTiler free tier o OpenFreeMap si se necesita más control.

### UX visual
- [x] Leyenda de colores fija (mapa + globo) + escala de fallecidos y clusters.
- [x] Cámara compartida globe ↔ map (`CameraState` lat/lng/altitude/zoom).
- Skeleton / progressive loading del dataset (chunk o Web Worker).

---

## Prioridad P2 — Rendimiento

- [x] **Memoizar** callbacks (`handleSelectDisaster`, `onHover`) con `useCallback` en App.
- [x] En GlobeView: no reasignar `pointsData` en cada hover; accessors por refs + rAF.
- [x] MapView: capas vectoriales (sin DOM markers); hover/select sin rebuild de nodos.
- Virtualizar lista de resultados si se añade un listado (react-window / tanstack-virtual).
- Comprimir JSON (gzip en Vercel es automático) o partir por década y cargar bajo demanda.
- [x] Code-splitting: `React.lazy` + `Suspense` para `GlobeView` y `MapView`.
- [x] Lazy de modales (Analytics / About / Privacy) al abrir.
- [x] `manualChunks` en Vite: `vendor-globe`, `vendor-map`, `vendor-react`, etc.
- [x] `MapLegend` extraído de `MapView` para no arrastrar MapLibre al shell.
- Revisar bundle: `npm run build` + opcional `rollup-plugin-visualizer`.

Objetivo orientativo: TTI < 3 s en desktop, mapa usable con 10k+ puntos.

---

## Prioridad P3 — Datos (siempre free)

Opciones **gratuitas** para enriquecer o refrescar datos:

| Fuente | Uso | Límite free |
|--------|-----|-------------|
| Dataset actual (JSON estático) | Base offline | — |
| USGS Earthquake API | Terremotos casi en tiempo real | Generoso, sin key |
| NASA EONET | Eventos naturales abiertos | Sin key |
| Open-Meteo / otras | Contexto meteorológico | Free tier |
| Wikidata SPARQL | Enriquecer títulos/wiki | Rate limit suave |
| GDACS / ReliefWeb (si TOR permiten) | Alertas humanitarias | Revisar ToS |

Estrategia recomendada:
1. Mantener el JSON estático como fallback offline.
2. ~~Capa opcional “Live” que fusiona USGS + EONET (sin API key).~~ Hecha (dic 2026): toggle «En vivo», caché 10 min.
3. Cache en `localStorage` / IndexedDB + service worker (PWA) para offline.

No usar Gemini/OpenAI de pago para el core; si se quiere IA, limitar a free tier de Gemini y features no críticas (resúmenes).

---

## Prioridad P4 — Features de producto

- [x] Línea temporal (slider de año) con animación play/pause (`TimelineBar` + `playYear`).
- Comparativa de dos periodos o dos categorías.
- [x] Export CSV/GeoJSON de la selección filtrada (`src/lib/exportData.ts` + Sidebar).
- [x] Compartir vista (query string + botón Share; sync `history.replaceState`).
- [x] PWA (`manifest.webmanifest` + `sw.js` + iconos).
- [x] i18n ES/EN (`I18nContext`, toggle en header).
- [x] Accesibilidad: skip link, `aria-*`, focus-visible, roles en header/timeline.
- [x] Tests mínimos: `src/lib/filters.test.ts` (share URL + filtro de años) con Vitest.

---

## Checklist pre-GitHub / Vercel

1. Confirmar que `npm run build` termina sin errores.
2. Probar `dist/` con `npm run preview` y que el JSON carga en Network.
3. `.gitignore` incluye `node_modules`, `dist`, `.env*`.
4. No subir `.env` con keys (no se necesitan).
5. En Vercel: Install = `npm install --legacy-peer-deps`, Build = `npm run build`, Output = `dist`.
6. Probar dark/light, globe/map, un filtro de categoría y un click en punto.

---

## Ideas de impacto alto / esfuerzo medio

1. ~~**Clustering + heatmap en mapa**~~ Hecho: capas conmutables en MapLibre.
2. ~~**Slider temporal + animación**~~ Hecho: play/pause, velocidad 1×/2×/4×, acumulado/solo año, leyenda encima del reproductor.
3. ~~**Capa live USGS/EONET**~~ Hecha: sin clave, caché 10 min, puntos «EN VIVO» en globo y mapa.
4. ~~**Code-split de vistas 3D/2D**~~ Hecho: `React.lazy` + manualChunks; el shell inicial no carga Three.js ni MapLibre.
5. ~~**Query params compartibles**~~ Hecho: vista, años, categorías por código, play/tmode, capas, live y evento seleccionado.

Además (dic 2026): dataset sustituido por la versión limpia y auditada (4.277 eventos) con la sexta categoría «Accidentes industriales/nucleares»; `npm run lint` en verde.

---

*Documento actualizado tras corrección de bugs de rendimiento MapView/GlobeView y limpieza de confetti/deps (dic 2026). Prioridades orientadas a cuentas gratuitas (Vercel Hobby, Carto, USGS, unpkg/jsDelivr).*
