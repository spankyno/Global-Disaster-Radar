import { describe, it, expect } from 'vitest';
import { parseUsgs, parseEonet } from './liveEvents';

describe('parseUsgs', () => {
  it('convierte el GeoJSON de USGS a DisasterItem en vivo', () => {
    const out = parseUsgs({
      features: [
        {
          id: 'us7000test',
          properties: {
            mag: 5.4,
            place: '10km S of Somewhere',
            time: Date.UTC(2026, 11, 14, 10, 0, 0),
            url: 'https://earthquake.usgs.gov/earthquakes/eventpage/us7000test'
          },
          geometry: { coordinates: [-3.7, 40.4, 10] }
        }
      ]
    });
    expect(out).toHaveLength(1);
    expect(out[0].category).toBe('Terremotos');
    expect(out[0].isLive).toBe(true);
    expect(out[0].sourceName).toBe('USGS');
    expect(out[0].magnitude).toBe('5.4');
    expect(out[0].lat).toBe(40.4);
    expect(out[0].lon).toBe(-3.7);
  });
});

describe('parseEonet', () => {
  it('mapea categorías EONET y usa la última geometría puntual', () => {
    const out = parseEonet({
      events: [
        {
          id: 'EONET_1',
          title: 'Wildfire X',
          link: 'https://eonet.gsfc.nasa.gov/api/v3/events/EONET_1',
          categories: [{ id: 'wildfires' }],
          geometry: [
            { date: '2026-12-10T00:00:00Z', type: 'Point', coordinates: [0, 0] },
            { date: '2026-12-13T00:00:00Z', type: 'Point', coordinates: [2, 41] }
          ]
        },
        {
          id: 'EONET_2',
          title: 'Iceberg',
          link: 'https://example.org',
          categories: [{ id: 'seaLakeIce' }],
          geometry: [{ date: '2026-12-13T00:00:00Z', type: 'Point', coordinates: [0, -70] }]
        }
      ]
    });
    expect(out).toHaveLength(1);
    expect(out[0].category).toBe('Incendios');
    expect(out[0].lat).toBe(41);
    expect(out[0].sourceName).toBe('NASA EONET');
  });
});

describe('safeSourceUrl', () => {
  it('acepta solo https de USGS/EONET', async () => {
    const { safeSourceUrl } = await import('./liveEvents');
    expect(safeSourceUrl('https://earthquake.usgs.gov/earthquakes/eventpage/x')).toContain('usgs.gov');
    expect(safeSourceUrl('https://eonet.gsfc.nasa.gov/api/v3/events/E1')).toContain('nasa.gov');
    expect(safeSourceUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeSourceUrl('http://earthquake.usgs.gov/x')).toBeUndefined();
    expect(safeSourceUrl('https://evil.example/x')).toBeUndefined();
    expect(safeSourceUrl(undefined)).toBeUndefined();
  });
});
