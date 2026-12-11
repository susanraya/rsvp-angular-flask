/// <reference types="vite/client" />
// Without the reference above, `import.meta.env` is not typed and `tsc --noEmit` fails.
//
// Where the API lives and who is calling it. The calls themselves go through the
// generated client in src/api/client.ts (`npm run gen:api`), never through fetch here.
//
// Set at build time: the platform bakes the deployed API URL into the frontend build.
// The fallback is the local backend so a bare `npm run dev` still points somewhere real.
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

// The shared bearer the deployed API expects (its SECRET_KEY): the project id, not a
// secret. The platform bakes the same value into both sides at deploy time, so
// authenticated calls work out of the box.
export const API_PROJECT_ID: string = import.meta.env.VITE_API_PROJECT_ID ?? "";

// The frontend and the API are on different origins once deployed, so sign-in cannot rely
// on a cookie coming back. `/auth/login` returns its token in the response body: the screen
// that signs in calls `setSessionToken` with it, and the client sends it as the bearer on
// every later call, ahead of the shared bearer. Guarded for a server render, where there
// is no `localStorage`.
const SESSION_TOKEN_KEY = "session_token";

// How long a session may sit idle before it expires (AC-010, NFR-002). Matches the
// 30-minute window the sign-in screen already tells the organiser about. Reading the
// token counts as activity, so it slides forward on every call that still finds one.
const SESSION_INACTIVITY_MS = 30 * 60 * 1000;
const SESSION_EXPIRES_AT_KEY = "session_expires_at";

export function getSessionToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const token = window.localStorage.getItem(SESSION_TOKEN_KEY);
    if (!token) return null;
    const expiresAtRaw = window.localStorage.getItem(SESSION_EXPIRES_AT_KEY);
    const expiresAt = expiresAtRaw === null ? null : Number(expiresAtRaw);
    if (expiresAt !== null && Number.isFinite(expiresAt) && Date.now() >= expiresAt) {
      clearSessionToken();
      return null;
    }
    window.localStorage.setItem(SESSION_EXPIRES_AT_KEY, String(Date.now() + SESSION_INACTIVITY_MS));
    return token;
  } catch {
    return null;
  }
}

export function setSessionToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SESSION_TOKEN_KEY, token);
    window.localStorage.setItem(SESSION_EXPIRES_AT_KEY, String(Date.now() + SESSION_INACTIVITY_MS));
  } catch {
    // Storage unavailable (private mode, quota): the session just won't persist.
  }
}

export function clearSessionToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(SESSION_TOKEN_KEY);
    window.localStorage.removeItem(SESSION_EXPIRES_AT_KEY);
  } catch {
    // Nothing to clear if storage was never reachable.
  }
}

// Whether there is a session that is present and has not expired (AC-010): the single
// check organiser screens make before they let the organiser reach them.
export function hasActiveSession(): boolean {
  return getSessionToken() !== null;
}
