import { describe, it, expect } from 'vitest';
import { disastersToCsv, neutralizeFormula } from './exportData';
import { DisasterItem } from '../types/disaster';

describe('neutralizeFormula', () => {
  it.each(['=1+1', '+SUM(A1)', '-2+3', '@SUM(A1)', '\tcmd', '\rcmd'])('neutraliza %j', (v) => {
    expect(neutralizeFormula(v)).toBe(`'${v}`);
  });
  it('no toca texto normal', () => {
    expect(neutralizeFormula('Terremoto de Lisboa')).toBe('Terremoto de Lisboa');
  });
});

describe('disastersToCsv', () => {
  it('neutraliza fórmulas en el título pero conserva coordenadas negativas', () => {
    const item = {
      id: 'Q1',
      title: '=HYPERLINK("http://evil.example","x")',
      category: 'Terremotos',
      date: '2020-01-01',
      year: 2020,
      lat: -12.5,
      lon: -77.1,
      deaths: null,
      deathsMin: null,
      deathsMax: null,
      magnitude: null,
      approxLocation: false,
      wikiTitle: null,
      wikiLang: null
    } as unknown as DisasterItem;
    const row = disastersToCsv([item]).split('\n')[1];
    expect(row).toContain(`"'=HYPERLINK(""http://evil.example"",""x"")"`);
    expect(row).toContain(',-12.5,-77.1,');
  });
});
