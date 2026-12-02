# LEGAL LUMINAIRE — REMEDIATION GUIDE: 6.9 → 9.9

**Version:** 1.0 · **Baseline commit:** `ae565d3` (plus uncommitted changes at test time)
**Source evidence:** `AUDIT-REPORT-v1.0.md` (Codex run, 2 Dec 2026)
**Companion bundle:** `patches/001–007` + `scripts/verify-remediation.sh`

> **Honesty rule (per master-tester standing rules).** This guide was authored without access to the
> repository source. Every hunk is derived from evidence the audit cites (file paths, versions,
> node counts, HTTP behavior) plus standard patterns for the named stacks. **No line numbers are
> claimed.** If a hunk's context does not match, locate the pattern manually — the *intent* of each
> patch is unambiguous. Commit one patch at a time; rollback is `git revert <sha>`.

---

## 1. Executive summary

The 6.9 score is carried almost entirely by two areas: **security/dependencies (0.3/1.5)** and
**hosted readiness (0.3/1.0)**. Those two alone hold −1.9 of the −3.1 total gap. A11y/perf (−0.4)
and navigation (−0.4) are the next tier. Backend/data is nearly full and needs only bookkeeping.

```text
Score-gap waterfall (6.9 → 9.9)
────────────────────────────────────────────────────────────────────
Security & dependencies   0.3 → 1.4   ████████████░  +1.10  ← biggest lever
Hosted readiness          0.3 → 1.0   ██████████░░░  +0.70  ← second lever
Navigation & workflows    2.1 → 2.5   ██████░░░░░░░  +0.40
A11y & performance        0.6 → 1.0   ██████░░░░░░░  +0.35
Build & dev workflow      1.7 → 2.0   █████░░░░░░░░  +0.30
Backend & data            1.9 → 2.0   ██░░░░░░░░░░░  +0.10
────────────────────────────────────────────────────────────────────
TOTAL                     6.9 → 9.9                  +3.00
```

**Top 5 highest-leverage actions (in order):**

| # | Action | Unlocks | Patch |
|---|--------|---------|-------|
| 1 | Kill the `cross-spawn` critical advisory via a pnpm override + rerun both audits | +0.55 of security | 001, 002 |
| 2 | Resolve the 15 pip-audit-flagged direct deps in a **clean, reproducible venv** and re-test auth/upload/citation suites | +0.55 of security | 002 |
| 3 | Fix the `/api/v1/*` → SPA-HTML hijack in `netlify.toml` so the health endpoint serves JSON, then run the deployment smoke | +0.70 of hosted | 003 |
| 4 | Remove `maximum-scale=1`, fix the 41 axe contrast nodes, keep one `<main>` landmark | +0.35 of a11y | 004, 005 |
| 5 | Split the 615 kB entry chunk with `manualChunks` and replace flag-gated 404s with graceful "feature disabled" pages | a11y +0.05, nav +0.40 | 006, 007 |

---

## 2. Score-gap ledger (issue → fix → verification)

| ID | Area | Audit finding (evidence) | Fix | Patch | Verify |
|----|------|--------------------------|-----|-------|--------|
| S-1 | Security | `cross-spawn@7.0.6` critical via `lib/api-spec → orval → execa` (GHSA-ghv9-86vm-4v8m) | pnpm override to first non-affected version; or bump orval/execa | 001 | `pnpm audit` clean |
| S-2 | Security | 15 of 38 direct deps flagged by pip-audit (Starlette 0.41.3, python-multipart 0.0.6, pypdf 6.10.2 named); interpreter drift below declared minimums | Clean venv from `requirements.txt`, bump floors to non-affected versions, re-run auth/upload/citation suites | 002 | `pip-audit` → 0 rows on direct deps |
| H-1 | Hosted | `/api/v1/health` returns HTTP 200 **text/html** — SPA redirect hijacks API routes | Netlify rewrite/proxy for `/api/v1/*` placed **before** the SPA fallback | 003 | `node scripts/smoke-api.mjs` passes |
| A-1 | A11y | `maximum-scale=1` in `index.html` viewport disables zoom on all pages | Remove zoom restriction | 004 | axe: no viewport violation |
| A-2 | A11y | Contrast failures: 17 Home + 13 Brief Workspace + 11 tutorial nodes (axe 4.14.1) | Token-level color bumps (shared navigation counted once), WCAG AA 4.5:1 | 004 | axe: 0 serious contrast |
| A-3 | A11y | Nested `<main>` in Layout → BriefWorkspacePage / DraftingView | Single top-level landmark | 005 | axe: 1 main landmark/page |
| P-1 | Perf | Entry chunk 615.56 kB min / 183.25 kB gzip > Vite 500 kB warning | `manualChunks` (vendor/ui), route-level code splitting | 006 | build ≤ 500 kB per chunk |
| N-1 | Nav | Direct probes of Citation Graph, Case Similarity, Judge Analytics → 404 when flags off | Graceful "feature disabled" page instead of 404 | 007 | probes render explanation, no dead end |
| B-1 | Build | Windows pnpm shim failed to start | Diagnose shim (§4.8), verify clean install path | manual | fresh clone install on Windows |
| D-1 | Data | 11 pytest skips: legal-source promotions awaiting evidence | Promote with cited evidence, or document why the skip stands | manual §4.8 | every skip has a documented reason |

---

## 3. Remediation order (dependency-safe)

The audit's own order, made executable:

1. **Deps first** (S-1, S-2) — everything downstream should be tested on the *fixed* toolchain, so do this before re-running any suite.
2. **Hosted API** (H-1) — until `/api/v1/health` serves JSON, no end-to-end hosted check is possible.
3. **A11y + perf** (A-1…A-3, P-1) — mechanical, low-risk; do together and re-run axe + build once.
4. **Navigation polish** (N-1) + **data bookkeeping** (D-1).
5. **Full verification sweep** — `scripts/verify-remediation.sh`, then Web Vitals / Lighthouse measurement (never measured before; needed for the last decimals).

Each patch is atomic and independently revertible: apply one, commit one.

```bash
git config user.email "crajkumarsingh@hotmail.com"
git config user.name  "RAJKUMAR SINGH CHAUHAN"

git add -A && git commit -m "fix(deps): override cross-spawn to non-affected version (S-1)"
# … one commit per patch. Rollback = git revert <sha>. Zero data loss by construction.
```

---

## 4. Patch-by-patch detail

### 4.1 Patch 001 — Node advisory: `cross-spawn`

**Evidence:** lockfile path `lib/api-spec → orval → execa → cross-spawn@7.0.6`; advisory GHSA-ghv9-86vm-4v8m. Build-tooling path only; app exploitability unassessed.

1. Open the advisory and read the **first patched version** for the affected range. Do not guess it.
2. Add a pnpm override in the *root* `package.json` (see `patches/001-pnpm-cross-spawn-override.patch`).
3. Regenerate the lockfile: `pnpm install`.
4. Confirm the override took: `pnpm why cross-spawn` — every path must resolve to the patched version.
5. If the newest published `cross-spawn` is *itself* still inside the affected range, fix upstream:
   bump `orval` (and transitively `execa`) to a release whose dependency tree escapes the range.
   Document the decision either way in the issue ledger.

**Rollback:** revert the `package.json` hunk + `pnpm install`.

### 4.2 Patch 002 — Python dependency resolution (15 flagged direct deps)

**Evidence:** pip-audit 207 advisory rows across 15 direct deps; installed `python-multipart 0.0.6`
is **below** the declared minimum → the audit interpreter had drift; deployed Python versions unverified.

**Principle:** fix the *environment construction*, not just the numbers on one machine.

1. Raise the **minimum floors** for the three named packages per
   `patches/002-python-requirements-pin.patch`. For the other 12, let pip-audit name the
   non-affected versions — do not hand-pick from memory:
   ```bash
   pip-audit -r artifacts/legal-luminaire/backend/requirements.txt --desc
   ```
2. Rebuild clean (kills the drift):
   ```bash
   python3.11 -m venv .venv-audit && source .venv-audit/bin/activate
   pip install --upgrade pip && pip install -r artifacts/legal-luminaire/backend/requirements.txt
   pip-audit   # expect: no rows for direct deps
   ```
3. **Re-run the security-relevant suites on the resolved versions** (the audit explicitly requires
   this): backend authorization, upload, and citation-gate tests.
4. Verify the deployed runtime matches (Netlify/CI build logs) and record the Python version in the ledger.

**Rollback:** revert `requirements.txt`.

### 4.3 Patch 003 — Hosted `/api/v1/health` returns HTML

**Diagnosis (from evidence):** HTTP 200 with `text/html` on an API path is the signature of the SPA
fallback (`/* → /index.html`) catching API traffic. Either the backend is not deployed at that
origin, or the rewrite rules send API paths to the SPA.

**Fix:** in `netlify.toml`, add an API rewrite **before** the SPA catch-all
(see `patches/003-netlify-api-health.patch`); replace `BACKEND_ORIGIN` with the real backend URL.
If the backend is a Netlify function, target `/.netlify/functions/<fn>` instead — the audit cannot
tell which; pick the one matching the actual architecture and record the gap in the ledger.

**Verify:**
```bash
curl -si https://legal-luminaire.netlify.app/api/v1/health | head -5
# expect: content-type: application/json
node scripts/smoke-api.mjs
```
Then exercise a synthetic brief end-to-end through the public origin (audit remediation step 2).

### 4.4 Patch 004 — A11y: zoom + contrast (41 nodes)

**A-1 zoom:** `index.html` carries `maximum-scale=1`, inherited by every page — a WCAG 1.4.4
failure and a one-line fix (`patches/004-a11y-viewport-contrast.patch`).

**A-2 contrast:** 41 flagged nodes, but shared navigation repeats across pages — fixing
`Sidebar.tsx` and layout-level tokens collapses most of the count. Strategy: **token-level, not
per-element hacks.**

- Raise the failing foreground/background token pairs to ≥ 4.5:1 (normal text) / 3:1 (large text
  and UI). Typical culprits: `muted-foreground`-on-tinted backgrounds and low-opacity badges.
- Re-run axe after each token change; the count collapses faster than 41 individual edits would.

**Verify:** axe 4.14.1 re-scan of Home, Brief Workspace, tutorial → 0 serious contrast issues;
manual 200% zoom still usable.

### 4.5 Patch 005 — Single `<main>` landmark

`Layout.tsx` renders a `<main>`, and `BriefWorkspacePage.tsx` / `DraftingView.tsx` each add another.
Fix at the layout: inner views use `<div>`/`<section>`; the app shell owns the one `<main>`
(`patches/005-single-main-landmark.patch`). Keep heading hierarchy intact so Brief Workspace keeps
its own `h1`.

**Verify:** axe "landmark-one-main" clean on `/`, `/brief-draft`, and the drafting view.

### 4.6 Patch 006 — Entry chunk 615.56 kB → under the 500 kB warning

Add `manualChunks` to `vite.config.ts` splitting framework vendor code from UI libs
(`patches/006-vite-manual-chunks.patch`), and confirm route-level lazy loading exists for
dashboard/brief-draft pages (`React.lazy` + `Suspense`), since the route count is large.

**Verify:** `pnpm build` — no chunk-warning line; record the new entry size in the ledger. Do
**not** raise `chunkWarningLimit` to silence it — that hides the finding instead of fixing it.

### 4.7 Patch 007 — Flag-gated 404s → graceful "feature disabled"

Direct probes of Citation Graph, Case Similarity, and Judge Analytics return 404 with flags off.
A user with a deep link or stale bookmark hits a dead end — violates the master tester's
"no dead ends" bar. When a route's feature flag is off, render a `DisabledFeaturePage` (title,
one-line explanation, link home) instead of falling through to 404
(`patches/007-feature-flag-graceful-pages.patch`).

**Verify:** re-run the three direct probes → page renders, no uncaught errors; Chrome smoke suite still green.

### 4.8 Manual items B-1 and D-1

**B-1 (Windows pnpm shim).** Local tests used installed binaries, so the shim path is unverified.
Run the exact documented setup command on a clean Windows checkout; capture the shim's error; fix
the shim script or replace it with a documented `corepack enable` step. Goal: *clean clone →
documented command → build passes*.

**D-1 (11 skips).** Each skip is a legal-source promotion awaiting evidence. For each: either
(a) attach the cited source evidence and remove the skip, or (b) keep it but mark it
`@pytest.mark.xfail(reason="…", strict=True)` so the skip list is self-explanatory. Target: all
11 skips documented, or fewer.

---

## 5. Verification matrix & QA sign-off

Run after all patches (script: `scripts/verify-remediation.sh`):

| Check | Command | Pass criterion |
|-------|---------|----------------|
| Node advisory | `pnpm audit` | 0 critical/high |
| Python advisory | `pip-audit` (clean venv) | 0 rows on direct deps |
| Build + TS | `pnpm build` + all three `tsc --noEmit` configs + Ruff | zero errors |
| Frontend tests | `pnpm vitest run` | 431+ passing |
| Backend tests | `pytest` | 267+ passing, skips documented |
| Hosted smoke | `node scripts/smoke-api.mjs` + synthetic brief E2E | health = JSON, brief completes |
| A11y | axe on Home / Brief Workspace / tutorial + keyboard pass | 0 serious; zoom OK; one `<main>` |
| Bundle | `pnpm build` output | no chunk warning |
| Lighthouse | run once (never measured before) | record LCP/TTI/CLS baseline |
| Nav probes | 3 flag-gated routes + 90-probe crawl | no 404s, no uncaught errors |

**Traceability:** every ledger row in §2 maps Issue → Patch → Verify command. Reference the ID in
each commit message (`fix(a11y): remove maximum-scale=1 (A-1)`) so the matrix is auditable from
`git log`.

## 6. Standing rules honored

- Every change atomic, independently revertible; build green after each step.
- `CREAT.md` rolling 24-h log: append this remediation session, trim older entries.
- Git identity for the commits: `crajkumarsingh@hotmail.com` / `RAJKUMAR SINGH CHAUHAN`.
- `Attached_Folder/`, `Test_Files/`, and how-to guides are exempt from any cleanup.

## 7. Known gaps (stated, not hidden)

1. No repository source was available to the author of this guide → hunks are intent-accurate,
   context-unverified. Verify each on apply.
2. The audit itself leaves unmeasured: Web Vitals/Lighthouse, full WCAG conformance, the 251-user
   simulation, and the deployed Python version. Those cap the *demonstrable* score until measured;
   this plan closes every measurable gap on the audit's own rubric.
3. `BACKEND_ORIGIN` in patch 003 is a placeholder by necessity — the real backend URL must come
   from the deployment config.
