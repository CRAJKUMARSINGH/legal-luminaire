"""Central configuration — reads from .env"""
import logging
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings

from repo_paths import at

logger = logging.getLogger(__name__)


class Settings(BaseSettings):
    # Non-secret deploy identifier returned by the public health check.
    build_revision: str = "dev"
    openai_api_key: str = ""
    tavily_api_key: str = ""
    serper_api_key: str = ""

    # ── Authentication ──────────────────────────────────────────────────────────
    # API key for backend authentication. When empty, auth is DISABLED (dev mode).
    # Set LL_API_KEY in production to require X-API-Key header on all non-health
    # endpoints. Multiple keys can be comma-separated.
    ll_api_key: str = ""
    # Comma-separated list of case IDs the API key may access. Empty = all cases
    # (backward compatible). Set in production to restrict per-key access.
    ll_allowed_cases: str = ""
    # Per-key case scoping: "keyA:case1,case2;keyB:case3". When set, each API key
    # may only access its listed cases (fail-closed for unlisted keys). Takes
    # precedence over ll_allowed_cases. "case01" demo bypass still applies.
    ll_api_key_scopes: str = ""
    # Session token expiry in seconds (default 24h). Used by token-based sessions.
    ll_session_ttl: int = 86400

    # ── SE-01: OIDC (Authorization Code + PKCE) ──────────────────────────────
    # BFF pattern: the SPA never sees tokens; the backend holds sessions.
    ll_auth_mode: str = "auto"          # auto | off | required
    oidc_issuer: str = ""               # e.g. https://accounts.google.com
    oidc_client_id: str = ""
    oidc_client_secret: str = ""        # server-side only, never VITE_*
    oidc_jwks_ttl: int = 300             # seconds to cache the JWKS doc
    oidc_redirect_uri: str = ""          # defaults to {base}/api/v1/auth/callback

    # ── Data root ─────────────────────────────────────────────────────────────
    # One directory for all mutable state. Container: LL_DATA_DIR=/data (a mount).
    # Empty → <workspace>/artifacts/generated (local dev).
    ll_data_dir: str = ""
    # SQLite store for sessions/ownership. Empty → <data_dir>/auth.sqlite3, set
    # in model_post_init so it is absolute and independent of the process CWD.
    auth_db_path: str = ""

    # Harvey.ai configuration
    harvey_api_key: str = ""
    harvey_region: str = "us"
    harvey_enabled: bool = False

    chroma_persist_dir: str = "./chroma_db"
    case_docs_dir: str = "./uploaded_cases"

    # Redis configuration
    redis_url: str = "redis://localhost:6379/0"
    cache_ttl_default: int = 3600       # 1 hour
    cache_ttl_embeddings: int = 86400   # 24 hours
    cache_ttl_search: int = 1800        # 30 minutes

    api_host: str = "0.0.0.0"
    api_port: int = 8000
    cors_origins: str = "http://localhost:5173,http://localhost:3000"

    # Deployment environment — controls CORS strictness
    # Set APP_ENV=production in deployment to reject wildcard origins.
    app_env: str = "development"

    # Harvey model settings
    harvey_model: str = "gpt-4o"   # gpt-5 does not exist; safe default
    harvey_include_citations: bool = True

    llm_model: str = "gpt-4o"
    llm_temperature_research: float = 0.0
    llm_temperature_draft: float = 0.2
    embedding_model: str = "text-embedding-3-small"

    max_requests_per_minute: int = 10
    max_tokens_per_request: int = 8000

    # Hallucination circuit breaker threshold (0.0–1.0)
    # Block output when the ungrounded ratio exceeds this value.
    hallucination_threshold: float = 0.25

    # ── Validators ────────────────────────────────────────────────────────────

    @field_validator("cors_origins")
    @classmethod
    def validate_cors_origins(cls, v: str) -> str:
        """
        Reject wildcard '*' origins in production and empty origin strings.

        In development the wildcard is allowed so local tooling is not blocked.
        In production (APP_ENV=production) a wildcard exposes the API to any
        origin and must be refused.

        Note: APP_ENV is not yet available here because field validators run
        field-by-field.  We re-check at startup in main.py using settings.app_env.
        This validator catches the common misconfiguration of an empty string.
        """
        if not v.strip():
            raise ValueError(
                "CORS_ORIGINS must not be empty. "
                "Set at least one explicit allowed origin (e.g. http://localhost:5173)."
            )
        return v

    @field_validator("hallucination_threshold")
    @classmethod
    def validate_hallucination_threshold(cls, v: float) -> float:
        if not (0.0 <= v <= 1.0):
            raise ValueError(
                f"HALLUCINATION_THRESHOLD must be between 0.0 and 1.0, got {v}"
            )
        return v

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
    }

    # ── Data root ─────────────────────────────────────────────────────────────

    def model_post_init(self, __context) -> None:
        if not self.auth_db_path:
            self.auth_db_path = str(self.data_dir / "auth.sqlite3")

    @property
    def data_dir(self) -> Path:
        """Single mutable-state root. Absolute, independent of the process CWD."""
        p = Path(self.ll_data_dir) if self.ll_data_dir else at("artifacts", "generated")
        p.mkdir(parents=True, exist_ok=True)
        return p

    def _under_data(self, raw: str, name: str) -> Path:
        p = Path(raw)
        return p if p.is_absolute() else self.data_dir / name

    # ── Properties ────────────────────────────────────────────────────────────

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]

    @property
    def ll_api_key_list(self) -> list[str]:
        """List of accepted API keys (comma-separated)."""
        return [k.strip() for k in self.ll_api_key.split(",") if k.strip()]

    @property
    def ll_allowed_cases_list(self) -> list[str]:
        """List of case IDs the API key may access (empty = all)."""
        return [c.strip() for c in self.ll_allowed_cases.split(",") if c.strip()]

    @property
    def api_key_case_scopes(self) -> dict[str, set[str]]:
        """Per-key case allowlists parsed from LL_API_KEY_SCOPES.

        Format: ``key1:caseA,caseB;key2:caseC``. Keys absent from the map have
        no case access when scopes are configured (fail-closed)."""
        scopes: dict[str, set[str]] = {}
        for entry in self.ll_api_key_scopes.split(";"):
            entry = entry.strip()
            if not entry or ":" not in entry:
                continue
            key, _, cases = entry.partition(":")
            key = key.strip()
            if key:
                scopes[key] = {c.strip() for c in cases.split(",") if c.strip()}
        return scopes

    @property
    def auth_enabled(self) -> bool:
        """True when backend authentication is active (LL_API_KEY is non-empty)."""
        return len(self.ll_api_key_list) > 0

    @property
    def oidc_enabled(self) -> bool:
        """True when an OIDC provider is fully configured."""
        return bool(self.oidc_issuer and self.oidc_client_id)

    @property
    def auth_enforced(self) -> bool:
        """True when requests must carry a credential (key or session).

        ``LL_AUTH_MODE=off`` disables enforcement — permitted only outside
        production (enforced by ``check_auth_mode`` at startup).
        """
        if self.ll_auth_mode == "off":
            return False
        return self.auth_enabled or self.oidc_enabled

    def check_auth_mode(self) -> None:
        """Startup guard: auth may not be switched off in production."""
        if self.app_env == "production" and self.ll_auth_mode == "off":
            raise ValueError(
                "LL_AUTH_MODE=off is not permitted when APP_ENV=production. "
                "Set LL_API_KEY and/or OIDC_* to enforce authentication."
            )

    @property
    def chroma_path(self) -> Path:
        return self._under_data(self.chroma_persist_dir, "chroma")

    @property
    def case_docs_path(self) -> Path:
        return self._under_data(self.case_docs_dir, "case-docs")

    @property
    def auth_db_file(self) -> Path:
        """Absolute path to the SQLite session/ownership store."""
        return Path(self.auth_db_path)

    def check_production_cors(self) -> None:
        """
        Call this at application startup (after settings is instantiated).
        Raises ValueError if wildcard CORS is configured in production.
        """
        if self.app_env == "production" and "*" in self.cors_origins_list:
            raise ValueError(
                "CORS_ORIGINS contains '*' but APP_ENV=production. "
                "Set explicit allowed origins for production deployments."
            )
        if self.app_env == "production":
            logger.info("CORS origins (production): %s", self.cors_origins_list)
        else:
            logger.info(
                "CORS origins (%s): %s", self.app_env, self.cors_origins_list
            )


settings = Settings()
