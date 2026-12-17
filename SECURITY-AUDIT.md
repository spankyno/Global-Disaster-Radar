# Auditoría de seguridad — cambios aplicados

| Hallazgo | Cambio |
|---|---|
| Inyección de fórmulas en CSV | `src/lib/exportData.ts`: `neutralizeFormula` antepone `'` a textos que empiezan por `= + - @ \t \r` (+ tests) |
| `wikiLang` en el host del enlace | `src/components/DisasterCard.tsx`: solo `/^[a-z]{2,3}$/`, si no `es` |
| Service worker | `public/sw.js`: solo cachea `/` y solo si `res.ok`; caché `gdr-v4` |
| Refresco forzado sin límite | `src/hooks/useLiveEvents.ts`: enfriamiento de 60 s |
| Cabeceras | `vercel.json`: `object-src 'none'`, `frame-ancestors 'none'`, HSTS, COOP |
| Dependencias de desarrollo | `vitest` ^4.1.12 → `npm audit`: 0 vulnerabilidades |
| `vite --host=0.0.0.0` | Eliminado del script `dev` |
| Higiene | Eliminados `src/src/`, la copia anidada de configuración en `src/`, `metadata.json` y 2 JSON antiguos de `public/assets/aistudio/` |

## Pendiente (fuera del repo)
1. Tracker de analítica (`workers.dev`): idealmente alojarlo en tu dominio o usar `sendBeacon`; añadir rate-limit y comprobación de `Origin` en el Worker.
2. Vercel Firewall: reglas de rate-limit, Attack Challenge Mode si hay picos, límite de gasto.
3. Comprobar en producción que las cabeceras de `vercel.json` se envían (`curl -I`).
