import { useEffect, useReducer, useState } from "react";
import { apiUrl } from "@/lib/api-client";

export type BackendAvailability = "checking" | "up" | "down";

export function useBackendAvailable() {
  const [state, setState] = useState<BackendAvailability>("checking");
  const [attempt, retry] = useReducer((previous: number) => previous + 1, 0);

  useEffect(() => {
    setState("checking");
    const ctrl = new AbortController();
    let active = true;
    const timeout = setTimeout(() => ctrl.abort(), 4000);
    fetch(apiUrl("/health"), { signal: ctrl.signal, headers: { Accept: "application/json" } })
      .then(async (response) => {
        const isJson = response.headers.get("content-type")?.includes("application/json");
        const health = response.ok && isJson ? await response.json() : null;
        if (active) setState(health?.status === "ok" ? "up" : "down");
      })
      .catch(() => { if (active) setState("down"); })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      clearTimeout(timeout);
      ctrl.abort();
    };
  }, [attempt]);

  return { state, retry };
}
