"""Process-local runtime flags.

Set during app startup, read by request handlers. Lives in its own module so
routes.py can import it without creating a main <-> routes import cycle.
"""
from __future__ import annotations

runtime_state: dict[str, object] = {
    "openai_checked": False,
    "openai_ready": False,
}
