import { z } from "zod";

export type CaseFile = {
  name: string;
  size: number;
  type: string;
  /** Annexure number for bundled case documents (Infra Arbitration filings) */
  annexure?: string;
  /** ISO timestamp of upload (multi-case-store schema extension), optional for back-compat. */
  uploadedAt?: string;
};

/** Structured arbitration claim row (Fact-Fit Gate — Claim Matrix).
 *  Used by CaseRecord.claims[] and rendered in InfraArbClaimPage.
 *  All monetary amounts are display strings (e.g. "₹19.84 Cr"). */
export type CaseClaimRecord = {
  id: string;
  title: string;
  amount: string;
  evidence: string;
  facts: string;
  /** VERIFIED = filed-ready, SECONDARY = supporting, PENDING = blockedFromDraft */
  status: "VERIFIED" | "SECONDARY" | "PENDING";
  factFitScore: number;
  /** Contract / GCC / FIDIC clauses this claim relies on */
  clauses?: string[];
};

/** Party to a case — from live app schema */
export type CaseParty = {
  id?: string;
  name: string;
  role: "accused" | "complainant" | "petitioner" | "respondent" | "witness" | "other";
  address?: string;
  lawyer?: string;
};

/** Verified citation entry — from live app schema */
export type CaseCitation = {
  id?: string;
  caseName: string;
  citation: string;
  court: string;
  year?: string;
  holding?: string;
  status: "COURT_SAFE" | "VERIFIED" | "SECONDARY" | "PENDING" | "FATAL_ERROR";
  sourceUrl?: string;
  blockedFromDraft?: boolean;
};

export type CaseRecord = {
  id: string;
  title: string;
  court: string;
  caseNo: string;
  brief: string;
  createdAt: string;
  files: CaseFile[];

  // Existing extended fields
  case_type?: "bail" | "discharge" | "writ" | "notice-reply" | "appeal" | "revision" | "other";
  status?: string;                     // case status (active, archived, draft)
  filing_date?: string;                // ISO date string
  charges?: string | string[];         // supports both old string and new array format
  parties?: CaseParty[];               // structured party list
  citations?: CaseCitation[];          // verified citations attached to case
  forensic_grounding?: Array<{ code: string; title: string; keywords: string[]; violations: string[] }>;
  documents?: Array<{ id: string; name: string; type: string; status: string; size: number; uploadedAt: string; description?: string }>;
  caseLaw?: Array<{ case: string; court: string; useForDefence: string; status: string; action: string; citation?: string; holding?: string; fitScore?: number }>;
  timeline?: Array<{ id: number; title: string; description: string; status: string; note?: string; date?: string; grounding?: string }>;
  strategy?: Array<{ id: string; title: string; description: string; status: string; priority: string }>;
  standards?: Array<{ code: string; title: string; applicability: string; keyClause: string; violation: string; sourceUrl?: string; confidence: string; /** UI-friendly alias of keyClause for Standards panel rendering */ clause?: string; }>;
  review_status?: "DRAFT" | "SUBMITTED" | "APPROVED";
  assigned_to?: string;
  accused_names?: string[];
  metadata?: {
    category: string;
    complexity: string;
    estimatedDuration: string;
    requiredResources: string[];
  };
  collisions?: Array<{
    id: string;
    type: string;
    description: string;
    evidence_a: string;
    evidence_b: string;
    target_event_id?: number;
    severity: string;
  }>;

  /** True for SYNTHETIC / DEMO records — UI must show a persistent demo badge. */
  isDemo?: boolean;
  /** Demo catalogue id (e.g. "TC-01") this record was built from, if any. */
  sourceDemoId?: string;
  /** Relief sought — one clause per entry, in filing order. */
  prayerClauses?: string[];
  /** Verification blocks: what was checked, its tier and evidence. Never hide these in the UI. */
  verificationBlocks?: Array<{
    id: string;
    claim: string;
    status: "VERIFIED" | "SECONDARY" | "PENDING" | "COURT_SAFE" | "FATAL_ERROR";
    evidence: string;
    blockedFromDraft?: boolean;
  }>;

  /** Next listed hearing date (ISO `YYYY-MM-DD`). Empty/omitted = none scheduled. */
  nextHearing?: string;

  // ── Infrastructure Arbitration extension (TC-22 .. TC-26) ──────────────
  /** Claimant / Contractor legal name (e.g. "M/s. BuildWell Projects Pvt. Ltd.") */
  contractor?: string;
  /** Respondent / Employer / Authority legal name (e.g. "Rajasthan Medical Services Corporation Ltd.") */
  employer?: string;
  /** Original contract value as display string (e.g. "₹48.75 Cr") */
  contractValue?: string;
  /** Total claim as display string (e.g. "₹19.84 Cr") */
  totalClaim?: string;
  /** Expected / awarded amount as display string (e.g. "₹17.86 Cr") */
  expectedAward?: string;
  /** Work Order date — ISO string or display format for Sec 11(6) header */
  workOrderDate?: string;
  /** Full English claim statement / affidavit text (Claim tab → "en") */
  claimStatementEn?: string;
  /** Full Hindi claim statement / दावा कथन (Claim tab → "hi") */
  claimStatementHi?: string;
  /** Claim Matrix rows — Fact-Fit Gate */
  claims?: CaseClaimRecord[];
};

// v2: records live inside a versioned envelope. v1 was a bare, unvalidated
// array — one malformed record replaced the entire matter list with the default
// case, silently, and there was no way to tell an old store from a new one.
const KEY = "ll.cases.v2";
const LEGACY_KEY = "legal_luminaire_cases_v1";
const QUARANTINE = "ll.cases.quarantine";
const VERSION = 2;
const SELECTED_KEY = "legal_luminaire_selected_case_v1";

export const DEFAULT_CASE_ID = "case-01";

export const defaultCase: CaseRecord = {
  id: DEFAULT_CASE_ID,
  title: "Special Session Case 1/2025 - Hemraj Vardar",
  court: "Special Session Judge (PC Act), Udaipur, Rajasthan",
  caseNo: "1/2025",
  brief: "Stadium outer wall partial collapse; prosecution relies on mortar forensic failure; defence alleges rain-time sampling, no representative, no chain-of-custody.",
  createdAt: new Date().toISOString(),
  files: [],
  case_type: "discharge",
  filing_date: "2025-01-01",
  charges: ["IPC 304A", "PC Act §13(1)(d)", "IPC 120B"],
  parties: [
    { name: "Hemraj Vardar", role: "accused", lawyer: "Defence Counsel" },
    { name: "State of Rajasthan", role: "complainant" },
  ],
  citations: [],
  nextHearing: "2026-11-12",
};

/** Normalise charges to always return a string array */
export function getChargesArray(record: CaseRecord): string[] {
  if (!record.charges) return [];
  if (Array.isArray(record.charges)) return record.charges;
  return [record.charges];
}

/** Minimal invariants every stored record must satisfy. `looseObject` keeps the
 *  rest of the rich CaseRecord shape untouched, so a valid record round-trips. */
const CaseRecordSchema = z.looseObject({
  id: z.string().min(1),
  title: z.string().min(1),
  createdAt: z.string().datetime().catch(() => new Date().toISOString()),
  files: z.array(z.unknown()).default([]),
  caseLaw: z.array(z.unknown()).default([]),
  timeline: z.array(z.unknown()).default([]),
  citations: z.array(z.unknown()).default([]),
  charges: z.union([z.string(), z.array(z.string())]).optional(),
});

export type CaseLoadReport = {
  loaded: CaseRecord[];
  dropped: { id: string; reason: string }[];
};

/** Set when the stored envelope is from a *newer* build — never write over it. */
let readOnly = false;
export const isReadOnly = () => readOnly;

function quarantine(raw: string, reason: string) {
  try {
    localStorage.setItem(QUARANTINE, JSON.stringify({ at: new Date().toISOString(), reason, raw }));
  } catch {
    /* quarantine is best-effort — never let it break the load */
  }
}

function repair(r: Record<string, unknown>): Record<string, unknown> {
  const out = { ...r };
  if (typeof out.charges === "string") out.charges = [out.charges];
  if (Array.isArray(out.caseLaw)) {
    out.caseLaw = out.caseLaw.filter(
      (c) => c && typeof c === "object" && typeof (c as { status?: unknown }).status === "string",
    );
  }
  return out;
}

export function loadCasesWithReport(): CaseLoadReport {
  const legacy = localStorage.getItem(LEGACY_KEY);
  const raw = localStorage.getItem(KEY) ?? legacy;
  if (!raw) return { loaded: [], dropped: [] };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    quarantine(raw, "invalid JSON");
    return { loaded: [], dropped: [] };
  }

  // v1 was a bare array; anything object-shaped is an envelope.
  const envelope = Array.isArray(parsed)
    ? { v: VERSION, cases: parsed as unknown[] }
    : (parsed as { v?: number; cases?: unknown[] });
  const version = envelope.v ?? 1;

  if (version > VERSION) {
    // A newer build wrote this store — do not overwrite it.
    readOnly = true;
    quarantine(raw, `store v${version} is newer than v${VERSION}`);
    return { loaded: [], dropped: [] };
  }
  readOnly = false;

  const loaded: CaseRecord[] = [];
  const dropped: { id: string; reason: string }[] = [];

  for (const candidate of envelope.cases ?? []) {
    const fixed =
      candidate && typeof candidate === "object"
        ? repair(candidate as Record<string, unknown>)
        : candidate;
    const result = CaseRecordSchema.safeParse(fixed);
    if (result.success) loaded.push(result.data as unknown as CaseRecord);
    else
      dropped.push({
        id: (() => {
          const rawId = (candidate as { id?: unknown })?.id;
          return typeof rawId === "string" && rawId ? rawId : "unknown";
        })(),
        reason: result.error.issues[0]?.message ?? "schema mismatch",
      });
  }

  if (dropped.length) quarantine(raw, `dropped ${dropped.length} record(s)`);

  // Migrate the legacy bare array to the v2 envelope once, on first read.
  if (legacy && !localStorage.getItem(KEY) && loaded.length) {
    localStorage.setItem(KEY, JSON.stringify({ v: VERSION, cases: loaded }));
    localStorage.removeItem(LEGACY_KEY);
  }

  return { loaded, dropped };
}

/** Seed key — bump version to force re-seed when new cases are added */
const SEED_KEY = "legal_luminaire_seeded_v3";

export function loadCases(): CaseRecord[] {
  const { loaded } = loadCasesWithReport();
  return loaded.length === 0 ? [defaultCase] : loaded;
}

export function markSeeded() {
  localStorage.setItem(SEED_KEY, "1");
}

export function isSeeded(): boolean {
  return !!localStorage.getItem(SEED_KEY);
}

export function saveCases(cases: CaseRecord[]) {
  if (readOnly) throw new Error("Case data is from a newer build. Reload before saving.");
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: VERSION, cases }));
    return;
  } catch (err) {
    if (!(err instanceof DOMException) || err.name !== "QuotaExceededError") throw err;
  }
  // Browser storage is full — drop file payloads on non-demo records, retry once.
  const slim = cases.map((c) => (c.isDemo ? c : { ...c, files: [] }));
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: VERSION, cases: slim }));
  } catch {
    throw new Error("Browser storage is full — export a case, then delete one to continue.");
  }
}

export function loadSelectedCaseId(): string {
  return localStorage.getItem(SELECTED_KEY) || DEFAULT_CASE_ID;
}

export function saveSelectedCaseId(caseId: string) {
  localStorage.setItem(SELECTED_KEY, caseId);
}

export function slugifyCase(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || `case-${Date.now()}`
  );
}

export function mergeIncomingCases(local: CaseRecord[], incoming: any[]): CaseRecord[] {
  const result = [...local];
  const localIds = new Set(local.map((c) => c.id));
  for (const item of incoming) {
    if (item && typeof item === "object" && item.id && !localIds.has(item.id)) {
      result.push(item as CaseRecord);
      localIds.add(item.id);
    }
  }
  return result;
}

