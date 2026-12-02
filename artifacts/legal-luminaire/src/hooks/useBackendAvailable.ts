import { useCallback, useEffect, useState } from "react";

/**
 * Whether the AI engine is reachable *from this origin*.
 *
 * The deployed site is same-origin: the Netlify `/api/*` proxy (P-01) forwards
 * to FastAPI, so there is no `VITE_API_URL` to key off. Probe for real instead
 * of assuming "down" — the old `useState(API ? "checking" : "down")` was
 * permanently "down" on every public build (E4).
 *
 * A SPA catch-all answers unknown paths with `index.html` + 200, so a JSON
 * content-type is required before calling the engine "up" — the same guard as
 * `SPA_FALLBACK` in the HTTP client (E5).
 */
const ENDPOINT = "/api/v1/health";
const TTL_MS = 30_000;

export type BackendAvailability = "checking" | "up" | "down";

export function useBackendAvailable(): { state: BackendAvailability; retry: () => void } {
  const [state, setState] = useState<BackendAvailability>("checking");
  const [checkedAt, setCheckedAt] = useState(0);

  const probe = useCallback(async () => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    try {
      const res = await fetch(ENDPOINT, { signal: ctrl.signal, credentials: "include" });
      const type = res.headers.get("content-type") ?? "";
      // A SPA catch-all answers unknown paths with HTML + 200. That is "down".
      setState(res.ok && type.includes("json") ? "up" : "down");
    } catch {
      setState("down");
    } finally {
      clearTimeout(timer);
      setCheckedAt(Date.now());
    }
  }, []);

  useEffect(() => {
    if (checkedAt && Date.now() - checkedAt < TTL_MS && state !== "checking") return;
    void probe();
  }, [probe, checkedAt, state]);

  return { state, retry: probe };
}
