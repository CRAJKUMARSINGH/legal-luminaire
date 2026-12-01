import type { ReactNode } from "react";
import { useBackendAvailable } from "@/hooks/useBackendAvailable";

/**
 * Renders `children` only when the local AI backend is reachable; otherwise
 * shows a bilingual "run the backend locally" notice. Used on the engine pages
 * that call /api/v1/... so the static demo never appears broken (D-2).
 */
export function BackendGate({ children }: { children: ReactNode }) {
  const state = useBackendAvailable();

  if (state === "checking") {
    return (
      <p className="text-sm opacity-70" role="status">
        Checking engine… / इंजन जाँचा जा रहा है…
      </p>
    );
  }

  if (state === "down") {
    return (
      <div role="status" className="rounded border border-amber-400 bg-amber-50 p-4 text-sm text-amber-900">
        This feature needs the local backend. Run it on <code>127.0.0.1:8000</code> and set{" "}
        <code>VITE_API_URL</code>. Demo content stays fully available.
        <br />
        इस सुविधा के लिए स्थानीय बैकएंड आवश्यक है। डेमो सामग्री पूरी तरह उपलब्ध है।
      </div>
    );
  }

  return <>{children}</>;
}
