"""SE-01 BFF auth routes — OIDC login/callback/logout/me + membership admin.

Mounted under /api/v1. The SPA never handles tokens: login redirects to the
IdP, the callback exchanges the code server-side, and an opaque session token
lives only in an HttpOnly cookie.
"""
from __future__ import annotations

import logging
import secrets
from typing import Optional

from fastapi import APIRouter, HTTPException, Request, Response
from fastapi.responses import JSONResponse, RedirectResponse
from pydantic import BaseModel

from auth import oidc, store
from auth.dependencies import (
    _CSRF_COOKIE,
    _CSRF_HEADER,
    _SESSION_COOKIE,
    get_principal,
)
from auth.principal import PrincipalKind
from config import settings

logger = logging.getLogger(__name__)
router = APIRouter()

_STATE_COOKIE = "ll_oidc_state"


def _redirect_uri(request: Request) -> str:
    if settings.oidc_redirect_uri:
        return settings.oidc_redirect_uri
    return str(request.base_url).rstrip("/") + "/api/v1/auth/callback"


def _safe_return_to(value: Optional[str]) -> str:
    """Only same-origin relative paths may be returned to after login."""
    if not value or not value.startswith("/") or value.startswith("//"):
        return "/"
    return value


def _set_session_cookies(response: Response, session_token: str, csrf: str) -> None:
    secure = settings.app_env == "production"
    response.set_cookie(
        _SESSION_COOKIE, session_token,
        max_age=settings.ll_session_ttl,
        httponly=True, secure=secure, samesite="lax", path="/",
    )
    response.set_cookie(
        _CSRF_COOKIE, csrf,
        max_age=settings.ll_session_ttl,
        httponly=False, secure=secure, samesite="lax", path="/",
    )


@router.get("/auth/login")
async def auth_login(request: Request, return_to: str = "/"):
    """Start the OIDC Authorization Code + PKCE flow."""
    if not settings.oidc_enabled:
        raise HTTPException(status_code=503, detail="OIDC is not configured.")
    state = secrets.token_urlsafe(24)
    nonce = secrets.token_urlsafe(24)
    verifier, challenge = oidc.pkce_pair()
    store.save_login_state(state, nonce, verifier, _safe_return_to(return_to))
    url = await oidc.authorize_url(state, nonce, challenge, _redirect_uri(request))
    resp = RedirectResponse(url, status_code=302)
    resp.set_cookie(
        _STATE_COOKIE, state, max_age=600,
        httponly=True, secure=settings.app_env == "production",
        samesite="lax", path="/",
    )
    return resp


@router.get("/auth/callback")
async def auth_callback(request: Request, code: str = "", state: str = ""):
    """Complete the flow: verify state+nonce, exchange code, open a session."""
    if not settings.oidc_enabled:
        raise HTTPException(status_code=503, detail="OIDC is not configured.")

    cookie_state = request.cookies.get(_STATE_COOKIE, "")
    if not state or not cookie_state or not secrets.compare_digest(state, cookie_state):
        raise HTTPException(status_code=401, detail="Invalid login state.")
    row = store.consume_login_state(state)
    if row is None:
        raise HTTPException(status_code=401, detail="Login state expired or unknown.")

    try:
        tokens = await oidc.exchange_code(code, row["code_verifier"], _redirect_uri(request))
        claims = await oidc.verify_id_token(tokens["id_token"], row["nonce"])
    except oidc.OIDCError as e:
        logger.warning("oidc_callback_failed: %s", e)
        raise HTTPException(status_code=401, detail="Identity verification failed.")

    user_id = f"{claims['iss']}:{claims['sub']}"
    session_token = store.create_session(
        user_id=user_id,
        email=claims.get("email"),
        idp_sid=claims.get("sid"),
    )
    csrf = secrets.token_urlsafe(24)

    dest = row.get("return_to") or "/"
    resp = RedirectResponse(dest, status_code=302)
    _set_session_cookies(resp, session_token, csrf)
    resp.delete_cookie(_STATE_COOKIE, path="/")
    logger.info(
        "auth_event",
        extra={"event": "login", "user_id": user_id, "email": claims.get("email")},
    )
    return resp


@router.post("/auth/logout")
async def auth_logout(request: Request):
    """Revoke the BFF session. CSRF-protected via double-submit cookie."""
    token = request.cookies.get(_SESSION_COOKIE, "")
    csrf_cookie = request.cookies.get(_CSRF_COOKIE, "")
    csrf_header = request.headers.get(_CSRF_HEADER, "")
    if not csrf_cookie or not csrf_header or not secrets.compare_digest(csrf_cookie, csrf_header):
        raise HTTPException(status_code=403, detail="CSRF check failed.")
    if token:
        store.revoke_session(token)
        logger.info("auth_event", extra={"event": "logout"})
    resp = JSONResponse({"success": True})
    resp.delete_cookie(_SESSION_COOKIE, path="/")
    resp.delete_cookie(_CSRF_COOKIE, path="/")
    return resp


@router.get("/auth/me")
async def auth_me(request: Request):
    """Return the current principal (or 401 when unauthenticated)."""
    principal = get_principal(request)
    if principal is None:
        raise HTTPException(status_code=401, detail="Not authenticated.")
    return {
        "user_id": principal.user_id,
        "kind": principal.kind.value,
        "email": principal.email,
        "display_name": principal.display_name,
        "is_admin": principal.is_admin,
        "cases": store.list_user_cases(principal.user_id) if principal.kind is PrincipalKind.OIDC_USER else None,
    }


class MemberGrant(BaseModel):
    user_id: str
    role: str = "reader"


@router.post("/auth/cases/{case_id}/owner")
async def grant_case_owner(case_id: str, request: Request):
    """Admin-only: assign case ownership (bootstrap / support tool)."""
    principal = get_principal(request)
    if principal is None or not principal.is_admin:
        raise HTTPException(status_code=403, detail="Admin principal required.")
    body = await request.json()
    user_id = body.get("user_id", "")
    if not user_id:
        raise HTTPException(status_code=422, detail="user_id required.")
    store.grant_owner(case_id, user_id)
    logger.info("auth_event", extra={"event": "case_owner_granted", "case_id": case_id, "user_id": user_id})
    return {"success": True, "case_id": case_id, "owner_user_id": user_id}


@router.post("/auth/cases/{case_id}/members")
async def grant_case_member(case_id: str, body: MemberGrant, request: Request):
    """Admin-only: add a case member (reader/writer)."""
    principal = get_principal(request)
    if principal is None or not principal.is_admin:
        raise HTTPException(status_code=403, detail="Admin principal required.")
    if not store.grant_member(case_id, body.user_id, body.role):
        raise HTTPException(status_code=404, detail="Case has no owner; grant ownership first.")
    logger.info("auth_event", extra={"event": "case_member_granted", "case_id": case_id, "user_id": body.user_id, "role": body.role})
    return {"success": True, "case_id": case_id, "user_id": body.user_id, "role": body.role}
