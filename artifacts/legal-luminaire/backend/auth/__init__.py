"""SE-01 authentication & authorization package.

Split of concerns (see docs/blockers/SE-01-OIDC-CASE-ISOLATION.md):

- ``api.auth.auth_middleware``  — authentication only: resolves an
  ``AuthPrincipal`` (API key or BFF session cookie) onto
  ``request.state.principal`` and fails closed with 401.
- ``auth.dependencies``         — authorisation: case ownership checks
  for case IDs carried in the request body (path case IDs are enforced
  in the middleware where the path is visible).
- ``auth.oidc``                 — Authorization Code + PKCE against an
  external IdP; RS256-only ID-token verification, fail closed.
- ``auth.store``                — SQLite-backed ownership, membership,
  session and OIDC login-state repository.
"""
