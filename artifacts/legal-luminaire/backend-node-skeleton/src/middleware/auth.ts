/**
 * Backend authentication middleware (SE-01) — mirrors backend/api/auth.py.
 *
 * Resolves an `AuthPrincipal` onto `req.principal` and enforces *path-visible*
 * case authorisation. Body-carried case IDs are authorised by
 * `auth/dependencies.requireCaseBodyAccess` (registered app-wide in app.ts).
 *
 * Credential resolution order:
 *   1. `X-API-Key` header  -> PrincipalKind.API_KEY (scoped via LL_API_KEY_SCOPES)
 *   2. `ll_session` cookie -> PrincipalKind.OIDC_USER (BFF session, auth/store)
 *
 * Enforcement is governed by `settings.authEnforced`:
 *   - LL_AUTH_MODE=off             -> passthrough (development only)
 *   - API keys or OIDC configured  -> credentials required on non-exempt paths
 *   - nothing configured (dev)     -> passthrough, principal stays null
 *
 * Endpoints exempt from authentication:
 *   GET  /api/v1/health
 *   GET  /api/v1/copilot/health
 *   GET  /api/v1/auth/login          (starts the OIDC redirect)
 *   GET  /api/v1/auth/callback       (IdP redirect target — no session yet)
 *   GET  /                              (root info)
 *   GET  /docs, /openapi.json, /redoc   (OpenAPI discovery)
 */
import type { NextFunction, Request, Response } from "express";

import { AuthPrincipal, PrincipalKind } from "../auth/principal";
import { HttpError, SESSION_COOKIE, checkCaseAccess, type AuthenticatedRequest } from "../auth/dependencies";
import { getSession } from "../auth/store";
import { settings } from "../config";

const EXEMPT_PATHS = new Set<string>([
  "/",
  "/docs",
  "/openapi.json",
  "/redoc",
  "/api/v1/health",
  "/api/v1/copilot/health",
  "/api/v1/auth/login",
  "/api/v1/auth/callback",
]);

// case id appears as /api/v1/cases/{id}/... or /api/v1/case/{id}/...
const CASE_ID_PATTERN = /\/api\/v1\/cases\/([^/?]+)|\/api\/v1\/case\/([^/?]+)/;

function extractCaseId(path: string): string | null {
  const match = CASE_ID_PATTERN.exec(path);
  if (match === null) return null;
  return match[1] ?? match[2] ?? null;
}

function isExempt(path: string): boolean {
  if (EXEMPT_PATHS.has(path)) return true;
  if (path.startsWith("/docs") || path.startsWith("/redoc")) return true;
  return false;
}

function enforced(): boolean {
  if (settings.llAuthMode === "off") return false;
  return settings.authEnabled || settings.oidcEnabled;
}

function apiKeyPrincipal(apiKey: string): AuthPrincipal {
  const scopes = settings.apiKeyCaseScopes;
  // Fail-closed: a key absent from the map gets an empty scope set, not admin.
  const caseScopes = Object.keys(scopes).length > 0 ? new Set(scopes[apiKey] ?? []) : null;
  return new AuthPrincipal({
    userId: `apikey:${apiKey.slice(0, 8)}`,
    kind: PrincipalKind.API_KEY,
    caseScopes,
    keyId: apiKey.slice(0, 8),
  });
}

/** API key first, then BFF session cookie. Null when there is no credential. */
function resolvePrincipal(req: Request): AuthPrincipal | null {
  const apiKeyHeader = req.headers["x-api-key"];
  const apiKey = typeof apiKeyHeader === "string" ? apiKeyHeader : "";
  if (apiKey !== "") {
    if (settings.llApiKeyList.includes(apiKey)) return apiKeyPrincipal(apiKey);
    return null; // invalid key — caller maps to 403
  }

  const sessionToken = (req.cookies?.[SESSION_COOKIE] as string | undefined) ?? "";
  if (sessionToken !== "") {
    const session = getSession(sessionToken);
    if (session !== undefined) {
      return new AuthPrincipal({
        userId: session.user_id,
        kind: PrincipalKind.OIDC_USER,
        email: session.email ?? null,
        sessionId: session.session_hash,
      });
    }
  }
  return null;
}

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const path = req.path;

  if (!enforced()) {
    // Development / unconfigured — backward compatible passthrough.
    return next();
  }
  if (isExempt(path)) return next();

  const apiKeyHeader = req.headers["x-api-key"];
  const apiKey = typeof apiKeyHeader === "string" ? apiKeyHeader : "";
  const principal = resolvePrincipal(req);

  if (apiKey !== "" && principal === null) {
    res.status(403).json({ detail: "Invalid API key.", error: "invalid_api_key" });
    return;
  }
  if (principal === null) {
    res.status(401).json({
      detail: "Authentication required. Provide X-API-Key header or a session.",
      error: "missing_api_key",
    });
    return;
  }

  (req as AuthenticatedRequest).principal = principal;

  // ── Path-visible case authorisation ────────────────────────────────────────
  const caseId = extractCaseId(path);
  if (caseId !== null) {
    if (principal.isService) {
      // Legacy global allowlist still applies to service keys when per-key
      // scopes are not configured.
      const allowed = settings.llAllowedCasesList;
      if (
        Object.keys(settings.apiKeyCaseScopes).length === 0 &&
        allowed.length > 0 &&
        !allowed.includes(caseId) &&
        caseId !== "case01"
      ) {
        res.status(403).json({
          detail: `Not authorized to access case '${caseId}'.`,
          error: "case_not_authorized",
        });
        return;
      }
    }
    try {
      checkCaseAccess(principal, caseId);
    } catch (err) {
      if (err instanceof HttpError) {
        const errorName = err.status === 403 ? "case_not_authorized" : "not_found";
        res.status(err.status).json({ detail: err.message, error: errorName });
        return;
      }
      throw err;
    }
  }

  next();
}
