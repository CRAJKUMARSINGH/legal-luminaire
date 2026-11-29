"""Authorization Code + PKCE verification. RS256 only. Fail closed."""
from __future__ import annotations

import base64
import hashlib
import secrets
import time
from dataclasses import dataclass
from urllib.parse import urlencode

import httpx
import jwt
from jwt import InvalidTokenError

from config import settings

ALLOWED_ALGS = ("RS256",)
_CLOCK_SKEW = 60


class OIDCError(Exception):
    """Any verification failure. Caller maps to 401."""


@dataclass(slots=True)
class _Jwks:
    keys: dict[str, dict]
    fetched_at: float


_cache: _Jwks | None = None


async def _discovery() -> dict:
    async with httpx.AsyncClient(timeout=5.0) as c:
        r = await c.get(f"{settings.oidc_issuer.rstrip('/')}/.well-known/openid-configuration")
        r.raise_for_status()
        return r.json()


async def _jwks() -> dict[str, dict]:
    global _cache
    if _cache and time.time() - _cache.fetched_at < settings.oidc_jwks_ttl:
        return _cache.keys
    doc = await _discovery()
    async with httpx.AsyncClient(timeout=5.0) as c:
        r = await c.get(doc["jwks_uri"])
        r.raise_for_status()
        keys = {k["kid"]: k for k in r.json()["keys"]}
    _cache = _Jwks(keys=keys, fetched_at=time.time())
    return keys


def pkce_pair() -> tuple[str, str]:
    verifier = base64.urlsafe_b64encode(secrets.token_bytes(48)).rstrip(b"=").decode()
    challenge = base64.urlsafe_b64encode(
        hashlib.sha256(verifier.encode()).digest()
    ).rstrip(b"=").decode()
    return verifier, challenge


async def authorize_url(state: str, nonce: str, challenge: str, redirect_uri: str) -> str:
    doc = await _discovery()
    return doc["authorization_endpoint"] + "?" + urlencode({
        "response_type": "code",
        "client_id": settings.oidc_client_id,
        "redirect_uri": redirect_uri,
        "scope": "openid email profile",
        "state": state,
        "nonce": nonce,
        "code_challenge": challenge,
        "code_challenge_method": "S256",
    })


async def exchange_code(code: str, verifier: str, redirect_uri: str) -> dict:
    doc = await _discovery()
    async with httpx.AsyncClient(timeout=10.0) as c:
        r = await c.post(doc["token_endpoint"], data={
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": redirect_uri,
            "client_id": settings.oidc_client_id,
            "client_secret": settings.oidc_client_secret,
            "code_verifier": verifier,
        })
    if r.status_code != 200:
        raise OIDCError(f"token endpoint {r.status_code}")
    return r.json()


async def verify_id_token(raw: str, expected_nonce: str) -> dict:
    try:
        header = jwt.get_unverified_header(raw)
    except InvalidTokenError as e:
        raise OIDCError(f"malformed header: {e}") from e
    if header.get("alg") not in ALLOWED_ALGS:
        raise OIDCError(f"alg {header.get('alg')} not allowed")

    keys = await _jwks()
    jwk = keys.get(header.get("kid", ""))
    if jwk is None:
        raise OIDCError("unknown kid")

    try:
        claims = jwt.decode(
            raw,
            jwt.PyJWK(jwk).key,
            algorithms=list(ALLOWED_ALGS),
            audience=settings.oidc_client_id,
            issuer=settings.oidc_issuer.rstrip("/"),
            leeway=_CLOCK_SKEW,
            options={"require": ["iss", "sub", "aud", "exp", "iat", "nonce"]},
        )
    except InvalidTokenError as e:
        raise OIDCError(str(e)) from e

    if not secrets.compare_digest(claims["nonce"], expected_nonce):
        raise OIDCError("nonce mismatch")
    azp = claims.get("azp")
    if azp is not None and azp != settings.oidc_client_id:
        raise OIDCError("azp mismatch")
    return claims
