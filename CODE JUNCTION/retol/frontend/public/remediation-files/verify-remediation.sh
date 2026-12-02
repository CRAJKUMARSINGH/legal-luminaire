#!/usr/bin/env bash
# verify-remediation.sh — post-remediation verification sweep
# Run from the repo root of artifacts/legal-luminaire AFTER patches 001–007.
# Maps to AUDIT-REPORT-v1.0.md §"Remediation order" and the guide's §5 matrix.
set -uo pipefail

PASS=0; FAIL=0
check() { # check <label> <cmd...>
  local label="$1"; shift
  echo "\n=== $label ==="
  if "$@"; then echo "[PASS] $label"; PASS=$((PASS+1));
  else echo "[FAIL] $label"; FAIL=$((FAIL+1)); fi
}

echo "Legal Luminaire — remediation verification sweep"

# 1. Node advisories (S-1)
check "pnpm audit (0 critical/high)" pnpm audit --prod

# 2. Frontend build + bundle size (P-1)
check "production build (no chunk warning expected)" pnpm build

# 3. TypeScript (three configs, per audit)
check "app tsc --noEmit"    pnpm exec tsc -p tsconfig.json --noEmit
check "test tsc --noEmit"   pnpm exec tsc -p tsconfig.test.json --noEmit
check "script tsc --noEmit" pnpm exec tsc -p tsconfig.scripts.json --noEmit

# 4. Lint
check "Ruff" ruff check .

# 5. Frontend tests (baseline: 431 passing / 23 files)
check "vitest" pnpm vitest run

# 6. Backend tests (baseline: 267 passed / 11 skipped)
check "pytest" pytest

# 7. Hosted API smoke (H-1) — must return JSON now
check "smoke-api.mjs" node scripts/smoke-api.mjs

echo "\n==============================="
echo "PASS: $PASS   FAIL: $FAIL"
echo "Manual steps NOT covered by this script:"
echo "  - pip-audit in a CLEAN venv (S-2)   : python3.11 -m venv .venv-audit && pip-audit"
echo "  - axe contrast + landmark + zoom    : re-scan Home / Brief Workspace / tutorial"
echo "  - synthetic brief END-TO-END via the public origin"
echo "  - Lighthouse / Web Vitals baseline  : first measurement (record it)"
echo "  - 90-probe navigation crawl + 3 flag-gated route probes"
echo "  - Windows clean-install via the documented shim (B-1)"
exit $((FAIL > 0 ? 1 : 0))
