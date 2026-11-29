"""SQLite-backed auth store (SE-01).

Tables mirror migrations/versions/0002_case_ownership.py. The backend has no
ORM today, so this module owns the schema directly via sqlite3 — same columns,
same semantics — and creates it on first use. Alembic can adopt the same DDL
for managed deployments.

Ownership is data, not code: ``case_ownership`` maps a case to its owner and
``case_members`` grants reader/writer roles. Deny-by-default — a case with no
rows is owned by nobody.
"""
from __future__ import annotations

import hashlib
import secrets
import sqlite3
import threading
import time
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Iterator, Optional

from config import settings

_SCHEMA = """
CREATE TABLE IF NOT EXISTS case_ownership (
    case_id       TEXT PRIMARY KEY,
    owner_user_id TEXT NOT NULL,
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS ix_case_ownership_owner ON case_ownership(owner_user_id);

CREATE TABLE IF NOT EXISTS case_members (
    case_id    TEXT NOT NULL REFERENCES case_ownership(case_id) ON DELETE CASCADE,
    user_id    TEXT NOT NULL,
    role       TEXT NOT NULL DEFAULT 'reader',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (case_id, user_id)
);

CREATE TABLE IF NOT EXISTS auth_sessions (
    session_hash TEXT PRIMARY KEY,
    user_id      TEXT NOT NULL,
    email        TEXT,
    idp_sid      TEXT,
    created_at   TEXT NOT NULL DEFAULT (datetime('now')),
    expires_at   REAL NOT NULL,
    revoked_at   REAL
);
CREATE INDEX IF NOT EXISTS ix_auth_sessions_user ON auth_sessions(user_id);

CREATE TABLE IF NOT EXISTS oidc_login_state (
    state         TEXT PRIMARY KEY,
    nonce         TEXT NOT NULL,
    code_verifier TEXT NOT NULL,
    return_to     TEXT,
    expires_at    REAL NOT NULL
);
"""

_lock = threading.Lock()
_db_path: Optional[Path] = None


def _path() -> Path:
    global _db_path
    if _db_path is None:
        _db_path = Path(settings.auth_db_path)
        _db_path.parent.mkdir(parents=True, exist_ok=True)
    return _db_path


@contextmanager
def _conn() -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(str(_path()), timeout=10)
    conn.row_factory = sqlite3.Row
    try:
        with _lock:
            conn.executescript(_SCHEMA)
        yield conn
        conn.commit()
    finally:
        conn.close()


def reset_for_tests(path: str) -> None:
    """Point the store at a fresh DB (tests only)."""
    global _db_path
    _db_path = Path(path)
    _db_path.parent.mkdir(parents=True, exist_ok=True)
    if _db_path.exists():
        _db_path.unlink()


# ── Sessions ──────────────────────────────────────────────────────────────────

def _hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def create_session(user_id: str, email: Optional[str], idp_sid: Optional[str]) -> str:
    """Create a BFF session; returns the opaque bearer token (cookie value)."""
    token = secrets.token_urlsafe(32)
    expires = time.time() + settings.ll_session_ttl
    with _conn() as c:
        c.execute(
            "INSERT INTO auth_sessions (session_hash, user_id, email, idp_sid, expires_at)"
            " VALUES (?,?,?,?,?)",
            (_hash(token), user_id, email, idp_sid, expires),
        )
    return token


def get_session(token: str) -> Optional[dict[str, Any]]:
    """Return session row if valid (unexpired, unrevoked), else None."""
    if not token:
        return None
    with _conn() as c:
        row = c.execute(
            "SELECT * FROM auth_sessions WHERE session_hash = ?", (_hash(token),)
        ).fetchone()
    if row is None or row["revoked_at"] is not None or row["expires_at"] < time.time():
        return None
    return dict(row)


def revoke_session(token: str) -> bool:
    with _conn() as c:
        cur = c.execute(
            "UPDATE auth_sessions SET revoked_at = ? WHERE session_hash = ? AND revoked_at IS NULL",
            (time.time(), _hash(token)),
        )
    return cur.rowcount > 0


# ── OIDC login state ──────────────────────────────────────────────────────────

def save_login_state(state: str, nonce: str, verifier: str, return_to: Optional[str]) -> None:
    expires = time.time() + 600  # 10 minutes
    with _conn() as c:
        c.execute(
            "INSERT OR REPLACE INTO oidc_login_state"
            " (state, nonce, code_verifier, return_to, expires_at) VALUES (?,?,?,?,?)",
            (state, nonce, verifier, return_to, expires),
        )


def consume_login_state(state: str) -> Optional[dict[str, Any]]:
    """Fetch and delete a login-state row (single use)."""
    with _conn() as c:
        row = c.execute(
            "SELECT * FROM oidc_login_state WHERE state = ?", (state,)
        ).fetchone()
        if row is not None:
            c.execute("DELETE FROM oidc_login_state WHERE state = ?", (state,))
    if row is None or row["expires_at"] < time.time():
        return None
    return dict(row)


# ── Case ownership / membership ───────────────────────────────────────────────

def grant_owner(case_id: str, user_id: str) -> None:
    with _conn() as c:
        c.execute(
            "INSERT INTO case_ownership (case_id, owner_user_id) VALUES (?,?)"
            " ON CONFLICT(case_id) DO UPDATE SET owner_user_id = excluded.owner_user_id",
            (case_id, user_id),
        )


def grant_member(case_id: str, user_id: str, role: str = "reader") -> bool:
    """Add a member; requires the case to have an owner row."""
    with _conn() as c:
        if c.execute("SELECT 1 FROM case_ownership WHERE case_id=?", (case_id,)).fetchone() is None:
            return False
        c.execute(
            "INSERT OR REPLACE INTO case_members (case_id, user_id, role) VALUES (?,?,?)",
            (case_id, user_id, role),
        )
    return True


def is_case_member(case_id: str, user_id: str) -> bool:
    with _conn() as c:
        if c.execute(
            "SELECT 1 FROM case_ownership WHERE case_id=? AND owner_user_id=?",
            (case_id, user_id),
        ).fetchone():
            return True
        return c.execute(
            "SELECT 1 FROM case_members WHERE case_id=? AND user_id=?",
            (case_id, user_id),
        ).fetchone() is not None


def list_user_cases(user_id: str) -> list[str]:
    with _conn() as c:
        rows = c.execute(
            "SELECT case_id FROM case_ownership WHERE owner_user_id=?"
            " UNION SELECT case_id FROM case_members WHERE user_id=?",
            (user_id, user_id),
        ).fetchall()
    return [r["case_id"] for r in rows]
