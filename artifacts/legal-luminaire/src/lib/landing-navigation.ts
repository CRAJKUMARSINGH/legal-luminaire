export type LandingTool = 'safe-draft' | 'chronology' | 'deadlines' | 'citation-graph';

export function landingToolHref(
  tool: LandingTool,
  selectedCaseId: string | null | undefined,
  cases: readonly { id: string }[],
): string {
  const id = selectedCaseId?.trim();
  if (!id || !cases.some((entry) => entry.id === id)) return '/cases';
  return `/case/${encodeURIComponent(id)}/${tool}`;
}

export function showLandingCitationGraph(flags: {
  enableCitationGraph: boolean;
  enableCitationExtraction: boolean;
}): boolean {
  return flags.enableCitationGraph || flags.enableCitationExtraction;
}
