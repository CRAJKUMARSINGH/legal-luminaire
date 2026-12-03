# Legal Luminaire 9.9 remediation guide

Use the [release checklist](CODEX_99_CHECKLIST.md) to record evidence against the exact commit and deployment under review. The Grok notes proposed a 9.9 target. Their estimated baseline and point gains need an independent audit before they can serve as scores.

## 1. Establish a reproducible baseline

Use Node 22, pnpm 10.11.0 from the root package manifest, and the Python 3.11 version family used by CI. Run the following from a clean checkout. Activate a Python virtual environment before installing backend requirements.

```sh
pnpm install --frozen-lockfile
python -m pip install -r artifacts/legal-luminaire/backend/requirements.txt ruff
pnpm launch:gate
```

Record the tool versions, commit, and complete results on Linux and Windows. The gate covers selected Ruff checks, workspace typechecking, the seeder contract, frontend tests and build, and backend pytest. Review the separate CI results for tutorial-pair validation and offline browser smoke. Confirm required checks in repository rules before relying on them for merge protection.

Keep the [documentation index](DOCUMENTATION_INDEX.md) as the maintainer entry point. Before moving a directory, check references in builds, deployments, CI, tests, fixtures, links, and support procedures. Keep the tree cleanup reviewable by listing each candidate and its verified consumers.

## 2. Restore deployment readiness

The Netlify homepage and drafting deep link passed the 2 December 2026 HTTP check. The same-origin health request returned HTTP 200 HTML. The production and staging Fly hostnames in `netlify.toml` could not be resolved from the test runner. Establish the approved API origins and verify their health directly. Deploy a preview with its API rule ahead of the SPA fallback and run the gate again against that exact preview.

```sh
node scripts/check-netlify-release.mjs https://legal-luminaire.netlify.app
```

The [manual GitHub Actions smoke workflow](../.github/workflows/netlify-release-smoke.yml) runs the same check against production. It becomes dispatchable after the workflow reaches the default branch. A passing check requires HTML with the app root on both page routes and JSON with a configured provider and a ready index on the API route. Record the deploy SHA and repeat with a synthetic workflow in a browser before declaring the release ready.

## 3. Verify the synthetic user journey

Start with the [zero-key demo instructions](../README.md). Verify a first visit, opening a demo case from an empty workspace, paired examples and Rajasthan tutorial discovery, case-stage navigation, English and Hindi drafting, and download. Check keyboard navigation, error recovery, and direct route loading. Capture repeatable browser evidence against the deployed frontend.

Make the [contributor workflow](../CONTRIBUTING.md) point to the same launch gate, evidence expectations, and citation rules. Use the [canonical runtime ADR](adr/ADR-009-canonical-runtime.md) as the architecture entry point.

## 4. Close blockers with their own evidence

Track status, owner, and acceptance criteria in the [release readiness records](RELEASE_READINESS.md). Prove cross-user case isolation on staging for SE-01. Obtain qualified review and authoritative documents for source promotion. Reassess dependency advisories against the resolved deployment environment and record any exception and its owner. Keep the synthetic-only boundaries and court-use restrictions in force until the corresponding criteria pass.

Run the Fact-Fit, citation blocking, redaction, and export regressions. Record test paths, results, and skips so a reviewer can reproduce the safety evidence. Request the independent audit after the checklist is complete.
