# Legal Luminaire — Release Readiness
**Last updated:** 2026-11-25

**Branch:** `codex/code-junction-launch-hardening`

**Verification details:** the regression baseline below and the current [open blockers](blockers/).

---

## November regression baseline

| Gate | Status | Detail |
|---|---|---|
| TypeScript check | ✅ PASS | `tsc --noEmit` — 0 errors |
| Frontend tests | ✅ PASS | 410/410 (Vitest 4) |
| Production build | ✅ PASS | Vite — 110+ chunks, no errors |
| Backend checks | ✅ PASS | Syntax, selected Ruff checks and pytest |
| Citation gate tests | ✅ PASS | Deterministic scanner suite and 13 adversarial probes |
| Offline browser smoke | ✅ PASS | TC-01, Safe Draft, bilingual download and compatibility-route checks |

The current [open blockers](blockers/) record the outstanding release evidence.

---

## Safety regression evidence

- The frontend [Fact-Fit and Citation Gate probes](../artifacts/legal-luminaire/src/__tests__/adversarial-citation-gate.test.ts) test fabricated and blocked authority references.
- The backend [citation registry tests](../artifacts/legal-luminaire/backend/tests/test_citation_registry.py) and [redaction tests](../artifacts/legal-luminaire/backend/tests/test_security_remediation.py) cover citation blocking and masking before ingestion or provider use.
- The [offline browser smoke test](../scripts/test_launch_browser.py) exercises Safe Draft and bilingual export with synthetic inputs.

## Open blockers

### By release type

| Release | Blocked by | May proceed? |
|---|---|---|
| **Synthetic-data demo / staging** | Legacy Pleading Chain links lead users to Safe Draft | ✅ Yes |
| **Confidential production** | SE-01 | ❌ No |
| **Court-use exports** | SE-01 + Legal sources (all 11 items) | ❌ No |

Open blockers (**3**): `SE-01`, `SE-08`, and `LEGAL-11`.

---

### SE-01 — OIDC and case isolation
**Priority:** P0 (confidential production)  
**Detail:** [SE-01 status, owner, and acceptance criteria](blockers/SE-01-OIDC-CASE-ISOLATION.md)

Scoped API keys (`LL_API_KEY_SCOPES`) are deployed as an interim control.
The backend includes the OIDC and session foundation. Confidential production still requires a configured identity provider and verification of per-user case isolation in staging.

**Acceptance:** Criteria A–D in the blocker doc all verified, including
two-user/two-case cross-access test matrix against a real database.

---

### Legal source closure — 11 outstanding items
**Priority:** P0 (court-use exports)  
**Detail:** [LEGAL-11 status, owner, and acceptance criteria](blockers/LEGAL-SOURCE-CLOSURE.md)

4 PENDING citations and 4 standards require certified copies / official
documents from courts, BIS, ASTM, and CPWD. 3 SECONDARY precedents require
certified copies before they can be promoted. All are procurement actions —
no engineering change needed.

**Acceptance:** All 11 items resolved with verified sources, qualified legal
review completed, and SE-01 also resolved.

---

### SE-08 — chromadb vulnerability exceptions
**Priority:** P1  
**Detail:** [SE-08 status, owner, and acceptance criteria](blockers/SE-08-CHROMADB-ADVISORIES.md)

4 advisories (2 Critical, 2 High) in `chromadb==1.5.9`. All assessed as
unreachable: backend uses embedded `PersistentClient` only. No `HttpClient`,
`trust_remote_code`, or `SimpleRBAC` in codebase. `pip-audit` active in CI
with per-advisory `--ignore-vuln` flags.

**Acceptance:** Patched version tested and deployed, or architecture change
eliminates the dependency. Exception void if `chromadb serve` or
`trust_remote_code` is introduced.

---

### P2-01 — Drafting package superseded

**Detail:** [P2-01 closed blocker record](blockers/P2-01-DRAFTING-PACKAGE-GAP.md)

The existing Gemini-direct endpoints remain the backend drafting integration for advocate review. The frontend Draft Template Library serves template discovery. The provider-backed workflow remains subject to live validation. [ADR-010](adr/ADR-010-gemini-direct-drafting.md)

---

### P2-02 — Pleading Chain retired

**Detail:** [P2-02 closed blocker record](blockers/P2-02-PLEADING-VARIANTS.md)

The unused API and registry-dependent generation code were removed. The legacy URL shows a bilingual retirement notice with a link to Safe Draft. [ADR-011](adr/ADR-011-retire-pleading-chain.md)

---

## Recommended execution order

1. **SE-01** — complete and verify identity and case isolation.
   Unlocks confidential production.
2. **SE-08** — reassess when a patched `chromadb` release ships.
   No action needed until then unless architecture changes.
3. **Legal source closure proceeds in parallel** — independent of engineering.
   Unlocks court-use export once SE-01 is also resolved.

## December 3 synthetic lawyer matrix

The local review/prototype matrix ran 453 synthetic sessions, 151 per experience
level. Both local citation gates blocked 302 of 302 expected PENDING cases after
Devanagari numeral normalization and canonical reporter lookup changes. The
baseline missed 38 on each gate. The final frontend registry resolved all 1,059
authority checks to their expected tier and block verdict. Structured pre-filing
controls also blocked PENDING and FATAL_ERROR even when the input carried a
false block flag. Neither bundled registry supplied a natural FATAL_ERROR case.

All sessions remained Partial. The local template requires matter-specific
drafting, the checklist includes fixed demo entries, and Hindi Fact-Fit lost
scores against English tags. Unknown reporter identifiers still warn without
hard-blocking in the draft gate. This evidence covers local modules and bundled
data within their prototype scope. Browser journeys, live retrieval, provider
drafting, and filing exports require separate execution evidence. See the
[recording and reproduction guide](testing/SYNTHETIC_TEST_DATA_GUIDE.md#reproducing-the-453-lawyer-prototype-matrix).

### Bilingual Fact-Fit follow-up

The paired-query rerun covered 453 sessions. Of these, 242 compared equivalent
English and Hindi terms for incident, evidence and procedure. All 242 differed
at baseline. After adding a bounded Hindi-to-English vocabulary, all 242 matched
on each axis and fit category. All unrelated Hindi controls scored zero, and all
453 English results matched baseline. Both citation gates retained 302 of 302
expected blocks and all 1,059 frontend authority verdicts matched baseline.

This validates the bundled vocabulary and local scorer. General Hindi free-text
matching and the displayed research-page score require separate evidence.
Templates and fixed demo checklist entries remain open.

## Unknown reporter follow-up, December 3, 2026

The local matrix rerun blocked all 60 isolated unknown-reporter probes on both
gates after neither gate blocked them at baseline. Each of 30 affected sessions
checked the unknown reporter alone and alongside a registered authority. The
full matrix retained all 302 expected PENDING blocks, all 1,059 correct frontend
authority checks, and 453 Partial outcomes.

That run used generic Hindi inputs. The paired-query Fact-Fit follow-up above
supersedes its language comparison. The filing checklist still contains fixed
demo items and the bilingual template loader still requires matter-field input.

## Deep route audit, December 4, 2026

The integration branch combines the CI and documentation changes, bilingual
Fact-Fit vocabulary, and unknown reporter blocks. The navigation checks now
resolve sidebar targets against declared routes and supported aliases. Static
branch checks covered 15 refs at eight commits. The hosted crawl received the
SPA shell for 148 targets. Browser rendering across those targets remains
unverified because the browser session timed out.

The public health endpoint returned the HTML shell instead of API JSON. The
homepage returned a CSP with development loopback origins and lacked the
expected Google Fonts sources. The active deploy's revision and configuration
still need verification before marking the hosted checks green.
