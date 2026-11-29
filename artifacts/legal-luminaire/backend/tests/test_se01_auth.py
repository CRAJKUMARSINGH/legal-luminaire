"""SE-01 — OIDC principal, BFF sessions, case ownership, body-param authz.

Covers the blocker matrix at unit/dependency level (no live IdP):
- principal scope semantics (scoped keys fail closed, case01 bypass)
- session lifecycle: create / expiry / revocation
- ownership: owner + member pass, stranger denied with non-disclosing 404
- body-param case_id authorisation via require_case_body_access
- OIDC helpers: PKCE pair, alg rejection, nonce/azp checks
"""
import time
from types import SimpleNamespace

import pytest
from fastapi import HTTPException

from auth import oidc, store
from auth.dependencies import check_case_access, require_case_body_access
from auth.principal import AuthPrincipal, PrincipalKind


# ── Fixtures ──────────────────────────────────────────────────────────────────

@pytest.fixture()
def auth_db(tmp_path, monkeypatch):
    db = tmp_path / "auth.db"
    store.reset_for_tests(str(db))
    monkeypatch.setattr("config.settings.auth_db_path", str(db))
    # store._path caches _db_path globally; reset_for_tests already repoints it
    yield db
    store.reset_for_tests(str(tmp_path / "auth-teardown.db"))


def _user(uid="iss:sub-1"):
    return AuthPrincipal(user_id=uid, kind=PrincipalKind.OIDC_USER, email="a@b.c")


def _key(scopes=None):
    return AuthPrincipal(
        user_id="apikey:test", kind=PrincipalKind.API_KEY,
        case_scopes=None if scopes is None else frozenset(scopes),
    )


# ── Principal semantics ───────────────────────────────────────────────────────

def test_admin_key_allows_everything():
    check_case_access(_key(), "any-case")  # no raise


def test_scoped_key_denied_unlisted_case_403():
    with pytest.raises(HTTPException) as e:
        check_case_access(_key({"TC-01"}), "TC-99")
    assert e.value.status_code == 403


def test_scoped_key_empty_scope_denies_all():
    """Key absent from the scopes map gets an empty frozenset — fail closed."""
    p = _key(set())
    assert not p.is_admin
    with pytest.raises(HTTPException):
        check_case_access(p, "TC-01")


def test_case01_bypass_for_service_keys_only():
    check_case_access(_key({"TC-01"}), "case01")  # service bypass
    with pytest.raises(HTTPException) as e:
        check_case_access(_user(), "case01")       # OIDC user still needs membership
    assert e.value.status_code == 404


# ── Store: sessions ───────────────────────────────────────────────────────────

def test_session_lifecycle(auth_db):
    token = store.create_session("iss:sub-1", "a@b.c", "sid-1")
    row = store.get_session(token)
    assert row["user_id"] == "iss:sub-1" and row["email"] == "a@b.c"
    assert store.revoke_session(token)
    assert store.get_session(token) is None


def test_session_expiry(auth_db, monkeypatch):
    monkeypatch.setattr("config.settings.ll_session_ttl", -1)
    token = store.create_session("iss:sub-1", None, None)
    assert store.get_session(token) is None


def test_session_hash_not_token_stored(auth_db):
    token = store.create_session("u", None, None)
    import sqlite3
    conn = sqlite3.connect(str(auth_db))
    stored = conn.execute("SELECT session_hash FROM auth_sessions").fetchone()[0]
    conn.close()
    assert stored != token and len(stored) == 64


def test_login_state_single_use(auth_db):
    store.save_login_state("st", "nn", "vv", "/case/TC-01")
    row = store.consume_login_state("st")
    assert row["nonce"] == "nn" and row["return_to"] == "/case/TC-01"
    assert store.consume_login_state("st") is None  # consumed


# ── Store: ownership ──────────────────────────────────────────────────────────

def test_ownership_owner_and_member(auth_db):
    store.grant_owner("TC-01", "iss:owner")
    assert store.is_case_member("TC-01", "iss:owner")
    assert not store.is_case_member("TC-01", "iss:stranger")
    assert store.grant_member("TC-01", "iss:reader", "reader")
    assert store.is_case_member("TC-01", "iss:reader")
    assert store.list_user_cases("iss:owner") == ["TC-01"]


def test_member_requires_owner(auth_db):
    assert not store.grant_member("TC-02", "iss:x")


# ── Authorisation: OIDC user vs cases ─────────────────────────────────────────

def test_oidc_owner_allowed_member_allowed_stranger_404(auth_db):
    store.grant_owner("TC-01", "iss:owner")
    store.grant_member("TC-01", "iss:reader")
    check_case_access(_user("iss:owner"), "TC-01")
    check_case_access(_user("iss:reader"), "TC-01")
    with pytest.raises(HTTPException) as e:
        check_case_access(_user("iss:stranger"), "TC-01")
    assert e.value.status_code == 404          # non-disclosing
    assert e.value.detail == "Not found."


def test_oidc_unknown_case_404(auth_db):
    with pytest.raises(HTTPException) as e:
        check_case_access(_user("iss:anyone"), "NOPE-1")
    assert e.value.status_code == 404


# ── Body-param authorisation (the documented hole) ────────────────────────────

def _req(body, principal):
    return SimpleNamespace(
        headers={"content-type": "application/json"},
        json=lambda: _ajson(body),
        state=SimpleNamespace(principal=principal),
    )


async def _ajson(body):
    return body


@pytest.mark.asyncio
async def test_body_case_id_denied_for_stranger(auth_db):
    store.grant_owner("TC-01", "iss:owner")
    req = _req({"case_id": "TC-01", "query": "x"}, _user("iss:stranger"))
    with pytest.raises(HTTPException) as e:
        await require_case_body_access(req)
    assert e.value.status_code == 404


@pytest.mark.asyncio
async def test_body_case_id_allowed_for_member(auth_db):
    store.grant_owner("TC-01", "iss:owner")
    store.grant_member("TC-01", "iss:reader")
    req = _req({"case_id": "TC-01"}, _user("iss:reader"))
    await require_case_body_access(req)  # no raise


@pytest.mark.asyncio
async def test_body_without_case_id_passes(auth_db):
    req = _req({"query": "hello"}, _user("iss:anyone"))
    await require_case_body_access(req)


@pytest.mark.asyncio
async def test_no_principal_passes_dev_mode(auth_db):
    req = _req({"case_id": "TC-01"}, None)
    await require_case_body_access(req)


@pytest.mark.asyncio
async def test_scoped_key_body_case_denied(auth_db):
    req = _req({"case_id": "TC-99"}, _key({"TC-01"}))
    with pytest.raises(HTTPException) as e:
        await require_case_body_access(req)
    assert e.value.status_code == 403


# ── OIDC helpers ──────────────────────────────────────────────────────────────

def test_pkce_pair_s256():
    import base64, hashlib
    v, c = oidc.pkce_pair()
    expect = base64.urlsafe_b64encode(hashlib.sha256(v.encode()).digest()).rstrip(b"=").decode()
    assert c == expect and v != c


@pytest.mark.asyncio
async def test_verify_id_token_rejects_non_rs256(monkeypatch):
    monkeypatch.setattr("config.settings.oidc_client_id", "cid")
    monkeypatch.setattr("config.settings.oidc_issuer", "https://idp.example")
    # unsigned-ish token with alg HS256 must be rejected before JWKS fetch
    import jwt as pyjwt
    bad = pyjwt.encode({"alg": "HS256"}, "x", algorithm="HS256")
    # get_unverified_header works on it
    with pytest.raises(oidc.OIDCError):
        await oidc.verify_id_token(bad, "n")


@pytest.mark.asyncio
async def test_verify_id_token_rejects_bad_signature(monkeypatch):
    """A token signed by an unknown key must fail closed (unknown kid)."""
    monkeypatch.setattr("config.settings.oidc_client_id", "cid")
    monkeypatch.setattr("config.settings.oidc_issuer", "https://idp.example")
    monkeypatch.setattr("config.settings.oidc_jwks_ttl", 0)

    async def fake_jwks():
        return {"other-kid": {"kty": "RSA", "kid": "other-kid", "n": "x", "e": "AQAB"}}
    monkeypatch.setattr(oidc, "_jwks", fake_jwks)

    import jwt as pyjwt
    from cryptography.hazmat.primitives.asymmetric import rsa
    from cryptography.hazmat.primitives import serialization
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    pem = key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption())
    token = pyjwt.encode(
        {"iss": "https://idp.example", "sub": "s", "aud": "cid", "exp": int(time.time()) + 300,
         "iat": int(time.time()), "nonce": "n"},
        pem, algorithm="RS256", headers={"kid": "unknown-kid"},
    )
    with pytest.raises(oidc.OIDCError):
        await oidc.verify_id_token(token, "n")


# ── Two-user / two-case matrix (blocker criterion C, store level) ─────────────

def test_two_user_two_case_matrix(auth_db):
    """User A ↔ case-1, User B ↔ case-2. Cross access denied for both."""
    store.grant_owner("case-1", "user-a")
    store.grant_owner("case-2", "user-b")

    pa, pb = _user("user-a"), _user("user-b")
    check_case_access(pa, "case-1")
    check_case_access(pb, "case-2")
    for principal, case in ((pa, "case-2"), (pb, "case-1")):
        with pytest.raises(HTTPException) as e:
            check_case_access(principal, case)
        assert e.value.status_code == 404
    assert sorted(store.list_user_cases("user-a")) == ["case-1"]
    assert sorted(store.list_user_cases("user-b")) == ["case-2"]
