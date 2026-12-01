import { describe, expect, it } from 'vitest';
import { landingToolHref, showLandingCitationGraph } from '../lib/landing-navigation';

describe('Landing navigation', () => {
  it('uses a case that actually exists for every case-scoped tool', () => {
    for (const tool of ['safe-draft', 'chronology', 'deadlines', 'citation-graph'] as const) {
      expect(landingToolHref(tool, 'case-01', [{ id: 'case-01' }])).toBe(`/case/case-01/${tool}`);
    }
  });
  it('sends an empty selection to the case selector', () => {
    expect(landingToolHref('safe-draft', undefined, [])).toBe('/cases');
    expect(landingToolHref('safe-draft', ' ', [])).toBe('/cases');
  });
  it('rejects a stale or unknown case identifier', () => {
    expect(landingToolHref('deadlines', 'missing', [{ id: 'case-01' }])).toBe('/cases');
  });
  it('encodes identifiers rather than allowing path injection', () => {
    expect(landingToolHref('chronology', 'case/02', [{ id: 'case/02' }])).toBe('/case/case%2F02/chronology');
  });
  it('hides the graph when both route flags are off', () => {
    expect(showLandingCitationGraph({ enableCitationGraph: false, enableCitationExtraction: false })).toBe(false);
  });
  it('matches either flag that enables the repository graph route', () => {
    expect(showLandingCitationGraph({ enableCitationGraph: true, enableCitationExtraction: false })).toBe(true);
    expect(showLandingCitationGraph({ enableCitationGraph: false, enableCitationExtraction: true })).toBe(true);
  });
});
