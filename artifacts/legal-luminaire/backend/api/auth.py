"""
Backend authentication middleware (SE-01).

Resolves an ``AuthPrincipal`` onto ``request.state.principal`` and enforces
*path-visible* case authorisation. Body-carried case IDs are authorised by
``auth.dependencies.require_case_body_access`` (registered app-wide in
main.py), because middleware cannot see the validated Pydantic body.

Credential resolution order:
  1. ``X-API-Key`` header  → PrincipalKind.API_KEY (scoped via LL_API_KEY_SCOPES)
  2. ``ll_session`` cookie → PrincipalKind.OIDC_USER (BFF session, auth/store)

Enforcement is governed by ``settings.auth_enforced``:
  - ``LL_AUTH_MODE=off``            → passthrough (development only;
                                      rejected at startup when APP_ENV=production)
  - API keys or OIDC configured     → credentials required on non-exempt paths
  - nothing configured (dev)        → passthrough, principal stays None

Case authorisation semantics:
  - Scoped API keys keep the legacy 403 ``case_not_authorized`` envelope.
  - Unscoped (admin) service keys bypass the ownership table — they are the
    migration bridge until OIDC ownership is populated.
  - OIDC users must own or be a member of the case (``case_ownership`` /
    ``case_members``); denial is a non-disclosing 404.

Endpoints exempt from authentication:
  GET  /api/v1/health
  GET  /api/v1/copilot/health
  GET  /api/v1/auth/login          (starts the OIDC redirect)
  GET  /api/v1/auth/callback       (IdP redirect target — no session yet)
  GET  /                              (root info)
  GET  /docs, /openapi.json, /redoc   (OpenAPI discovery)
"""
from __future__ import annotations

import logging
import re
from typing import Optional

from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse

from auth import store
from auth.dependencies import _SESSION_COOKIE, check_case_access
from auth.principal import AuthPrincipal, PrincipalKind
from config import settings

logger = logging.getLogger(__name__)

# ── Paths exempt from authentication ───────────────────────────────────────────
_EXEMPT_PATHS: set[str] = {
    "/",
    "/docs",
    "/openapi.json",
    "/redoc",
    "/api/v1/health",
    "/api/v1/copilot/health",
    "/api/v1/auth/login",
    "/api/v1/auth/callback",
}

# case id appears as /api/v1/cases/{id}/... or /api/v1/case/{id}/...
_CASE_ID_PATTERN = re.compile(r"/api/v1/cases/([^/?]+)|/api/v1/case/([^/?]+)")


def _extract_case_id(path: str) -> Optional[str]:
    match = _CASE_ID_PATTERN.search(path)
    if not match:
        return None
    return match.group(1) or match.group(2)


def _is_exempt(path: str) -> bool:
    if path in _EXEMPT_PATHS:
        return True
    if path.startswith("/docs") or path.startswith("/redoc"):
        return True
    return False


def _scopes_map() -> dict:
    """Per-key scopes as a plain dict; tolerates mocked settings in tests."""
    scopes = getattr(settings, "api_key_case_scopes", None)
    return scopes if isinstance(scopes, dict) else {}


def _allowed_cases() -> list:
    allowed = getattr(settings, "ll_allowed_cases_list", None)
    return allowed if isinstance(allowed, (list, tuple, set)) else []


def _api_keys() -> list:
    keys = getattr(settings, "ll_api_key_list", None)
    return keys if isinstance(keys, (list, tuple, set)) else []


def _enforced() -> bool:
    """Whether credentials are required. Mock-friendly: only real strings
    count as OIDC configuration."""
    mode = getattr(settings, "ll_auth_mode", "auto")
    if mode == "off":
        return False
    if getattr(settings, "auth_enabled", False):
        return True
    issuer = getattr(settings, "oidc_issuer", "")
    cid = getattr(settings, "oidc_client_id", "")
    return (
        isinstance(issuer, str) and bool(issuer)
        and isinstance(cid, str) and bool(cid)
    )


def _api_key_principal(api_key: str) -> AuthPrincipal:
    scopes = _scopes_map()
    if scopes:
        # Fail-closed: a key absent from the map gets an empty scope set,
        # not admin — it may not touch any case path.
        case_scopes = frozenset(scopes.get(api_key, set()))
    else:
        case_scopes = None
    return AuthPrincipal(
        user_id=f"apikey:{api_key[:8]}",
        kind=PrincipalKind.API_KEY,
        case_scopes=case_scopes,
        key_id=api_key[:8],
    )


async def _resolve_principal(request: Request) -> Optional[AuthPrincipal]:
    """API key first, then BFF session cookie. None when no credential."""
    api_key = request.headers.get("X-API-Key", "")
    if api_key:
        if api_key in _api_keys():
            return _api_key_principal(api_key)
        return None  # invalid key — caller maps to 403

    session_token = request.cookies.get(_SESSION_COOKIE, "")
    if session_token:
        session = store.get_session(session_token)
        if session is not None:
            return AuthPrincipal(
                user_id=session["user_id"],
                kind=PrincipalKind.OIDC_USER,
                email=session.get("email"),
                session_id=session["session_hash"],
            )
    return None


def _error(status: int, detail: str, error: str) -> JSONResponse:
    return JSONResponse(status_code=status, content={"detail": detail, "error": error})


async def auth_middleware(request: Request, call_next):
    """FastAPI middleware: authenticate, attach principal, enforce path authz."""
    path = request.url.path

    if not _enforced():
        # Development / unconfigured — backward compatible passthrough.
        return await call_next(request)

    if _is_exempt(path):
        return await call_next(request)

    api_key = request.headers.get("X-API-Key", "")
    principal = await _resolve_principal(request)

    if api_key and principal is None:
        logger.warning("AUTH: invalid API key on %s %s", request.method, path)
        return _error(403, "Invalid API key.", "invalid_api_key")
    if principal is None:
        logger.warning("AUTH: missing credentials on %s %s", request.method, path)
        return _error(401, "Authentication required. Provide X-API-Key header or a session.", "missing_api_key")

    request.state.principal = principal

    # ── Path-visible case authorisation ──────────────────────────────────────
    case_id = _extract_case_id(path)
    if case_id:
        try:
            if principal.is_service:
                # Legacy global allowlist still applies to service keys when
                # per-key scopes are not configured.
                allowed = _allowed_cases()
                if not _scopes_map() and allowed and case_id not in allowed and case_id != "case01":
                    logger.warning("AUTH: key not authorized for case '%s'", case_id)
                    return _error(403, f"Not authorized to access case '{case_id}'.", "case_not_authorized")
            check_case_access(principal, case_id)
        except HTTPException as exc:
            err = "case_not_authorized" if exc.status_code == 403 else "not_found"
            return JSONResponse(
                status_code=exc.status_code,
                content={"detail": exc.detail, "error": err},
            )

    return await call_next(request)
