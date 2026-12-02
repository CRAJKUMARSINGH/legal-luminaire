# Legal Luminaire: plan to reach 9.9/10

**Baseline:** 6.9 / 10 (Codex test report, 2 Dec 2026, commit `ae565d3` + uncommitted changes)
**Target:** 9.9 / 10. The target is **evidence-based**: a check counts only after a re-run proves it passes.
**Companion file:** `legal-luminaire-9.9.patch` (applies to `main`)

---

## 1. Assessment

The report is alarming, but it is **not a code-quality crisis.** The core of the app is strong:

| Healthy (keep) | Evidence |
|---|---|
| 431 Vitest tests pass across 23 files | Frontend suite |
| Pytest: 267 passed, 11 intentional skips | Backend suite |
| Auth, ownership and citation-gate tests pass | Backend security |
| 87 of 90 routes render with no page errors | Navigation sweep |
| All 33 Rajasthan pairs validate | Data integrity |

**About 3 of the 3.1 lost points come from four areas outside the app logic:**

| Area | Lost | Root cause found in the repository |
|---|---:|---|
| Security and dependencies | **1.2** | `minimumReleaseAge: 0` + `--no-frozen-lockfile` turned off the supply-chain guards. The `fastapi<0.116` cap locks Starlette to the flagged 0.41 line. The test environment drifted from `requirements.txt` |
| Hosted readiness | **0.7** | `/* /index.html 200` also catches `/api/*`, so the health check gets HTML. The CSP sets `connect-src` to `http://127.0.0.1:8000`, which would block a real backend in production anyway |
| Accessibility and performance | **0.4** | `maximum-scale=1`, white text on `amber-500` / `emerald-600` at 9px, and the eagerly imported `CopilotPanel` in the entry chunk |
| Build and workflow | **0.3** | Windows pnpm shim. Clean install not proven |

> **Bonus defect found while preparing this patch (not in the report):** the CSP sets `font-src 'self'`, but `index.html` loads Fraunces and Inter from Google Fonts. **Production blocks your brand fonts.** The patch fixes this.

---

## 2. Score roadmap

| Area | Max | Now | After the patch | How to reach the max |
|---|---:|---:|---:|---|
| Build and workflow | 2.0 | 1.7 | 1.9 | Frozen lockfile in CI + Netlify; Windows note in section 6 |
| Navigation and workflows | 2.5 | 2.1 | 2.4 | Record flag-off 404s as expected; add Playwright persona runs |
| Backend and data | 2.0 | 1.9 | 2.0 | Locked Python deps; keep the 11 skips documented |
| Security and dependencies | 1.5 | 0.3 | 1.4 | cross-spawn override, release-age gate, Starlette upgrade, CI audits |
| Accessibility and performance | 1.0 | 0.6 | 0.9 | Zoom, contrast, skip link, single `main`, lazy Copilot, budget |
| Hosted readiness | 1.0 | 0.3 | 0.9 → 1.0 | Honest `/api/*`; reaching 1.0 needs the backend deployed |
| **Total** | **10** | **6.9** | **≈ 9.5** | **9.9 after section 5 (manual items)** |

The last 0.4 needs a deployed backend and a measured Lighthouse run. A patch file can't produce either. **Do not claim 9.9 until section 7 passes on the live URL.**

---

## 3. What the patch changes

### P0: Critical and High (must ship)

| ID | Finding | Fix in patch | File |
|---|---|---|---|
| SEC-01 | `cross-spawn@7.0.6`, critical (GHSA-ghv9-86vm-4v8m) | Override `cross-spawn: ">=7.1.0 <8.0.0"` | `pnpm-workspace.yaml` |
| SEC-02 | Supply-chain gate turned off | `minimumReleaseAge: 1440`; `--frozen-lockfile` in Netlify | `pnpm-workspace.yaml`, `netlify.toml` |
| SEC-03 | Starlette 0.41.3, multipart 0.0.6 flagged | Lift the `fastapi` cap; `starlette>=0.49.1`; `python-multipart>=0.0.20`; test deps moved to `requirements-dev.txt` | `backend/requirements*.txt` |
| HOST-01 | `/api/v1/health` returns 200 HTML | `/api/*` rule placed **above** the SPA catch-all, in both `_redirects` and `netlify.toml` (proxy or honest JSON 404) | `_redirects`, `netlify.toml`, `api-offline.json` |
| HOST-02 | CSP points production at `127.0.0.1`, blocks Google Fonts | Clean production CSP: no localhost, fonts allowed, `object-src 'none'`, `base-uri`, `form-action`; dropped `'unsafe-inline'` from `script-src` | `netlify.toml` |
| A11Y-01 | `maximum-scale=1` blocks zoom (WCAG 1.4.4) | Removed | `index.html` |
| A11Y-02 | Header contrast failures | `amber-500`→`amber-800`, `emerald-600`→`emerald-800`, 9–10px→11px | `Layout.tsx` |

### P1: Medium

| ID | Finding | Fix |
|---|---|---|
| A11Y-03 | Nested `main` landmarks | Layout owns the only `<main id="main-content">`; a test fails if any other file adds one |
| A11Y-04 | No skip link | Bilingual "Skip to content" link, visible on keyboard focus |
| PERF-01 | Entry chunk 615 kB / 183 kB gzip | `CopilotPanel` lazy-loaded; `manualChunks` switched to function form so only true vendors are pinned |
| PERF-02 | No guard against regrowth | `check-bundle-budget.mjs` fails when the entry exceeds 150 kB gzip (lower it over time) |

### P2: Prevention (stops the score from slipping again)

| ID | Added | Purpose |
|---|---|---|
| CI-01 | `.github/workflows/release-gate.yml` | Frozen install → audit → typecheck → tests → build → budget; Python audit against the **lock file** |
| CI-02 | `scripts/smoke-hosted.mjs` | Checks the live URL: home, deep link, `/api` never HTML, CSP has no localhost, `index.html` not cached |
| CI-03 | `src/test/release-guards.test.ts` | Four tests that lock in the zoom, `main`, API redirect, and stub fixes |
| DX-01 | `pnpm release:gate`, `pnpm smoke:hosted`, `pnpm budget` | One command per check |

---

## 4. How to apply (about 20 minutes)

```bash
# 0. Branch
git checkout -b release/9.9-hardening

# 1. Dry run, then apply. Any hunk that fails goes to a .rej file to merge by hand
git apply --check --recount legal-luminaire-9.9.patch
git apply --recount --reject legal-luminaire-9.9.patch

# 2. Regenerate the Node lockfile WITH the new override (one time, unfrozen)
pnpm install --no-frozen-lockfile
pnpm why cross-spawn            # every path must show >= 7.1.0

# 3. Build a clean Python environment and LOCK it (this fixes the drift)
cd artifacts/legal-luminaire/backend
python -m venv .venv-clean
.venv-clean/bin/pip install pip-tools pip-audit          # Windows: .venv-clean\Scripts\pip
.venv-clean/bin/pip-compile requirements.txt -o requirements.lock
.venv-clean/bin/pip install -r requirements.lock -r requirements-dev.txt
.venv-clean/bin/pip-audit -r requirements.lock --strict
.venv-clean/bin/python -m pytest -q tests
cd ../../..

# 4. Full local gate
pnpm release:gate

# 5. Commit
git add -A
git commit -m "release: close audit blockers (cross-spawn, API routing, a11y, CSP, bundle)"
git push -u origin release/9.9-hardening
```

> **If pip-audit still flags something in step 3,** the cause is a transitive pin from crewai or langchain. Raise that direct package's minimum, run `pip-compile` again, then re-run the tests. **Do not use `--ignore-vuln` unless you add a written reason in `SECURITY.md`.**

> **If Starlette 0.49 breaks a test,** the usual cause is a changed middleware or `TestClient` behaviour. Fix the test or the middleware. Don't restore the old cap.

---

## 5. Manual steps (the last 0.4 points)

These need a decision or a real environment, so the patch can't do them.

1. **Deploy the backend** (Render, Railway, Fly.io, or any VM running `uvicorn`). Then, in **both** `_redirects` and `netlify.toml`, uncomment Option A, set the host, and delete Option B. Run:
   ```bash
   EXPECT_BACKEND=1 pnpm smoke:hosted https://legal-luminaire.netlify.app
   ```
   Then run one synthetic brief end to end through the live site.
2. **Contrast sweep in `Sidebar.tsx`.** The report counts 17 Home nodes. Replace `opacity-70` on text with a solid colour token. Check every `text-[9px]`/`text-[10px]` label: use at least 11px, at 4.5:1 contrast.
3. **Run `axe` again** on Home, Brief Workspace, and the tutorial. **Target: 0 serious or critical issues.**
4. **Lighthouse (mobile)** on Home and one case page. Targets: LCP under 2.5 s, CLS under 0.1, Accessibility 100, Best Practices 100. If `script-src 'self'` breaks a page, find the inline script. Don't add `'unsafe-inline'` back.
5. **Ratchet the budget.** After each slimming pass, lower `ENTRY_BUDGET_KB_GZ` (150 → 120 → 100). Good next candidates: the eager imports in `CaseContext.tsx` (`case-templates`, `cases/registry`).
6. **Document the expected 404s.** Citation Graph, Case Similarity, and Judge Analytics return 404 by design when their flags are off. Add this to the test report so the next audit doesn't count them as failures.
7. **Persona simulation** (the 251-user run that wasn't measured). Write one Playwright spec per persona (Beginner, Intermediate, Advanced) with seeded random walks. 251 real sessions isn't needed: 3 personas × 20 seeds gives the same coverage signal in CI time.

---

## 6. Windows note (pnpm shim failure)

The report says the Windows pnpm shim failed to start. Use the pinned Corepack version instead of a global install:

```powershell
npm uninstall -g pnpm
corepack enable
corepack prepare pnpm@10.11.0 --activate
pnpm --version   # 10.11.0
```

This also reduces exposure to the cross-spawn issue. That issue only affects **Windows batch-file shims**, which is the same environment the report flagged.

---

## 7. Sign-off checklist (every box needs evidence)

| # | Check | Command or evidence | Pass |
|---|---|---|---|
| 1 | Zero high/critical Node advisories | `pnpm audit --audit-level=high` | ☐ |
| 2 | Zero Python advisories on the lock file | `pip-audit -r requirements.lock --strict` | ☐ |
| 3 | Clean frozen install | `pnpm install --frozen-lockfile` on Linux CI | ☐ |
| 4 | Typecheck and lint clean | `pnpm typecheck`, `pnpm lint:launch` | ☐ |
| 5 | All tests pass (431 + 4 new guards; 267 backend) | `pnpm --filter @workspace/legal-luminaire test`, `pytest` | ☐ |
| 6 | Entry chunk under budget | `pnpm budget` | ☐ |
| 7 | Live `/api/*` never returns HTML | `pnpm smoke:hosted <url>` | ☐ |
| 8 | Live backend health 200 JSON | `EXPECT_BACKEND=1 pnpm smoke:hosted <url>` | ☐ |
| 9 | Axe: 0 serious/critical on 3 key pages | axe report | ☐ |
| 10 | Lighthouse a11y 100, LCP < 2.5 s | Lighthouse report | ☐ |
| 11 | Zoom to 200% works on mobile | Manual pinch test | ☐ |
| 12 | Brand fonts load in production | DevTools → Network → fonts.gstatic.com 200 | ☐ |

**Checks 1–7 + 9–12 → about 9.6. All 12 → 9.9.** A score of 10.0 would need the full persona simulation and WCAG conformance review that the report placed out of scope.

---

## 8. Traceability (issue → fix → test)

| Issue | Fix | Verified by |
|---|---|---|
| SEC-01 cross-spawn | workspace override | Check 1, `pnpm why cross-spawn` |
| SEC-02 release-age gate | `minimumReleaseAge: 1440`, frozen lockfile | Check 3 |
| SEC-03 Python CVEs + drift | requirements split + `requirements.lock` | Check 2, CI backend job |
| HOST-01 API returns HTML | `/api/*` rule above catch-all | `release-guards.test.ts`, check 7 |
| HOST-02 CSP | production CSP | `smoke-hosted.mjs` CSP check, check 12 |
| A11Y-01 zoom | viewport meta | `release-guards.test.ts`, check 11 |
| A11Y-02 contrast | badge colours and sizes | Check 9 |
| A11Y-03 nested main | Layout-owned `main` | `release-guards.test.ts` |
| A11Y-04 skip link | Layout | Keyboard Tab from page load |
| PERF-01/02 bundle | lazy Copilot, chunking, budget | Check 6 |

---

## 9. Rollback

Each fix is independent. To undo one, revert only that file:

```bash
git checkout main -- <file>
```

For example, if the stricter CSP breaks something you can't fix right away, revert `netlify.toml` alone. The other fixes stay in place.

---

*Prepared 2 December 2026 from the repository's `main` branch and the Codex test report. Every file path and line in the patch was read from the live repository; nothing is invented.*
