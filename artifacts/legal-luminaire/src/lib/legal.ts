/**
 * Legal Luminaire — Brief Drafting Domain Types and Pure Functions
 *
 * Ported from the Lovable project (CODE JUNCTION/legal-luminaire-brief-features.md).
 * Stack-agnostic — no React, no router. Safe to import in workers and tests.
 *
 * Key design rule (preserved from source):
 *   Court-ready export is BLOCKED while any source tier is PENDING.
 *   This is the same contract as citation-gate.ts for draft exports.
 */

export const STAGES = [
  { id: "notice",    en: "Pre-litigation / Notice", hi: "पूर्व-वाद / नोटिस" },
  { id: "fir",       en: "FIR / Complaint",          hi: "प्राथमिकी / परिवाद" },
  { id: "bail",      en: "Bail",                      hi: "जमानत" },
  { id: "charge",    en: "Charge / Discharge",        hi: "आरोप / उन्मोचन" },
  { id: "trial",     en: "Trial / Evidence",          hi: "विचारण / साक्ष्य" },
  { id: "arguments", en: "Arguments",                 hi: "बहस" },
  { id: "judgment",  en: "Judgment",                  hi: "निर्णय" },
  { id: "appeal",    en: "Appeal",                    hi: "अपील" },
] as const;
export type StageId = (typeof STAGES)[number]["id"];

export const MATTER_TYPES = [
  { id: "criminal",    en: "Criminal",    hi: "आपराधिक" },
  { id: "writ",        en: "Writ",        hi: "रिट" },
  { id: "arbitration", en: "Arbitration", hi: "मध्यस्थता" },
  { id: "civil",       en: "Civil",       hi: "दीवानी" },
] as const;
export type MatterType = (typeof MATTER_TYPES)[number]["id"];

export const TIERS = ["COURT_SAFE", "VERIFIED", "SECONDARY", "PENDING"] as const;
export type Tier = (typeof TIERS)[number];

export const SOURCE_TYPES = ["Statute", "Precedent", "Rule", "Standard"] as const;
export type SourceType = (typeof SOURCE_TYPES)[number];

export interface LegalSource {
  id: string;
  citation: string;
  type: SourceType;
  tier: Tier;
  note?: string;
}

export interface ExamplePair {
  id: string;
  title: string;
  stage: StageId;
  matter: MatterType;
  input: string;
  output: string;
  seeded?: boolean;
}

// ── Gate functions ─────────────────────────────────────────────────────────

/** Court-ready export is allowed only when no source is PENDING. */
export function isCourtReady(sources: LegalSource[]): boolean {
  return !sources.some((s) => s.tier === "PENDING");
}

export function pendingSources(sources: LegalSource[]): LegalSource[] {
  return sources.filter((s) => s.tier === "PENDING");
}

// ── Markdown builders ──────────────────────────────────────────────────────

export function sourcesTable(sources: LegalSource[]): string {
  if (!sources.length) return "_No sources labelled._";
  const rows = sources.map(
    (s, i) =>
      `| ${i + 1} | ${s.citation.replace(/\|/g, "/")} | ${s.type} | ${s.tier} | ${(s.note ?? "").replace(/\|/g, "/")} |`,
  );
  return ["| # | Source | Type | Tier | Note |", "|---|---|---|---|---|", ...rows].join("\n");
}

export function buildBriefMarkdown(args: {
  title: string;
  stage: StageId;
  matter: MatterType;
  facts: string;
  draft: string;
  sources: LegalSource[];
  courtReady: boolean;
}): string {
  const stage = STAGES.find((s) => s.id === args.stage);
  const matter = MATTER_TYPES.find((m) => m.id === args.matter);
  const status = args.courtReady
    ? "COURT-READY (no PENDING sources)"
    : "DRAFT — NOT FOR FILING";
  return `# ${args.title || "Legal Brief"}

- **Status:** ${status}
- **Matter type:** ${matter?.en ?? args.matter}
- **Case stage:** ${stage?.en ?? args.stage}
- **Generated:** ${new Date().toISOString()}

## Case facts

${args.facts.trim() || "_None provided._"}

## Draft

${args.draft.trim() || "_No draft yet._"}

## Legal sources (labelled)

${sourcesTable(args.sources)}
`;
}

export function buildExamplesMarkdown(pairs: ExamplePair[]): string {
  return (
    `# Paired Examples (${pairs.length})\n\n` +
    pairs
      .map(
        (p) =>
          `---\n\n## ${p.title}\n\n` +
          `- Stage: ${STAGES.find((s) => s.id === p.stage)?.en}\n` +
          `- Matter: ${p.matter}\n\n` +
          `### Input facts\n\n${p.input.trim()}\n\n` +
          `### Expected output\n\n${p.output.trim()}\n`,
      )
      .join("\n")
  );
}

// ── Browser utility — download a markdown file ─────────────────────────────

export function downloadMarkdown(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
