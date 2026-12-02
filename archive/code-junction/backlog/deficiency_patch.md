# Legal Luminaire — Major Deficiencies & Fix Patch

Baseline: `main @ 12288de` (2026-11-30). Evidence came from GitHub check-runs, the repo tree (1,577 files) and the live site.

## D-1 · Two required CI checks are red on `main` (Critical)
- **Python dependency audit (pip-audit): failure** — the backend has known vulnerable packages.
- **Nav route crawl (Playwright): failure** — at least one nav link leads to a broken or 404 route.
- Commit 12288de fixed the typecheck/build check but did not fix these two.

**Patch**
1. Run `pip-audit -r artifacts/legal-luminaire/backend/requirements*.txt`, bump each flagged package to its fixed version, and re-run pytest.
2. Run the nav crawl locally. For each failing link, either restore the route or remove the link. A retired route must show a retirement page, never a 404 (ADR-011).
3. Make both checks *required* in branch protection so `main` can't go red again.

## D-2 · The live demo can't reach the AI engine (High)
The Netlify deploy is static, the CSP only allows `127.0.0.1:8000`, so `/api/v1/legal/draft` doesn't work for public visitors. Only the tutorial page gates this today.
**Patch:** add one `useBackendAvailable()` hook, used on every engine page (`AIDraftEngine`, `AIResearchEngine`, `CopilotPage`, `SafeDraftPage`…), that shows the same "requires local backend" notice. Alternatively, deploy the backend and add its origin to the CSP `connect-src`.

## D-3 · Route sprawl: 80 page files, flat navigation (High)
There are three parallel families (`LDR_*` 11 pages, `LPS_*` 6, `Example33–41` 9 one-off pages) alongside the core pages. This duplication is the likely cause of D-1's crawl failures.
**Patch:** replace `Example33–41Page.tsx` with one `ExamplePage` that reads `:id` from the data. Fold `LDR_*`/`LPS_*` into case-scoped tabs, and keep the old URLs as redirects.

## D-4 · Dead weight in the repo (Medium)
`archive/` holds 134 files, including a retired `api-server`. It bloats clones, the audits and code search.
**Patch:** tag a release, then delete `archive/` from `main` (it stays recoverable from the tag). Exclude it from the audits and lint in the meantime.

## D-5 · Hard-coded counts and literals drift (Medium)
The 26 → 61 demo-count fix in ae555bc shows the risk. Other numeric literals in the hero, nav and help pages can drift the same way.
**Patch:** add a lint/test that fails on numeric literals next to the words "cases", "standards" or "templates" in JSX, and derive every count from the data arrays.

## D-6 · Test coverage looks thin for the trust-critical logic (Medium)
There are about 189 test/spec paths in total, but there's no clear unit suite for the citation-gate tier logic (Court-Safe / Verified / Pending / Blocked).
**Patch:** add table-driven tests, one per tier rule, so a future visual port (shelf SH-05, SH-06) can't silently change a classification.

## D-7 · Shelf sources still unverified (Low)
The S1/S2/S3 links are login-gated or missing, so the shelf ideas SH-01 to SH-18 haven't been checked against those prototypes yet.
**Patch:** paste the public preview URLs into the shelf file.

## Fix order
D-1 → D-2 → D-6 → D-3 → D-5 → D-4 → D-7. Each fix goes in its own PR, and each PR keeps all four CI checks green.
