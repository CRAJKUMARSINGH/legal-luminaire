"""The only identity object the authorisation layer understands."""
from __future__ import annotations

from dataclasses import dataclass
from enum import Enum


class PrincipalKind(str, Enum):
    OIDC_USER = "oidc_user"
    API_KEY = "api_key"


@dataclass(frozen=True, slots=True)
class AuthPrincipal:
    user_id: str
    kind: PrincipalKind
    email: str | None = None
    display_name: str | None = None
    case_scopes: frozenset[str] | None = None   # None => all cases (service key w/o scopes)
    session_id: str | None = None
    key_id: str | None = None

    @property
    def is_service(self) -> bool:
        return self.kind is PrincipalKind.API_KEY

    @property
    def is_admin(self) -> bool:
        return self.is_service and self.case_scopes is None

    def scope_allows(self, case_id: str) -> bool:
        """Key-level pre-filter only. Ownership is decided against the table.

        ``case01`` is the standing demo-case bypass for service keys;
        OIDC users still need an ownership/membership row for it.
        """
        if self.is_service and case_id == "case01":
            return True
        return self.case_scopes is None or case_id in self.case_scopes

    def __repr__(self) -> str:                      # never leak the raw token
        return f"AuthPrincipal(user_id={self.user_id!r}, kind={self.kind.value})"
