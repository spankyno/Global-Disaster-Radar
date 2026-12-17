import { DisasterItem } from '../types/disaster';

const CSV_HEADERS = [
  'id',
  'title',
  'category',
  'date',
  'year',
  'lat',
  'lon',
  'deaths',
  'deathsMin',
  'deathsMax',
  'magnitude',
  'approxLocation',
  'wikiTitle',
  'wikiLang'
] as const;

/**
 * Neutraliza la inyección de fórmulas (CSV injection): Excel/Sheets ejecutan celdas de
 * texto que empiezan por = + - @ (o tab/CR). Solo se aplica a cadenas, no a números
 * (un -3.2 de longitud sigue siendo un número válido).
 */
export function neutralizeFormula(value: string): string {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}

function escapeCsv(value: string | number | boolean | null | undefined): string {
  if (value == null) return '';
  const s = typeof value === 'string' ? neutralizeFormula(value) : String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** CSV of the current filtered selection */
export function disastersToCsv(items: DisasterItem[]): string {
  const lines = [CSV_HEADERS.join(',')];
  for (const d of items) {
    lines.push(
      [
        d.id,
        d.title,
        d.category,
        d.date,
        d.year,
        d.lat,
        d.lon,
        d.deaths,
        d.deathsMin,
        d.deathsMax,
        d.magnitude,
        d.approxLocation,
        d.wikiTitle,
        d.wikiLang
      ]
        .map(escapeCsv)
        .join(',')
    );
  }
  return lines.join('\n');
}

/** GeoJSON FeatureCollection of the current filtered selection */
export function disastersToGeoJSON(items: DisasterItem[]): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: items.map((d) => ({
      type: 'Feature' as const,
      geometry: {
        type: 'Point' as const,
        coordinates: [d.lon, d.lat]
      },
      properties: {
        id: d.id,
        title: d.title,
        category: d.category,
        date: d.date,
        year: d.year,
        deaths: d.deaths,
        magnitude: d.magnitude,
        approxLocation: d.approxLocation,
        wikiTitle: d.wikiTitle,
        wikiLang: d.wikiLang
      }
    }))
  };
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadFilteredCsv(items: DisasterItem[], basename = 'disasters-filtered') {
  const csv = disastersToCsv(items);
  triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `${basename}.csv`);
}

export function downloadFilteredGeoJSON(
  items: DisasterItem[],
  basename = 'disasters-filtered'
) {
  const geo = disastersToGeoJSON(items);
  triggerDownload(
    new Blob([JSON.stringify(geo, null, 2)], { type: 'application/geo+json' }),
    `${basename}.geojson`
  );
}
