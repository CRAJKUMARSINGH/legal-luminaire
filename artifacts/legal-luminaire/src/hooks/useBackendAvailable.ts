import { useEffect, useState } from "react";

/**
 * Whether the local AI backend (FastAPI on 127.0.0.1:8000) is reachable.
 *
 * The Netlify demo is a static SPA whose CSP only allows 127.0.0.1:8000, so a
 * public visitor can never reach the engine. Engine pages use this to show a
 * "requires local backend" notice instead of failing silently (D-2).
 */
const API = import.meta.env.VITE_API_URL as string | undefined;

export type BackendAvailability = "checking" | "up" | "down";

export function useBackendAvailable(): BackendAvailability {
  const [state, setState] = useState<BackendAvailability>(API ? "checking" : "down");

  useEffect(() => {
    if (!API) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 3000);
    fetch(`${API}/health`, { signal: ctrl.signal })
      .then((r) => setState(r.ok ? "up" : "down"))
      .catch(() => setState("down"))
      .finally(() => clearTimeout(t));
    return () => ctrl.abort();
  }, []);

  return state;
}
