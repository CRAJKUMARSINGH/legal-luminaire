/**
 * Authorisation dependencies (SE-01) — mirrors backend/auth/dependencies.py.
 *
 * Middleware resolves *who* you are; these decide *what* you may touch. Path
 * case IDs are enforced in `middleware/auth.ts` (the path is visible there);
 * this module closes the body-param hole: any JSON body carrying `case_id` is
 * checked against the same rules.
 */
import type { NextFunction, Request, Response } from "express";

import { AuthPrincipal, PrincipalKind } from "./principal";
import { isCaseMember } from "./store";

export const SESSION_COOKIE = "ll_session";
export const CSRF_COOKIE = "ll_csrf";
export const CSRF_HEADER = "x-csrf-token";

/** Request augmented with the principal resolved by the auth middleware. */
export interface AuthenticatedRequest extends Request {
  principal?: AuthPrincipal | null;
}

/** Error carrying an HTTP status; mapped to a JSON envelope by the error handler. */
export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

/** Principal attached by the auth middleware, or null in dev/no-auth mode. */
export function getPrincipal(req: Request): AuthPrincipal | null {
  return (req as AuthenticatedRequest).principal ?? null;
}

/** Non-disclosing 404 for OIDC users; scoped API keys keep 403. */
function deny(caseId: string, principal: AuthPrincipal): HttpError {
  if (principal.kind === PrincipalKind.OIDC_USER) {
    return new HttpError(404, "Not found.");
  }
  return new HttpError(403, `Not authorized to access case '${caseId}'.`);
}

/**
 * Single authorisation rule shared by middleware and dependencies.
 * - service/admin keys: allowed (scoped keys pre-filtered by caller)
 * - scoped keys: must list the case
 * - OIDC users: must own or be a member of the case
 */
export function checkCaseAccess(principal: AuthPrincipal, caseId: string): void {
  if (principal.isAdmin) return;
  if (!principal.scopeAllows(caseId)) throw deny(caseId, principal);
  if (principal.kind === PrincipalKind.OIDC_USER) {
    if (!isCaseMember(caseId, principal.userId)) throw deny(caseId, principal);
  }
}

/**
 * App-level middleware: authorise a `case_id` carried in the JSON body.
 * No-ops when there is no principal (dev mode) or the body carries no `case_id`.
 */
export function requireCaseBodyAccess(req: Request, _res: Response, next: NextFunction): void {
  const principal = getPrincipal(req);
  if (principal === null) return next();

  const contentType = req.headers["content-type"];
  if (typeof contentType !== "string" || !contentType.includes("application/json")) return next();

  const body: unknown = req.body;
  if (typeof body !== "object" || body === null || Array.isArray(body)) return next();

  const caseId = (body as Record<string, unknown>).case_id;
  if (typeof caseId !== "string" || caseId === "") return next();

  try {
    checkCaseAccess(principal, caseId);
    next();
  } catch (err) {
    next(err);
  }
}

export function sessionCookieName(): string {
  return SESSION_COOKIE;
}

export function csrfCookieName(): string {
  return CSRF_COOKIE;
}

export function csrfHeaderName(): string {
  return CSRF_HEADER;
}
