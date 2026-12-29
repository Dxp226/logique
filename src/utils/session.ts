export interface StoredHostSession {
  role: 'host';
  code: string;
  hostToken: string;
}

export interface StoredPlayerSession {
  role: 'player';
  code: string;
  playerId: string;
  name: string;
}

export type StoredSession = StoredHostSession | StoredPlayerSession;

const SESSION_KEY = 'logique_live_session';

export function saveSession(session: StoredSession): void {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage failures
  }
}

export function loadSession(): StoredSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    if (parsed && typeof parsed.code === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage failures
  }
}
