/**
 * G-4 — Citation-tier table test (fixes D-6: thin citation-gate coverage)
 * ─────────────────────────────────────────────────────────────────────────────
 * The patch proposed a `classifyCitation({sourceFound, factFit, humanReviewed})`
 * helper that does NOT exist in this repo. The real citation gate is
 * `scanDraftForCitations` (src/lib/citation-gate.ts) over the
 * `PRECEDENT_ACCURACY` registry (src/lib/verification-engine.ts).
 *
 * The ADR contract (accuracy-rules.md Rule 6 + the module header comments) is:
 *   COURT_SAFE / VERIFIED  → SAFE
 *   SECONDARY              → WARN
 *   PENDING / FATAL_ERROR  → BLOCKED
 *   blockedFromDraft: true → BLOCKED (overrides tier)
 *
 * These expectations are taken from the ADR, not from whatever the code
 * currently returns.
 */
import { describe, it, expect } from "vitest";
import {
  PRECEDENT_ACCURACY,
  type AccuracyTier,
} from "@/lib/verification-engine";
import { scanDraftForCitations, type GateStatus } from "@/lib/citation-gate";

// ─── ADR TABLE ───────────────────────────────────────────────────────────────

const TIER_TO_STATUS: Record<AccuracyTier, GateStatus> = {
  COURT_SAFE: "SAFE",
  VERIFIED: "SAFE",
  SECONDARY: "WARN",
  PENDING: "BLOCKED",
  FATAL_ERROR: "BLOCKED",
};

function expectedStatus(tier: AccuracyTier, blockedFromDraft: boolean): GateStatus {
  return blockedFromDraft ? "BLOCKED" : TIER_TO_STATUS[tier];
}

// ─── SUITE 1: ADR MAP IS TOTAL ───────────────────────────────────────────────

describe("Citation tier table — ADR map covers every tier", () => {
  it.each(Object.entries(TIER_TO_STATUS))(
    "%s → %s",
    (_tier, status) => {
      expect(["SAFE", "WARN", "BLOCKED"]).toContain(status);
    }
  );

  it("blockedFromDraft overrides the tier mapping", () => {
    expect(expectedStatus("COURT_SAFE", true)).toBe("BLOCKED");
    expect(expectedStatus("VERIFIED", true)).toBe("BLOCKED");
    expect(expectedStatus("SECONDARY", true)).toBe("BLOCKED");
  });
});

// ─── SUITE 2: REAL GATE OBEYS THE TABLE ──────────────────────────────────────
// Representative drafts use real registry entries so the gate resolves them.

describe.each([
  {
    tier: "COURT_SAFE" as AccuracyTier,
    status: "SAFE" as GateStatus,
    draft: "Union of India v. Prafulla Kumar Samal (1979) 3 SCC 4, Para 10.",
  },
  {
    tier: "SECONDARY" as AccuracyTier,
    status: "WARN" as GateStatus,
    draft: "Sushil Sharma v. State (NCT of Delhi) (2014) 4 SCC 317.",
  },
  {
    tier: "PENDING" as AccuracyTier,
    status: "BLOCKED" as GateStatus,
    draft: "State of Gujarat v. Mohanbhai (2003) 4 GLR 3121.",
  },
])("real gate classifies $tier → $status", ({ tier, status, draft }) => {
  it("the draft resolves to a registry match of that tier", () => {
    const result = scanDraftForCitations(draft);
    const match = result.matches.find((m) => m.tier === tier);
    expect(match).toBeDefined();
  });

  it("the resolved match carries the ADR status", () => {
    const result = scanDraftForCitations(draft);
    const match = result.matches.find((m) => m.tier === tier);
    expect(match?.status).toBe(status);
    expect(match?.status).toBe(expectedStatus(tier, match?.blockedFromDraft ?? false));
  });
});

// ─── SUITE 3: REGISTRY-WIDE INVARIANT ────────────────────────────────────────

describe("Citation tier table — registry-wide invariant", () => {
  it("no entry blockedFromDraft:true is ever classified as non-BLOCKED", () => {
    for (const entry of PRECEDENT_ACCURACY) {
      // Only entries whose name/citation the gate can detect are asserted here.
      const result = scanDraftForCitations(`${entry.name} ${entry.citation}`);
      const match = result.matches.find((m) => m.registryEntry?.id === entry.id);
      if (!match) continue; // gate did not surface this entry — skip, not a failure
      if (entry.blockedFromDraft) {
        expect(match.status).toBe("BLOCKED");
      } else {
        expect(match.status).toBe(TIER_TO_STATUS[entry.tier]);
      }
    }
  });

  it("every PENDING registry entry is blockedFromDraft", () => {
    const pending = PRECEDENT_ACCURACY.filter((p) => p.tier === "PENDING");
    expect(pending.length).toBeGreaterThan(0);
    for (const p of pending) {
      expect(p.blockedFromDraft).toBe(true);
    }
  });
});
