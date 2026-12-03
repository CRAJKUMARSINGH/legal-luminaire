# Legal Luminaire — Documentation Index

Searchable index of retained documentation, active evidence, specifications,
legal-source records, and rollback procedures.

- Generated: 2026-11-21
- Baseline commit: `c8f91cb`

> **Retention rule.** Keep documentation only when it serves an active functional
> purpose: CI/build/runtime consumers, canonical indexes, current release decisions,
> or current security, legal, citation, and deployment controls. Stale result
> snapshots and generated bundles are removed when superseded.

---

## How to search

```bash
# Everything mentioning a term (docs + evidence + specs)
rg -i "citation gate" docs/ artifacts/audit artifacts/final artifacts/reports \
   artifacts/self-assessment artifacts/legal artifacts/demo-outputs \
   .trae

# Find an ADR
rg -l "ADR-009" docs/adr

# Find release / security evidence
rg -il "rollback|security|release" docs/blockers

# Windows PowerShell equivalent (no ripgrep)
Get-ChildItem docs -Recurse -Include *.md |
  Select-String -Pattern "citation gate" -List
```

---

## 1. Canonical instructions (authoritative — do not contradict)

| Path | Role | Status |
|---|---|---|
| [docs/DEVELOPER_GUIDE.md](DEVELOPER_GUIDE.md) | Developer onboarding & conventions | Canonical |
| [docs/USER_MANUAL.md](USER_MANUAL.md) | End-user manual | Canonical |
| [docs/INDEX.md](INDEX.md) | Existing docs entry point | Canonical |
| [docs/CACHE_HYGIENE.md](CACHE_HYGIENE.md) | Build/cache hygiene rules | Canonical |
| [docs/FEATURE_FLAGS_REFERENCE.md](FEATURE_FLAGS_REFERENCE.md) | Feature-flag reference | Canonical |
| [docs/accuracy-governance/ACCURACY_RULES.md](accuracy-governance/ACCURACY_RULES.md) | Accuracy governance rules | Canonical |

## 2. Architecture Decision Records (ADRs)

| ADR | Title | Status |
|---|---|---|
| [ADR-001](adr/ADR-001-accuracy-first-architecture.md) | Accuracy-first architecture | Accepted |
| [ADR-002](adr/ADR-002-local-first-fallback.md) | Local-first fallback | Accepted |
| [ADR-003](adr/ADR-003-feature-flags-all-new-features.md) | Feature flags for all new features | Accepted |
| [ADR-004](adr/ADR-004-monorepo-pnpm-workspace.md) | Monorepo / pnpm workspace | Accepted |
| [ADR-005](adr/ADR-005-bilingual-hindi-english.md) | Bilingual Hindi/English | Accepted |
| [ADR-006](adr/ADR-006-synthetic-data-only.md) | Synthetic data only | Accepted |
| [ADR-007](adr/ADR-007-ci-gates-release-lock.md) | CI gates / release lock | Accepted |
| [ADR-008](adr/ADR-008-competition-readiness-lock.md) | Competition readiness lock | Accepted |
| [ADR-009](adr/ADR-009-canonical-runtime.md) | **Canonical runtime** (web app = `artifacts/legal-luminaire`, API = its `backend`) | Accepted |
| [ADR-010](adr/ADR-010-gemini-direct-drafting.md) | Supersede the unrecovered drafting package | Accepted |
| [ADR-011](adr/ADR-011-retire-pleading-chain.md) | Retire the unreleased Pleading Chain | Accepted |

Companion ADRs (feature-flag, local-first redaction, copilot read-only,
no-live-court-APIs) live alongside the above under [docs/adr/](adr/).

## 3. Specifications (Trae framework)

Active task specs live under [docs/task-specs/](task-specs/)
(accuracy-gate / demo-mode). The optional polish spec is parked at
[.trae/specs/kiro-max-reach-polish/](../.trae/specs/kiro-max-reach-polish/).

Long-range planning lives under [docs/roadmap/](roadmap/) (6-month roadmap &
omni-modal status).

The `.kiro/specs/` feature packs were removed with the other agent hand-off
artifacts; any deferred guidance is tracked through the roadmap above.

## 4. Release / audit evidence

### 4.1 Current baseline and controls

| Document | Focus |
|---|---|
| [RELEASE_READINESS.md](RELEASE_READINESS.md) | Canonical current test/build and launch baseline |
| [Rajasthan tutorial corpus](../tutorial-data/) | Worked examples available through Rajasthan Tutorial Samples on the Home page |
| [docs/blockers/](blockers/) — [P2-01](blockers/P2-01-DRAFTING-PACKAGE-GAP.md) · [P2-02](blockers/P2-02-PLEADING-VARIANTS.md) · [SE-01](blockers/SE-01-OIDC-CASE-ISOLATION.md) · [SE-08](blockers/SE-08-CHROMADB-ADVISORIES.md) · [LEGAL-11](blockers/LEGAL-SOURCE-CLOSURE.md) | Three open blockers and two closed decision records. [ADR-010](adr/ADR-010-gemini-direct-drafting.md) supersedes P2-01 and [ADR-011](adr/ADR-011-retire-pleading-chain.md) retires P2-02. |

Dated audit, test, browser, and deployment snapshots were removed after their
active controls were consolidated into the current blockers, release baseline,
and procedures below.

### 4.2 Scattered `artifacts/` guidance and data

[Architecture](../artifacts/final/ARCHITECTURE.md), demo-output guidance, and legal
control guidance remain in place. Superseded audit, release, phase-log, and
self-assessment reports were removed; current status lives in the launch and
release-readiness baselines above.

## 5. Rollback & recovery procedures

| Path | Procedure |
|---|---|
| [docs/blockers/](blockers/) | Open blockers and the accepted retirement/rollback decisions (P2-01, P2-02) |
| [docs/legal/PROMOTION_RUNBOOK.md](legal/PROMOTION_RUNBOOK.md) | Legal-source promotion — the only sanctioned procedure |

## 6. Legal-source & case material

| Path | Notes |
|---|---|
| [docs/case-docs/](case-docs/) | Arbitration/masterpiece case documents (`.lex` + Hindi) |
| [docs/accuracy-governance/](accuracy-governance/) | Accuracy rules |
| [docs/legal/](legal/) | Legal-source governance index, tracker, evidence log, and promotion runbook |
| [artifacts/legal/PENDING_CITATION_GUARD.md](../artifacts/legal/PENDING_CITATION_GUARD.md) | Pending-citation guard |

## 7. Dispositions

Every retained path above is assigned a disposition in the current inventories:
`KEEP_CANONICAL`, `KEEP_GUIDANCE`, `KEEP_EVIDENCE`, `KEEP_DATA`, `CONSOLIDATE`,
`BLOCKED_REVIEW`, or `DELETE`.

| Area | Disposition |
|---|---|
| `docs/**`, `.trae/**` | KEEP_CANONICAL / KEEP_GUIDANCE |
| `artifacts/{audit,final,reports,self-assessment,legal,demo-outputs}/**` | KEEP_GUIDANCE / KEEP_DATA for retained architecture, demo, and legal material; stale reports removed |
| `logo-ideas/**` | KEEP_EVIDENCE (selected brand assets) / ARCHIVE (unused variants) |

### Operator scripts

| Path | Disposition |
|---|---|
| [Markdown duty scan](../scripts/scan_markdown_duty.py) | Keep as a manual inventory tool. A successful exit records completion of the scan, so it is unsuitable as a Markdown compliance gate. |
| [Demo seeder](../scripts/seed-demo-data.ts) | Keep as an operator tool. The [README](../README.md#production-status-and-launch-checks) documents the command. Its loopback contract test checks the multipart upload and indexing response. |
