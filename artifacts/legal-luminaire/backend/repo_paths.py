"""Resolve repository paths from backend code location (works in dev and CI)."""
from __future__ import annotations

import os
from pathlib import Path


def workspace_root() -> Path:
    """Resolve the checkout without depending on the backend's depth or CWD."""
    if override := os.getenv("LL_WORKSPACE_ROOT"):
        root = Path(override).expanduser()
        if not root.is_absolute():
            raise ValueError("LL_WORKSPACE_ROOT must be an absolute path")
        return root.resolve()

    source = Path(__file__).resolve()
    for parent in source.parents:
        if (parent / "pnpm-workspace.yaml").is_file():
            return parent

    # Standalone containers may copy the backend without repository markers.
    return source.parent.parent.parent.parent


def real_cases_dir() -> Path:
    return workspace_root() / "real_cases"


def hemraj_case_dir() -> Path:
    return real_cases_dir() / "CASE01_HEMRAJ_STATE_2025"
