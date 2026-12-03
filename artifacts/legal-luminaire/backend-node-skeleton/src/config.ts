/**
 * Central configuration — mirrors backend/config.py (pydantic `Settings`).
 *
 * Part of the Node + Express skeleton migrated from the FastAPI backend at
 * artifacts/legal-luminaire/backend. This package is NOT the canonical runtime
 * (see docs/adr/ADR-009-canonical-runtime.md); the FastAPI service remains the
 * production API until this skeleton is completed and wired in.
 */
import "dotenv/config";

function toNumber(value: string | undefined, fallback: number): number {
  if (value === undefined || value.trim() === "") return fallback;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
}

function toBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value.trim() === "") return fallback;
  return value.trim().toLowerCase() === "true";
}

export type AuthMode = "auto" | "off" | "required";

export class AppSettings {
  readonly openaiApiKey: string;
  readonly tavilyApiKey: string;
  readonly serperApiKey: string;

  // ── Authentication ────────────────────────────────────────────────────────
  readonly llApiKey: string;
  readonly llAllowedCases: string;
  readonly llApiKeyScopes: string;
  readonly llSessionTtl: number;

  // ── SE-01: OIDC (Authorization Code + PKCE, BFF pattern) ──────────────────
  readonly llAuthMode: AuthMode;
  readonly oidcIssuer: string;
  readonly oidcClientId: string;
  readonly oidcClientSecret: string;
  readonly oidcJwksTtl: number;
  readonly oidcRedirectUri: string;
  readonly authDbPath: string;

  // Harvey.ai configuration
  readonly harveyApiKey: string;
  readonly harveyRegion: string;
  readonly harveyEnabled: boolean;

  readonly chromaPersistDir: string;
  readonly caseDocsDir: string;

  // Redis configuration
  readonly redisUrl: string;
  readonly cacheTtlDefault: number;
  readonly cacheTtlEmbeddings: number;
  readonly cacheTtlSearch: number;

  readonly apiHost: string;
  readonly apiPort: number;
  readonly corsOrigins: string;
  readonly appEnv: string;

  // Harvey model settings
  readonly harveyModel: string;
  readonly harveyIncludeCitations: boolean;

  readonly llmModel: string;
  readonly llmTemperatureResearch: number;
  readonly llmTemperatureDraft: number;
  readonly embeddingModel: string;

  readonly maxRequestsPerMinute: number;
  readonly maxTokensPerRequest: number;
  readonly hallucinationThreshold: number;

  constructor(env: NodeJS.ProcessEnv = process.env) {
    this.openaiApiKey = env.OPENAI_API_KEY ?? "";
    this.tavilyApiKey = env.TAVILY_API_KEY ?? "";
    this.serperApiKey = env.SERPER_API_KEY ?? "";

    this.llApiKey = env.LL_API_KEY ?? "";
    this.llAllowedCases = env.LL_ALLOWED_CASES ?? "";
    this.llApiKeyScopes = env.LL_API_KEY_SCOPES ?? "";
    this.llSessionTtl = toNumber(env.LL_SESSION_TTL, 86400);

    const rawAuthMode = (env.LL_AUTH_MODE ?? "auto").trim();
    this.llAuthMode = rawAuthMode === "off" || rawAuthMode === "required" ? rawAuthMode : "auto";
    this.oidcIssuer = env.OIDC_ISSUER ?? "";
    this.oidcClientId = env.OIDC_CLIENT_ID ?? "";
    this.oidcClientSecret = env.OIDC_CLIENT_SECRET ?? "";
    this.oidcJwksTtl = toNumber(env.OIDC_JWKS_TTL, 300);
    this.oidcRedirectUri = env.OIDC_REDIRECT_URI ?? "";
    this.authDbPath = env.AUTH_DB_PATH ?? "./auth.db";

    this.harveyApiKey = env.HARVEY_API_KEY ?? "";
    this.harveyRegion = env.HARVEY_REGION ?? "us";
    this.harveyEnabled = toBool(env.HARVEY_ENABLED, false);

    this.chromaPersistDir = env.CHROMA_PERSIST_DIR ?? "./chroma_db";
    this.caseDocsDir = env.CASE_DOCS_DIR ?? "./uploaded_cases";

    this.redisUrl = env.REDIS_URL ?? "redis://localhost:6379/0";
    this.cacheTtlDefault = toNumber(env.CACHE_TTL_DEFAULT, 3600);
    this.cacheTtlEmbeddings = toNumber(env.CACHE_TTL_EMBEDDINGS, 86400);
    this.cacheTtlSearch = toNumber(env.CACHE_TTL_SEARCH, 1800);

    this.apiHost = env.API_HOST ?? "0.0.0.0";
    this.apiPort = toNumber(env.API_PORT, 8000);
    this.corsOrigins = env.CORS_ORIGINS ?? "http://localhost:5173,http://localhost:3000";
    this.appEnv = env.APP_ENV ?? "development";

    this.harveyModel = env.HARVEY_MODEL ?? "gpt-4o";
    this.harveyIncludeCitations = toBool(env.HARVEY_INCLUDE_CITATIONS, true);

    this.llmModel = env.LLM_MODEL ?? "gpt-4o";
    this.llmTemperatureResearch = toNumber(env.LLM_TEMPERATURE_RESEARCH, 0.0);
    this.llmTemperatureDraft = toNumber(env.LLM_TEMPERATURE_DRAFT, 0.2);
    this.embeddingModel = env.EMBEDDING_MODEL ?? "text-embedding-3-small";

    this.maxRequestsPerMinute = toNumber(env.MAX_REQUESTS_PER_MINUTE, 10);
    this.maxTokensPerRequest = toNumber(env.MAX_TOKENS_PER_REQUEST, 8000);

    // Validator: CORS_ORIGINS must not be empty (mirrors config.py).
    if (this.corsOrigins.trim() === "") {
      throw new Error(
        "CORS_ORIGINS must not be empty. Set at least one explicit allowed origin (e.g. http://localhost:5173).",
      );
    }

    // Validator: hallucination threshold must be a ratio (mirrors config.py).
    this.hallucinationThreshold = toNumber(env.HALLUCINATION_THRESHOLD, 0.25);
    if (this.hallucinationThreshold < 0 || this.hallucinationThreshold > 1) {
      throw new Error(
        `HALLUCINATION_THRESHOLD must be between 0.0 and 1.0, got ${this.hallucinationThreshold}`,
      );
    }
  }

  get corsOriginsList(): string[] {
    return this.corsOrigins
      .split(",")
      .map((origin) => origin.trim())
      .filter((origin) => origin !== "");
  }

  get llApiKeyList(): string[] {
    return this.llApiKey
      .split(",")
      .map((key) => key.trim())
      .filter((key) => key !== "");
  }

  get llAllowedCasesList(): string[] {
    return this.llAllowedCases
      .split(",")
      .map((c) => c.trim())
      .filter((c) => c !== "");
  }

  /** Per-key case allowlists parsed from LL_API_KEY_SCOPES. */
  get apiKeyCaseScopes(): Record<string, Set<string>> {
    const scopes: Record<string, Set<string>> = {};
    for (const rawEntry of this.llApiKeyScopes.split(";")) {
      const entry = rawEntry.trim();
      if (entry === "" || !entry.includes(":")) continue;
      const separator = entry.indexOf(":");
      const key = entry.slice(0, separator).trim();
      const cases = entry.slice(separator + 1);
      if (key !== "") {
        scopes[key] = new Set(
          cases
            .split(",")
            .map((c) => c.trim())
            .filter((c) => c !== ""),
        );
      }
    }
    return scopes;
  }

  /** True when backend authentication is active (LL_API_KEY is non-empty). */
  get authEnabled(): boolean {
    return this.llApiKeyList.length > 0;
  }

  /** True when an OIDC provider is fully configured. */
  get oidcEnabled(): boolean {
    return this.oidcIssuer !== "" && this.oidcClientId !== "";
  }

  /** True when requests must carry a credential (key or session). */
  get authEnforced(): boolean {
    if (this.llAuthMode === "off") return false;
    return this.authEnabled || this.oidcEnabled;
  }

  get chromaPath(): string {
    return this.chromaPersistDir;
  }

  get caseDocsPath(): string {
    return this.caseDocsDir;
  }

  /** Startup guard: auth may not be switched off in production. */
  checkAuthMode(): void {
    if (this.appEnv === "production" && this.llAuthMode === "off") {
      throw new Error(
        "LL_AUTH_MODE=off is not permitted when APP_ENV=production. Set LL_API_KEY and/or OIDC_* to enforce authentication.",
      );
    }
  }

  /** Call at startup: refuses wildcard CORS in production. */
  checkProductionCors(): void {
    if (this.appEnv === "production" && this.corsOriginsList.includes("*")) {
      throw new Error(
        "CORS_ORIGINS contains '*' but APP_ENV=production. Set explicit allowed origins for production deployments.",
      );
    }
    if (this.appEnv === "production") {
      console.info(`CORS origins (production): ${this.corsOriginsList.join(", ")}`);
    } else {
      console.info(`CORS origins (${this.appEnv}): ${this.corsOriginsList.join(", ")}`);
    }
  }
}

export const settings = new AppSettings();
