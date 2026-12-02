import { useEffect, useRef } from "react";
import { useRoute, useLocation } from "wouter";
import { useCaseContext } from "@/context/CaseContext";

/**
 * Keeps `CaseContext` in sync with the `/case/:id/*` URL so deep links and
 * demo-browser links switch the active case. Unknown catalogue ids are built
 * on the fly; unknown arbitrary ids are left alone (the selector still rules).
 */
export function CaseRouteSync() {
  const [match, params] = useRoute<{ id: string }>("/case/:id/*?");
  const { cases, selectedCaseId, setSelectedCaseId, loadDemoCase } = useCaseContext();
  const [, setLocation] = useLocation();
  const inflight = useRef<string | null>(null);

  const urlId = match ? params.id : null;

  useEffect(() => {
    // Cold-link guard: "/case/undefined/dashboard" → "/case/case-01/dashboard"
    if (urlId === "undefined") {
      setLocation(window.location.pathname.replace("/case/undefined", "/case/case-01"), { replace: true });
      return;
    }
    if (!urlId || urlId === selectedCaseId || inflight.current === urlId) return;
    if (cases.some((c) => c.id === urlId)) {
      setSelectedCaseId(urlId);
      return;
    }
    if (!urlId.startsWith("TC-")) return;
    let active = true;
    void import("@/cases/registry").then(({ CASE_CATALOG }) => {
      if (!active || !CASE_CATALOG.some((c) => c.id === urlId)) return;
      inflight.current = urlId;
      return loadDemoCase(urlId).finally(() => {
        if (inflight.current === urlId) inflight.current = null;
      });
    }).catch(() => { console.warn("The demo case catalog could not be loaded."); });
    return () => { active = false; };
  }, [urlId, selectedCaseId, cases, setSelectedCaseId, loadDemoCase]);

  return null;
}
