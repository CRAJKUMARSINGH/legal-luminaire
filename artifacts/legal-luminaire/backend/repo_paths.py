"""Resolve workspace paths by marker, not module position. Survives a move.

The workspace root is the nearest ancestor containing a workspace marker
(``pnpm-workspace.yaml`` or ``.git``), overridable with ``LL_WORKSPACE_ROOT``.
Anchoring to a marker instead of a fixed number of ``parent`` hops keeps these
paths correct when the backend package is moved (for example into ``apps/api``).
"""
from __future__ import annotations

import os
from functools import lru_cache
from pathlib import Path

_MARKERS = ("pnpm-workspace.yaml", ".git")


@lru_cache(maxsize=1)
def workspace_root() -> Path:
    """LEGAL_LUMINAIRE monorepo root (the marker-bearing ancestor)."""
    override = os.getenv("LL_WORKSPACE_ROOT")
    if override:
        return Path(override).resolve()
    here = Path(__file__).resolve()
    for parent in here.parents:
        if any((parent / m).exists() for m in _MARKERS):
            return parent
    raise RuntimeError(
        f"No workspace marker {_MARKERS} above {here}. "
        "Run from a checkout, not an installed wheel."
    )


def at(*parts: str) -> Path:
    return workspace_root().joinpath(*parts)


def real_cases_dir() -> Path:
    return at("real_cases")


def hemraj_case_dir() -> Path:
    return real_cases_dir() / "CASE01_HEMRAJ_STATE_2025"
