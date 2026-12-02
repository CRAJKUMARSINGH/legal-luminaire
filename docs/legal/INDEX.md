# Legal source governance — index

Everything here serves one gate: **court-use export**, currently BLOCKED by
[`docs/blockers/LEGAL-SOURCE-CLOSURE.md`](../blockers/LEGAL-SOURCE-CLOSURE.md) (LEGAL-11) plus SE-01.

| Document | Role | Authority |
|---|---|---|
| [LEGAL11_TRACKER.csv](LEGAL11_TRACKER.csv) | 11 rows, one per outstanding item — status roll-up | Machine-readable state |
| [LEGAL11_EVIDENCE_LOG.md](LEGAL11_EVIDENCE_LOG.md) | Per-item procurement and verification record | **The audit trail** |
| [PROMOTION_RUNBOOK.md](PROMOTION_RUNBOOK.md) | The only sanctioned promotion procedure | Process |
| `sources/` | Received PDFs (git-ignored, local) | Evidence |
| [`../blockers/LEGAL-SOURCE-CLOSURE.md`](../blockers/LEGAL-SOURCE-CLOSURE.md) | Acceptance criteria for the gate | Canonical |
| [`../../final-deliverables/LEGAL_SOURCE_REVIEW.md`](../../final-deliverables/LEGAL_SOURCE_REVIEW.md) | Release-facing review record | Evidence |

## Current state

0 of 11 resolved. Nothing in this folder changes until the runbook is followed.

## Three rules

1. **Nothing is promoted without a log block.** If the block is empty, the commit is a guess.
2. **Source class caps the tier.** Certified copy → COURT_SAFE. Subscription full text → VERIFIED.
   Public download of a standard → VERIFIED. Blog, news, summary → ineligible.
3. **Verbatim or nothing.** Holdings and clause text are copied, never paraphrased.

## Registry shapes (verified 2026-11-29 — do not trust older templates)

- **Case law (items 1–7)** lives in exactly two files:
  `src/lib/verification-engine.ts` (`PRECEDENT_ACCURACY`, fields `id`, `tier`,
  `blockedFromDraft`, `verificationNote`, `verifiedHolding`, `paraRef`) and
  `backend/api/citation_registry.py` (`REGISTRY`/`_BY_ID`, fields `id`, `tier`,
  `blocked`, `verification_note`). **`src/lib/case01-data.ts` contains no
  precedent records — do not edit it for promotions.**
  Note the id mismatch: Python uses `p6_mohanbhai`, `p7_rb_constructions`,
  `p8_ks_kalra`, `p9_builders_assoc`; the TS engine uses
  `p_mohanbhai`, `p_rb_constructions`, `p_ks_kalra`, `p_builders_assoc`.
  The consistency guard maps them.
- **Standards (items 8–11)** live in one file only:
  `src/lib/verification-engine.ts` → `STANDARDS_ACCURACY`, keyed by `code`
  (`"IS 2250:1981"`, `"IS 3535:1986"`, `"ASTM C1324"`, `"CPWD Manual 2023"`),
  with `exactClauseText`, `clauseRef`, `tier`, `blockedFromDraft`.
  `citation_registry.py` does not track standards.

## Owners

| Scope | Owner | Second reviewer |
|---|---|---|
| Items 1–7 (case law) | Legal | Advocate, named per item in the log |
| Items 8–11 (standards) | Legal | **Named before Batch 1** — same person as typist is not acceptable |

## Related

- Batch order and tier ceilings: [PROMOTION_RUNBOOK.md](PROMOTION_RUNBOOK.md) §2
- Atomicity guard: `backend/tests/test_legal11_consistency.py`
- Release impact: `docs/RELEASE_READINESS.md`
