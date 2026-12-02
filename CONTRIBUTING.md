# Contributing to Legal Luminaire

Welcome! 👋 Legal Luminaire is an accuracy-first AI legal workbench for Indian courts, and it is better because people like you take the time to improve it. **We welcome first-time contributors** — you do not need to be a lawyer or a senior engineer to help. Better docs, clearer error messages, a sharper test, or a well-argued issue all count.

If you are unsure where to start, open an issue or a discussion and say hello. We would rather help you land a small, correct change than watch you struggle with a big one.

## Code of Conduct

This project follows the [Contributor Covenant v2.1](CODE_OF_CONDUCT.md). By participating, you agree to uphold it. Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before you contribute.

## Ground Rules (Accuracy + Safety — NON-NEGOTIABLE)

These four rules protect the project's core promise. They are not style preferences — a pull request that breaks one of them will not be merged.

1. **Traceable citations:** add a verification tier and source URL for every authority. Keep `PENDING` citations out of court-use drafts and exports.
2. **Synthetic vs real:** demo assets must be clearly marked SYNTHETIC / DEMO.
3. **No secrets:** do not commit .env, API keys, credentials, or private case documents.
4. **Respect governance:** follow [docs/accuracy-governance/ACCURACY_RULES.md](docs/accuracy-governance/ACCURACY_RULES.md).

## Dev Quickstart

### Frontend (React + TypeScript + Vite)

```bash
# Windows (PowerShell)
git clone https://github.com/CRAJKUMARSINGH/legal-luminaire.git
cd legal-luminaire
pnpm install --frozen-lockfile
pnpm --filter @workspace/legal-luminaire run dev
# Opens at http://localhost:5173
```

```bash
# macOS / Linux (bash)
git clone https://github.com/CRAJKUMARSINGH/legal-luminaire.git
cd legal-luminaire
pnpm install --frozen-lockfile
pnpm --filter @workspace/legal-luminaire run dev
# Opens at http://localhost:5173
```

### Backend (FastAPI — optional)

```powershell
# Windows (PowerShell)
cd artifacts/legal-luminaire/backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn main:app --reload
```

```bash
# macOS / Linux (bash)
cd artifacts/legal-luminaire/backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload
```

### Before submitting a PR

For the full release gate, use Node 22 (`.nvmrc`), pnpm 10.11.0 (`packageManager`), and Python 3.11, which matches backend CI. In an active Python virtual environment, run these commands from the repository root.

```bash
python -m pip install -r artifacts/legal-luminaire/backend/requirements-dev.txt
pnpm launch:gate
```

For frontend-only changes, run the applicable quick checks from the repository root.

```bash
# Windows (PowerShell) / macOS / Linux (bash)
pnpm --filter @workspace/legal-luminaire run typecheck   # must exit 0
pnpm --filter @workspace/legal-luminaire run test        # frontend suite must pass
pnpm --filter @workspace/legal-luminaire run build       # must build cleanly
python -m compileall artifacts/legal-luminaire/backend   # backend syntax check
```

## Pull Request Guidelines

1. **Small, focused PRs** — one feature or fix per PR.
2. **PR title format:** `[area] short description` (for example, `[citation-gate] block unverified authorities on export`).
3. **Branch name:** `feat/your-feature` or `fix/your-bug`.
4. **PR description** must include:
   - What problem it solves
   - How to test it
   - Whether it affects any Accuracy Rules
5. **Changelog:** mention user-visible changes so they can be captured in [CHANGELOG.md](CHANGELOG.md).
6. **Issue link:** link the issue with `Closes #<number>` when one exists.
7. **New features** must be behind a `VITE_FF_*` feature flag defaulting to `false`.
8. **New pages** must be added to [src/routes.tsx](artifacts/legal-luminaire/src/routes.tsx) only — additive, never replace `App.tsx`.

## Adding Demo / Test Assets

- Use the `test-assets/` folder for reusable templates.
- All test data must be completely synthetic — no real names, FIR numbers, or orders.
- Add **SYNTHETIC / DEMO** labels to any UI that shows demo data.
- Keep asset file names stable so existing tests and links keep working.
- Windows is case-insensitive: two assets that differ only by letter case will collide on a contributor's machine even when they are distinct on Linux/macOS.

## Bug Reports & Feature Requests

Please use our GitHub issue forms so the details we need are captured up front:

- 🐛 [Bug report](.github/ISSUE_TEMPLATE/bug_report.yml)
- 💡 [Feature request](.github/ISSUE_TEMPLATE/feature_request.yml)
- 🏛️ [Legal-domain request](.github/ISSUE_TEMPLATE/legal-domain-request.md)

**Never include real client data, PII, or actual case documents in an issue.** Redact or synthesise first.

## Community

Accuracy-first is a culture, not a checkbox. Whether you are fixing a typo, adding a precedent, or challenging an assumption in the accuracy rules, you are making Indian legal practice a little more rigorous. Pull requests are warmly invited, questions are always welcome, and first-time contributors get extra patience — everyone started somewhere. ⚖️
