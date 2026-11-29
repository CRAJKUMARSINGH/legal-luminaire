"""Authorisation dependencies (SE-01).

Middleware resolves *who* you are; these decide *what* you may touch.
Path case IDs are enforced in ``api.auth.auth_middleware`` (the path is
visible there); this module closes the body-param hole: any JSON body
carrying ``case_id`` is checked against the same rules.
"""
from __future__ import annotations

import logging
from typing import Any, Optional

from fastapi import HTTPException, Request

from auth import store
from auth.principal import AuthPrincipal, PrincipalKind

logger = logging.getLogger(__name__)

_SESSION_COOKIE = "ll_session"
_CSRF_COOKIE = "ll_csrf"
_CSRF_HEADER = "x-csrf-token"


def get_principal(request: Request) -> Optional[AuthPrincipal]:
    """Principal attached by auth_middleware, or None in dev/no-auth mode."""
    return getattr(request.state, "principal", None)


def _deny(case_id: str, principal: AuthPrincipal) -> HTTPException:
    """Non-disclosing 404 for OIDC users; scoped API keys keep 403."""
    if principal.kind is PrincipalKind.OIDC_USER:
        return HTTPException(status_code=404, detail="Not found.")
    return HTTPException(
        status_code=403,
        detail=f"Not authorized to access case '{case_id}'.",
    )


def check_case_access(principal: AuthPrincipal, case_id: str) -> None:
    """Single authorisation rule shared by middleware and dependencies.

    - service/admin keys: allowed (scoped keys pre-filtered by caller)
    - scoped keys: must list the case
    - OIDC users: must own or be a member of the case
    """
    if principal.is_admin:
        return
    if not principal.scope_allows(case_id):
        raise _deny(case_id, principal)
    if principal.kind is PrincipalKind.OIDC_USER:
        if not store.is_case_member(case_id, principal.user_id):
            logger.info(
                "authz_denied",
                extra={"event": "case_access_denied", "case_id": case_id,
                       "user_id": principal.user_id, "kind": principal.kind.value},
            )
            raise _deny(case_id, principal)


async def require_case_body_access(request: Request) -> None:
    """App-level dependency: authorise ``case_id`` carried in the JSON body.

    Registered once on the FastAPI app so every router is covered without
    touching route signatures. No-ops when there is no principal (dev mode)
    or the body carries no ``case_id``.
    """
    principal = get_principal(request)
    if principal is None:
        return
    ctype = request.headers.get("content-type", "")
    if "application/json" not in ctype:
        return
    try:
        body = await request.json()
    except Exception:
        return
    if not isinstance(body, dict):
        return
    case_id = body.get("case_id")
    if not case_id or not isinstance(case_id, str):
        return
    check_case_access(principal, case_id)


def session_cookie_name() -> str:
    return _SESSION_COOKIE


def csrf_cookie_name() -> str:
    return _CSRF_COOKIE


def csrf_header_name() -> str:
    return _CSRF_HEADER
