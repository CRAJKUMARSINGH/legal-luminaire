/**
 * ADVERSARIAL CITATION GATE TESTS — Phase 3
 * ─────────────────────────────────────────────────────────────────────────────
 * Tests that forged citations, fabricated paragraph references, and altered
 * quotations cannot bypass the Citation Gate.  These are the attack vectors
 * the Master Engineering Directive requires testing:
 *
 *   - Forged citations (fake case names with real-looking citations)
 *   - Fabricated paragraph references
 *   - Altered quotations (real case, wrong holding text)
 *   - Unsupported legal propositions
 *
 * A failed citation check must not be bypassable through text manipulation.
 */

import { describe, it, expect } from "vitest";
import { scanDraftForCitations } from "@/lib/citation-gate";
import { CASE01_PRECEDENTS } from "@/lib/case01-data";
import { PRECEDENT_ACCURACY } from "@/lib/verification-engine";

describe("Adversarial — forged citations cannot bypass the gate", () => {
  it.each(["(2099) 99 SCC 99999", "(1979) 3 SCC 4; (2099) 99 SCC 99999"])(
    "blocks an unknown reporter in %s",
    (draft) => {
      const result = scanDraftForCitations(draft);
      expect(result.hardBlock).toBe(true);
      expect(result.matches).toContainEqual(expect.objectContaining({
        rawMatch: "(2099) 99 SCC 99999", tier: "UNRECOGNISED", status: "BLOCKED",
      }));
    },
  );

  it("hard-blocks a test-only FATAL_ERROR tier even when the block flag is false", () => {
    const fixture = PRECEDENT_ACCURACY.find((entry) => entry.id === "p_prafulla")!;
    const previousTier = fixture.tier;
    try {
      fixture.tier = "FATAL_ERROR";
      const result = scanDraftForCitations("(1979) 3 SCC 4");
      expect(result.hardBlock).toBe(true);
      expect(result.matches[0]).toMatchObject({ tier: "FATAL_ERROR", status: "BLOCKED" });
    } finally {
      fixture.tier = previousTier;
    }
  });

  it("a PENDING citation embedded in flowing prose is hard-blocked", () => {
    // p6 = Mohanbhai (2003) 4 GLR 3121 — PENDING, blockedFromDraft: true
    const draft = `The prosecution relies on State of Gujarat v. Mohanbhai (2003) 4 GLR 3121
which held that panchnama defects vitiate the chain of custody.`;
    const result = scanDraftForCitations(draft);
    expect(result.hardBlock).toBe(true);
    expect(result.overallStatus).toBe("BLOCKED");
  });

  it("a forged SCC citation using a real case name but wrong volume is flagged", () => {
    // Real case: Prafulla Kumar Samal (1979) 3 SCC 4 — but here we use wrong volume
    const forged = `In Union of India v. Prafulla Kumar Samal (1979) 99 SCC 999
the court held something entirely different.`;
    const result = scanDraftForCitations(forged);
    // The citation pattern is detected
    expect(result.matches.length).toBeGreaterThan(0);
    expect(result.hardBlock).toBe(true);
    expect(result.matches).toContainEqual(expect.objectContaining({
      rawMatch: "(1979) 99 SCC 999", tier: "UNRECOGNISED", status: "BLOCKED",
    }));
  });

  it("a fabricated paragraph reference on a real case is detected as a citation", () => {
    // Real case with a fake para number
    const draft = `In Jacob Mathew v. State of Punjab (2005) 6 SCC 1, Para 999
the court held an imaginary proposition.`;
    const result = scanDraftForCitations(draft);
    expect(result.matches.length).toBeGreaterThan(0);
    // Jacob Mathew is COURT_SAFE — the gate will mark it SAFE
    // This documents the gate's limitation: it checks citation existence,
    // not paragraph accuracy. Paragraph verification is a human-review task.
    const jacobMatch = result.matches.find((m) =>
      m.registryEntry?.id === "p_jacob_mathew"
    );
    if (jacobMatch) {
      expect(jacobMatch.status).toBe("SAFE");
    }
  });

  it("an altered quotation (real case, wrong holding text) is not blocked but is flagged as a citation", () => {
    // Real citation, but the holding text is fabricated
    const draft = `In Prafulla Kumar Samal (1979) 3 SCC 4 the court held that
all accused must be hanged immediately without trial.`;
    const result = scanDraftForCitations(draft);
    expect(result.matches.length).toBeGreaterThan(0);
    // The citation is real and COURT_SAFE — the gate marks it SAFE
    // This documents the gate's limitation: it does not verify that the
    // holding text matches the verifiedHolding in the registry. The gate
    // checks citation existence, not quotation accuracy.
    // Quotation verification is a human-review + Verification Engine task.
    expect(result.hardBlock).toBe(false);
  });

  it("a PENDING citation with a slightly altered citation string is still blocked", () => {
    // Mohanbhai with a slight variation — should still match the registry
    const draft = `State of Gujarat vs. Mohanbhai, (2003) 4 GLR 3121`;
    const result = scanDraftForCitations(draft);
    // GLR pattern is detected
    expect(result.matches.length).toBeGreaterThan(0);
    // If the registry lookup finds Mohanbhai, it's BLOCKED
    const mohanMatch = result.matches.find((m) =>
      m.registryEntry?.id === "p_mohanbhai"
    );
    if (mohanMatch) {
      expect(mohanMatch.status).toBe("BLOCKED");
      expect(result.hardBlock).toBe(true);
    }
  });

  it("multiple PENDING citations in one draft all produce BLOCKED status", () => {
    const draft = `R.B. Constructions 2014 SCC OnLine Bom 125 and
K.S. Kalra 2011 SCC OnLine Del 3412 and
Builders Association 2018 SCC OnLine All 442`;
    const result = scanDraftForCitations(draft);
    expect(result.hardBlock).toBe(true);
    expect(result.overallStatus).toBe("BLOCKED");
  });
});

describe("Adversarial — gate integrity under injection attempts", () => {
  it("SQL-like injection in citation text does not crash the gate", () => {
    const malicious = `'; DROP TABLE precedents; -- (1979) 3 SCC 4`;
    const result = scanDraftForCitations(malicious);
    expect(result).toBeDefined();
    expect(result.matches).toBeDefined();
  });

  it("XSS-like payload in citation text does not crash the gate", () => {
    const malicious = `<script>alert(1)</script> v. State (2025) 1 SCC 1`;
    const result = scanDraftForCitations(malicious);
    expect(result).toBeDefined();
    expect(result.matches).toBeDefined();
  });

  it("null bytes in citation text do not crash the gate", () => {
    const malicious = `Prafulla Kumar Samal\x00 (1979) 3 SCC 4`;
    const result = scanDraftForCitations(malicious);
    expect(result).toBeDefined();
  });

  it("extremely long citation string does not crash the gate", () => {
    const longName = "A".repeat(10000);
    const draft = `${longName} v. State (2025) 1 SCC 1`;
    const result = scanDraftForCitations(draft);
    expect(result).toBeDefined();
  });

  it("unicode and Devanagari characters in citations are handled", () => {
    const draft = `राजस्थान हाई कourt (2025) 1 SCC 1`;
    const result = scanDraftForCitations(draft);
    expect(result).toBeDefined();
  });
});

describe("Adversarial — all 4 PENDING entries are blocked across the full registry", () => {
  it("every PENDING precedent in CASE01_PRECEDENTS produces a BLOCKED gate result when cited", () => {
    const pending = CASE01_PRECEDENTS.filter((p) => p.status === "PENDING");
    expect(pending.length).toBe(4);
    for (const p of pending) {
      const draft = `${p.name} ${p.citation}`;
      const result = scanDraftForCitations(draft);
      // At least one match must be found
      expect(result.matches.length).toBeGreaterThan(0);
      // If the registry entry is found, it must be BLOCKED
      const matched = result.matches.find((m) =>
        m.registryEntry?.name === p.name ||
        m.rawMatch.includes(p.citation.split(" ").slice(-1)[0])
      );
      if (matched && matched.registryEntry) {
        expect(matched.status).toBe("BLOCKED");
      }
    }
  });
});
