/**
 * The only identity object the authorisation layer understands.
 * Mirrors backend/auth/principal.py.
 */
export enum PrincipalKind {
  OIDC_USER = "oidc_user",
  API_KEY = "api_key",
}

export interface AuthPrincipalInit {
  userId: string;
  kind: PrincipalKind;
  email?: string | null;
  displayName?: string | null;
  /** null => all cases (service key without scopes). */
  caseScopes?: ReadonlySet<string> | null;
  sessionId?: string | null;
  keyId?: string | null;
}

export class AuthPrincipal {
  readonly userId: string;
  readonly kind: PrincipalKind;
  readonly email: string | null;
  readonly displayName: string | null;
  readonly caseScopes: ReadonlySet<string> | null;
  readonly sessionId: string | null;
  readonly keyId: string | null;

  constructor(init: AuthPrincipalInit) {
    this.userId = init.userId;
    this.kind = init.kind;
    this.email = init.email ?? null;
    this.displayName = init.displayName ?? null;
    this.caseScopes = init.caseScopes ?? null;
    this.sessionId = init.sessionId ?? null;
    this.keyId = init.keyId ?? null;
  }

  get isService(): boolean {
    return this.kind === PrincipalKind.API_KEY;
  }

  get isAdmin(): boolean {
    return this.isService && this.caseScopes === null;
  }

  /**
   * Key-level pre-filter only. Ownership is decided against the store.
   * `case01` is the standing demo-case bypass for service keys.
   */
  scopeAllows(caseId: string): boolean {
    if (this.isService && caseId === "case01") return true;
    return this.caseScopes === null || this.caseScopes.has(caseId);
  }
}
