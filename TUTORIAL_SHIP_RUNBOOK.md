# Tutorial ship runbook

## Current workflow

The library uses 33 canonical Rajasthan JSON fixtures shared by Brief Workspace and Tutorial Samples. CI validates the fixture manifest, trap index, and offline hand-off.

Run `node scripts/smoke-api.mjs <frontend-origin>` from the repository root to check proxy routing, provider configuration, and index readiness. Add `--require-auth` for deployments that require sign-in or API credentials for case access. The check sends no credentials or case data.

For a Netlify preview with a hosted FastAPI backend, set `NETLIFY_BACKEND_ORIGIN` to the backend's approved HTTPS origin in that preview's build environment. Leave `VITE_API_URL` unset for same-origin `/api/v1` requests. The build adds the API rewrite ahead of the SPA catch-all. For Vite dev or preview, set `VITE_BACKEND_URL` to the backend origin if it differs from `http://127.0.0.1:8000`.

On a temporary deployment, first check that `GET /api/v1/health` returns HTTP 200 with JSON and `status: "ok"`. An HTML response usually means the frontend's SPA rewrite handled the request. Verify that the worked example remains visible offline and that Retry enables the live drafting panel when the backend returns. Use a synthetic Hindi brief to verify the selected stage, Devanagari preview, and review Markdown. Verify a `PENDING` source blocks the download. Record which target and backend were exercised, and whether the provider was live or mocked.

## Historical launch plan

Consolidated plan for landing the Rajasthan tutorial corpus (30 pairs) on `main`,
closing the missing-live-URL gap, and gating the drafting hand-off.

**Decision record — Path B.** The FastAPI backend is **not** deployed on the public
site, and the site CSP only permits `connect-src 'self' http://127.0.0.1:8000`.
The "Open in Drafting Studio" hand-off is therefore **gated behind an explicit
`VITE_API_URL`** in
[TutorialPairDraftPage.tsx](artifacts/legal-luminaire/src/pages/TutorialPairDraftPage.tsx):
with no backend configured the panel renders a *"requires local backend"* notice
instead of POSTing into the SPA catch-all. It becomes live with no further UI
change once `VITE_API_URL` is set (Path A). See also the README configuration
table.

> This document is a plan only. Nothing here has been pushed, and no gate has been
> executed on this machine (Node.js is not installed locally).

---

## Phase 0 — toolchain gate (one-time, before anything is provable)

Order is mandatory. Each step stops the line on failure.

```powershell
# 1. Toolchain
winget install OpenJS.NodeJS.LTS
# open a new shell, then:
corepack enable
corepack prepare pnpm@10 --activate
node --version          # must be >= 22 (Vite 7)

# 2. Install from the repo root
pnpm install

# 3. Typecheck (root: libs + artifacts + scripts)
pnpm run typecheck

# 4. Tutorial-pair structural validator — must print zero errors
pnpm --filter @workspace/scripts run validate-tutorial-pairs

# 5. Frontend test suite
pnpm --filter @workspace/legal-luminaire run test

# 6. Production build — a green build is the real gate
pnpm --filter @workspace/legal-luminaire run build
```

If step 3 or step 6 fails, the failure is real. Do not proceed and do not re-word
the report — paste the actual error into the commit body. A passing test suite
with a red build is worthless.

---

## Three-commit plan

Explicit paths only. **No `git add -A`**, so nothing stray rides along. Run
`git status --short` before each stage.

### Commit 1 — corpus, schema, validator

```powershell
git add tutorial-data/
git add scripts/validate-tutorial-pairs.ts scripts/package.json scripts/tsconfig.json
git add package.json
git commit -m "feat(tutorial): add 30-pair corpus, JSON schema and structural validator

Splits the monolithic GUIDE into 26 canonical files, adds 30 pairs across
TC-01/TC-07/TC-22 with 66 worked bodies and 82 official India Code URLs.
Validator enforces the trap-index linkage, the 8-section skeleton and the
sourceUrl / sourceUrlNote invariant."
```

### Commit 2 — UI surface (samples index + gated drafting hand-off)

```powershell
git add artifacts/legal-luminaire/src/pages/TutorialPairsPage.tsx
git add artifacts/legal-luminaire/src/pages/TutorialPairDraftPage.tsx
git add artifacts/legal-luminaire/src/pages/Home.tsx
git commit -m "feat(tutorial): samples index + worked-body reader; gate the drafting hand-off

Adds /tutorial-pairs and /tutorial-pairs/:id. The bundle is now imported by a
page and a test, so it is no longer an orphaned export.

Decision: Path B. The live engine (POST /api/v1/legal/draft) is not reachable
from the public static deploy and the CSP only allows 127.0.0.1:8000, so the
engine panel is gated behind VITE_API_URL and shows a 'requires local backend'
notice until a backend origin is configured. No dead-endpoint POST."
```

### Commit 3 — docs, live URL, corrected counts

```powershell
git add README.md TUTORIAL_SHIP_RUNBOOK.md
git commit -m "docs: add live demo link and badge; reconcile demo-case counts

The repo advertised no deployment URL at all — only localhost. Adds the Netlify
address and a deploy badge. Counts corrected to 61 across the README, the Demo
Browser banner (now derived from ALL_DEMO_CASES.length) and the in-app help
pages, so the literals can no longer drift from the data."
```

### Push

```powershell
git push origin main
```

---

## README — deployment / live-demo section (as a patch)

Applied to `main`'s `README.md`, which previously carried **no live URL at all**.
Insert directly beneath the one-line subtitle:

```diff
 **Stop hallucinated citations before they reach a court file — accuracy-first AI research & drafting for Indian litigation.**
 
+**▶ Live demo — [legal-luminaire.netlify.app](https://legal-luminaire.netlify.app)** · synthetic data only, no login, no API key.
+
+[![Live demo](https://img.shields.io/badge/live-Netlify-00C7B7?logo=netlify&logoColor=white)](https://legal-luminaire.netlify.app)
 [![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
```

And, in the configuration table, document the switch that turns the gated
hand-off live:

```diff
 | `HALLUCINATION_THRESHOLD` | Block output above this ungrounded ratio | Optional (default 0.25) |
+| `VITE_API_URL` | FastAPI backend origin for live research/drafting (e.g. `http://127.0.0.1:8000`). Unset → `/api/v1`. The tutorial "Open in Drafting Studio" hand-off stays gated behind a "requires local backend" notice until this is set | Optional |
```

> **CSP constraint (E8):** production ships `connect-src 'self'`, so setting
> `VITE_API_URL` to another origin makes the browser block the call even though
> `API_BASE` honours it. In production leave `VITE_API_URL` unset and rely on
> the Netlify `/api/*` proxy; only set it for local dev against
> `http://127.0.0.1:8000`.

---

## Post-deploy verification (in order)

1. Hard-refresh `/` — confirm the live badge is not cached stale.
2. Load `/tutorial-pairs` in a **cold incognito window** — it must render, not 404.
3. Open one pair — confirm both columns render and the fact-fit note is present.
4. Open a pair with no backend — confirm the **"requires local backend"** notice
   shows instead of a spinner or a silent no-op.
5. Re-read `README.md` on GitHub — confirm the badge and live link render.

## Rollback

Revert in order **3 → 2 → 1**. Reverting commit 1 without commit 2 leaves dead
files but nothing user-facing; reverting 1 without 2 breaks the build, so the
order is not optional.
