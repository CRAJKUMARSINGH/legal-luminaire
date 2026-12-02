/**
 * Minimal in-memory session/membership store — mirrors backend/auth/store.py.
 *
 * TODO(port): replace with the SQLite-backed store (AUTH_DB_PATH / auth.db)
 * used by the FastAPI service for BFF sessions and case ownership.
 */
export interface StoredSession {
  user_id: string;
  email?: string | null;
  session_hash: string;
}

const sessions = new Map<string, StoredSession>();
const memberships = new Map<string, Set<string>>();

export function getSession(token: string): StoredSession | undefined {
  return sessions.get(token);
}

export function createSession(token: string, session: StoredSession): void {
  sessions.set(token, session);
}

export function deleteSession(token: string): void {
  sessions.delete(token);
}

export function isCaseMember(caseId: string, userId: string): boolean {
  return memberships.get(caseId)?.has(userId) ?? false;
}

export function addCaseMember(caseId: string, userId: string): void {
  const members = memberships.get(caseId) ?? new Set<string>();
  members.add(userId);
  memberships.set(caseId, members);
}
