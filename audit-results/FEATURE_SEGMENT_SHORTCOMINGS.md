# Feature-Segment Shortcomings — Test Run Findings

**Date:** 2026-11-28
**Scope:** Full-stack test run of Legal Luminaire — backend pytest suite, frontend vitest suite, TypeScript typecheck, live API smoke test of every registered route group, and frontend↔backend wiring review.

## Test-run summary

| Suite | Command | Result |
|---|---|---|
| Frontend unit tests | `vitest run` (artifacts/legal-luminaire) | **393/393 passed** (18 files) |
| Frontend typecheck | `tsc -p tsconfig.json --noEmit` | **Clean, 0 errors** |
| Backend pytest | `python -m pytest -q tests` | **208/208 passed** — *only after environment repair* (see P-1) |
| Live API smoke | uvicorn on :8000, curl per route group | Multiple defects below |

Baseline was **26 failed + 4 errors** before the httpx pin; all failures traced to a single dependency conflict, not app logic.

---

## P. Platform / tooling & environment

| # | Shortcoming | Evidence |
|---|---|---|
| P-1 | **Dependency drift breaks the backend test suite.** `starlette 0.35.1` + `httpx 0.28.1` → `TypeError: Client.__init() got an unexpected keyword argument 'app'` in every `TestClient` test (26 failures, 4 errors). `requirements.txt` pins only `httpx>=0.27.0` and `fastapi>=0.111` — unbounded. **CORRECTED FIX:** the forward fix is `starlette>=0.41`/`fastapi>=0.115` (starlette switched TestClient to `ASGITransport` in 0.37), keeping `httpx 0.28.1` for crewai/fastmcp/google-genai. Downgrading httpx globally was the wrong lever — it currently sits at 0.27.2 on this machine and conflicts with those packages. | pytest output; pip resolver warnings |
| P-2 | **Both backend venvs are broken.** `.venv` points to missing `C:\Program Files\Python314\python.exe`; `.venv313` points to missing `Python313`. `requirements.txt` itself documents "use .venv313" — neither works on this machine. Only system Python 3.11 runs the backend, and it lacks the pinned env. | venv launcher errors |
| P-3 | **`pnpm` is broken** (corepack shim → missing `pnpm.js`). `pnpm run test`/`typecheck`/`dev` all fail; tests had to be run via `node node_modules/vitest/vitest.mjs` and `node node_modules/typescript/bin/tsc` directly. | `pnpm vitest run` MODULE_NOT_FOUND |
| P-4 | **`RUN.bat` is stale.** It cd's to `artifacts\api-server` which contains *only* `node_modules` — no `package.json`, no source. The "API Backend" window cannot start. The real backend is the Python FastAPI app, which RUN.bat never launches. | `ls artifacts/api-server` |
| P-5 | **Invalid OpenAI key silently accepted.** `.env` has a key; `/health` reported `"openai_configured": true` (presence check only) while startup preload 401'd — every LLM feature dead. **FIXED** — `_probe_openai()` runs `models.list()` once at startup, caches on `app.state.openai_key_valid`, gates the case01 preload, and feeds `/health` (`openai_configured` now `false` for the bad key). | uvicorn startup log; /health |
| P-6 | **Redis not running** → cache silently degrades to in-memory (`Redis connection failed, using memory cache`). No warning surfaced via API. | startup log |
| P-7 | **Tavily not configured** (`"tavily_configured": false`) → web-verification features have no search backend. | `/api/v1/health` |

## 1. Case management & ingestion

| # | Shortcoming | Evidence |
|---|---|---|
| C-1 | **`GET /api/v1/cases` returned `[]`** despite `uploaded_cases/` containing 10+ case folders. Root cause is worse than missing `case_data.json`: `JSONCaseRepository.list_all()` *silently skips* every dir without one, and `_get_case_file` never backfills. **FIXED** — `list_all`/`find_by_id` now synthesize a read-only record (`seeded: false`, `doc_count`, status `Unregistered`) for dirs that contain files; empty scaffold dirs stay invisible; backfill still happens on first `upsert`, not on read. | curl `/cases`; case_manager.py |
| C-2 | **Case status reports zero documents for populated cases.** `/cases/TC-01/status` → `has_documents:false, doc_count:0` even though `uploaded_cases/TC-01/` holds 20+ files. Documents on disk are invisible to the case registry; there is no link between uploaded files and case metadata. | curl status endpoints |
| C-3 | **Startup preload fails → empty vector store.** `preload_case01` indexes 46 files but dies on the 401 embedding error, so Chroma has no case-01 chunks. All RAG-backed answers will be ungrounded even before the LLM key issue. | startup log |
| C-4 | Case IDs are inconsistent across the codebase: `TC-01`, `case-01`, `case01`, `demo` all appear in routes/tests/frontend (`DEFAULT_CASE_ID`, `LPS_ROUTE_MAP`). No canonicalization. | routes.py, tests, routes.tsx |

## 2. Legal research & corpus search

| # | Shortcoming | Evidence |
|---|---|---|
| R-1 | `/api/v1/legal-search` returned `total: 0` for "negligence" — **investigated: not a retrieval bug.** `law_db.json` (22 records) genuinely contains no "negligence"; matching is whole-query substring on code/title/case/citation/holding. Real shortcoming: **no tokenization** — multi-term queries ("cheating dishonestly inducing") fail unless the exact phrase is a substring, and there is no stemming ("negligence" ≠ "negligent"). Corpus is also tiny relative to product claims. | routes_search.py:23-71; law_db.json |
| R-2 | `/api/v1/auto-research`, `/cases/{id}/research`, `/observability/session` are POST/expensive endpoints gated by the same rate limiter — see X-1. |
| R-3 | Research/drafting/chat all depend on the invalid OpenAI key (P-5) and empty Chroma (C-3) — the entire research segment is non-functional in this environment. |

## 3. Drafting engine

| # | Shortcoming | Evidence |
|---|---|---|
| D-1 | `/api/v1/generate-draft` and `/cases/{id}/generate-draft` exist and are unit-tested (with mocks), but end-to-end drafting cannot succeed here: no valid LLM key, no indexed corpus. Drafting is effectively demo-only. |
| D-2 | `routes_legal_stream.py` exposes `POST /api/v1/draft` — a second, parallel drafting path alongside `generate-draft`. Two drafting APIs with unclear precedence; frontend `use-draft-stream.ts` uses the stream one. |

## 4. Derivative drafts / document family — **dead feature**

| # | Shortcoming | Evidence |
|---|---|---|
| DR-1 | ~~`routes_derivative.py` never registered~~ **CORRECTED:** the module is *retired dead code*, not an unwired feature — `test_pleading_chain_api_is_retired` asserts the pleading-chain API stays gone, and its `Derivative*` models no longer exist in `api.models` (import fails). Mounting it is impossible without restoring deleted models. Correct action: delete `routes_derivative.py` + `agents/derivative_drafter.py`, or formally archive. | test_route_registry.py; ImportError on mount |
| DR-2 | Frontend `DraftFamilyPanel` / `DraftVariantsPage` make **zero** backend calls — they render static/mock data (the pleading-chain engine is client-side by design post-retirement). | grep: 0 `fetch(` in both pages |

## 5. Verification

| # | Shortcoming | Evidence |
|---|---|---|
| V-1 | ~~`POST /verify-citation` → 405~~ **CORRECTED:** `GET /verify-citation?case_name=...&citation=...` is the real contract (`routes.py:630`); the 405 was a smoke-test artifact — the frontend already calls it correctly. Remaining nit: citation text travels in a query string (URL-length/log exposure). | routes.py:630 |
| V-2 | `verify-standard`, `detect-contradictions`, `detect-collisions`, `verify-citations` all exist; none smoke-tested to completion here due to empty case registry (C-1/C-2) — verification has nothing to verify against by default. |

## 6. Ask Copilot

| # | Shortcoming | Evidence |
|---|---|---|
| CP-1 | **Double-prefix bug:** router declared `prefix="/copilot"` *and* route path `"/copilot/health"` → live path was `/api/v1/copilot/copilot/health`; documented `/api/v1/copilot/health` 404'd. **FIXED** — router prefix removed, paths carry the full segment. Side effect found in review: `auth.py` exempts `/api/v1/copilot/health`, so the broken path would have 401'd health checks once `LL_API_KEY` was set — the prefix fix resolves that too. | openapi.json; api/auth.py:43 |
| CP-2 | Feature flag `FEATURE_ASK_COPILOT` defaults off → `/ask` 404s; frontend `CopilotPage`/`CopilotPanel` have no flag-awareness fallback beyond the health payload. | curl; routes_copilot.py |

## 7. Deadline engine

| # | Shortcoming | Evidence |
|---|---|---|
| DL-1 | `FEATURE_DEADLINE_ENGINE` off by default → all case deadline endpoints 404 with a plain `{"detail": "Feature ... not enabled"}` — indistinguishable from a missing route; clients can't tell "disabled" from "broken". | curl |
| DL-2 | `/api/v1/deadlines/rules` is itself behind the feature gate AND the rate limiter — returned **429** during smoke test (see X-1). A static rules listing should never be rate-limited. | curl |

## 8. Chronology studio

| # | Shortcoming | Evidence |
|---|---|---|
| CH-1 | `FEATURE_CHRONOLOGY_STUDIO` off → propose/action/GET all 404. `DeadlinePage`/`ChronologyPage` frontend exist but depend on flags that are off in every default env. |
| CH-2 | `chronology/health` reports `enabled:false` yet returns 200 while sibling feature endpoints 404 — inconsistent gating style vs copilot/deadlines. |

## 9. Similarity / analytics / citation graph — **inconsistent API versioning**

| # | Shortcoming | Evidence |
|---|---|---|
| S-1 | These three routers were mounted **without** `/api/v1`: live paths were `/api/similarity/*`, `/api/analytics/*`, `/api/graph/*` while everything else is `/api/v1/*`. **FIXED** — prefixes changed to `/similarity`, `/analytics`, `/graph` and all three now mount under `/api/v1`. (The earlier 405s on GET were correct POST-only behavior, not bugs.) | openapi.json; api-client.ts |
| S-2 | `/api/analytics/parse` and `/api/similarity/score` are POST-only (GET → 405) — fine, but unversioned + undocumented in frontend client. |
| S-3 | `/api/graph/extract` exists but there is no frontend page wired to it (`CitationGraphPage` makes no fetch calls). |

## 10. Oral arguments, collisions, lab, misc

| # | Shortcoming | Evidence |
|---|---|---|
| O-1 | `/generate-cross-exam`, `/detect-collisions`, `/extract-lab-report`, `/omni-preview`, `/omni-ingest`, `/upload-document` all registered; none exercised end-to-end (need valid case + LLM key). Same upstream blockers as §2–3. |
| O-2 | `routes_harvey` is an optional gitignored module — when absent the router silently doesn't register; no `/health`-style signal that Harvey integration is missing. |

## 11. Cross-cutting

| # | Shortcoming | Evidence |
|---|---|---|
| X-1 | **Rate limiter was over-broad.** `max_requests_per_minute = 10` and substring markers meant cheap GETs (`/cases/{id}/status`, `/deadlines/rules`) consumed the budget → 429s. **FIXED** — `_is_expensive_endpoint(path, method)` is now method-aware: GET/HEAD only limited on genuinely expensive reads (`/chronology`, `/family`, `/research/`, `/preview`); unknown method stays conservative. Still in-memory only (per-process; useless behind >1 worker), and it runs before auth so per-key ceilings aren't possible at this layer. | main.py; curl 429s |
| X-2 | **Auth is off by default** (`LL_API_KEY=""`). Acceptable for dev, but `/health` reveals config state (`openai_configured`, `tavily_configured`) unauthenticated — minor info leak. |
| X-3 | **Most frontend pages never call the backend.** Only ~15 files use `fetch`/`api-client`; pages like `DraftFamilyPanel`, `DraftVariantsPage`, `CopilotPage`, `DeadlinePage`, `ChronologyPage`, `CitationGraphPage`, all `LDR_*`/`LPS_*`/`Example*` pages render bundled static data. Large parts of the UI are a front-end demo disconnected from the API. | grep across src/ |
| X-4 | **Two backend concepts, one port.** RUN.bat implies a Node `api-server` on :8000 plus the Vite frontend; the actual FastAPI also defaults to :8000. Deployment docs (`DEPLOY_AND_MULTI_CASE_GUIDE.md`) don't reconcile which serves `/api/v1`. |
| X-5 | `legal-search` on `q=negligence` took >60s on first hit during smoke (later 0.2s) — likely cold chroma/embed path; no timeout or loading contract documented. |

## Errata & remediation log (post-review, 2026-11-29)

A second-pass review corrected three findings and surfaced three missed bugs. All were verified against source and remediated:

**Corrections applied:**
- The 405s on `verify-citation`, `analytics/parse`, `similarity/score` were smoke-test artifacts — those endpoints are GET/POST respectively by design; the frontend calls them correctly.
- `GET /cases → []` root cause deepened: `list_all()` *silently skips* dirs lacking `case_data.json` rather than just "missing" them.
- The httpx downgrade was the wrong fix direction (see P-1) — starlette≥0.41 is the real remedy.

**Missed bugs now fixed:**
1. **Auth exemption pointed at the broken copilot path** — `/api/v1/copilot/health` was exempt in `auth.py` while the live path was `/copilot/copilot/health`; would have 401'd once `LL_API_KEY` was set. Resolved by the prefix fix.
2. **`GET /case/{id}/derivative/family` was flag-gated** despite read-endpoint contract — ungated in `routes_derivative.py` (module itself remains retired dead code; see DR-1).
3. **`legal-search` zero-result investigated** — not a bug; corpus lacks the term and matching is unsubtokenized substring (see R-1).

**Code changes landed:**
- `main.py` — method-aware `_is_expensive_endpoint(path, method)`; `_probe_openai()` startup key validation cached on `app.state`; similarity/analytics/graph mounted under `/api/v1`; derivative router intentionally NOT mounted (retired).
- `api/routes_copilot.py` — router prefix removed; paths are `/copilot/health` + `/copilot/ask` → live `/api/v1/copilot/*` correct.
- `api/case_manager.py` — `list_all`/`find_by_id` synthesize read-only records for document-bearing dirs without `case_data.json`.
- `api/routes.py` — `/health` reports probe-validated `openai_configured`.
- `api/routes_similarity.py`, `routes_analytics.py`, `routes_graph.py` — prefixes de-versioned to `/similarity`, `/analytics`, `/graph`.

**Verified:** `pytest` 208/208 pass; live smoke confirms `/copilot/health` 200, `/cases` lists 8+ synthesized cases, `/deadlines/rules` no longer 429s, `/api/v1/{similarity,analytics,graph}` live, `/health` reports `openai_configured:false` for the invalid key.

## Recommended priorities

1. **P-1/P-2/P-3** — pin backend deps properly (`starlette>=0.41`, `fastapi>=0.115`, keep `httpx 0.28.x` for crewai stack), repair or document the venv story, fix pnpm/corepack. The repo currently cannot reproduce a green backend run from a clean checkout.
2. ~~DR-1~~ — resolved by correction: derivative API is retired; **delete `routes_derivative.py` + `agents/derivative_drafter.py`** (or archive) rather than mount.
3. ~~CP-1~~ — **fixed** (`/copilot/copilot/*` → `/copilot/*`).
4. ~~C-1~~ — **fixed** via synthesized records; still ship real `case_data.json` seeds for registered cases (C-2/C-3 remain: statuses still reflect Chroma, which is empty until a valid key exists).
5. ~~P-5~~ — **fixed** via `_probe_openai()`.
6. ~~X-1~~ — **fixed** (method-aware limiter); remaining: per-key ceilings need the limiter moved inside/after auth.
7. ~~S-1~~ — **fixed** (all three routers now under `/api/v1`).
8. **R-1 follow-up** — tokenize/AND-match `legal-search` queries and expand `law_db.json` coverage; corpus is 22 records against a much larger product surface.
9. **X-3** — either wire the static pages to real endpoints or label them "demo data" in the UI.
