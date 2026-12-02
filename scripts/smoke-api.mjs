#!/usr/bin/env node
/**
 * P-02 — Smoke test for the deployed Netlify → Fly proxy path.
 *
 * Usage:
 *   node scripts/smoke-api.mjs
 *   PROXY_ORIGIN=https://deploy-preview-42--legal-luminaire.netlify.app node scripts/smoke-api.mjs
 *   LL_API_KEY=sk-… node scripts/smoke-api.mjs
 *
 * Exit 0 = all checks pass. Exit 1 = at least one check failed.
 *
 * What it proves:
 *   1. /api/v1/health returns JSON (not index.html — the SPA_FALLBACK guard)
 *   2. The backend is live with OpenAI configured and Chroma ready
 *   3. Anonymous access to /api/v1/cases is refused (auth layer is on)
 *   4. Neither cookie carries a Domain= attribute (P-09 / cross-origin cookie guard)
 */

const PROXY = process.env.PROXY_ORIGIN ?? "https://legal-luminaire.netlify.app";
const KEY   = process.env.LL_API_KEY;

let failed = false;
function check(ok, msg) {
  const icon = ok ? "ok  " : "FAIL";
  console.log(`${icon} ${msg}`);
  if (!ok) failed = true;
}

// ── 1. Health check — proves proxy is live and returns JSON ──────────────────
const res = await fetch(`${PROXY}/api/v1/health`, {
  headers: KEY ? { "X-API-Key": KEY } : {},
});
check(res.ok, `health status ${res.status}`);
const contentType = res.headers.get("content-type") ?? "";
check(
  contentType.includes("json"),
  `health is JSON (content-type: ${contentType || "(missing)"}) — SPA fallback guard`,
);

let body = {};
try { body = await res.json(); } catch { check(false, "health body is valid JSON"); }

check(body.openai_configured === true, "openai configured");
check(body.chroma_ready      === true, "chroma ready");

// ── 2. Auth layer — anonymous access to cases must be refused ────────────────
const anon = await fetch(`${PROXY}/api/v1/cases`);
check(anon.status === 401, `anonymous /api/v1/cases denied (got ${anon.status})`);

// ── 3. Cookie Domain guard (P-09) ────────────────────────────────────────────
// If the proxy is live the login endpoint issues the state cookie.
// We only need to check headers — no actual OIDC flow needed.
const loginHead = await fetch(`${PROXY}/api/v1/auth/login?return_to=%2F`, { redirect: "manual" });
const setCookieHeaders = loginHead.headers.getSetCookie?.() ?? [];
for (const hdr of setCookieHeaders) {
  check(
    !hdr.toLowerCase().includes("domain="),
    `cookie must have no Domain= attribute: ${hdr.split(";")[0]}`,
  );
  check(
    hdr.toLowerCase().includes("secure"),
    `cookie must be Secure: ${hdr.split(";")[0]}`,
  );
}

console.log(`\n${failed ? "SMOKE FAILED" : "SMOKE PASSED"} — ${PROXY}`);
process.exit(failed ? 1 : 0);
