import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useBackendAvailable } from "@/hooks/useBackendAvailable";

/**
 * Renders `children` only when the local AI backend is reachable; otherwise
 * shows a bilingual "run the backend locally" notice. Used on the engine pages
 * that call /api/v1/... so the static demo never appears broken (D-2).
 */
export function BackendGate({ children }: { children: ReactNode }) {
  const { state, retry } = useBackendAvailable();

  if (state === "checking") {
    return (
      <p className="text-sm opacity-70" role="status">
        Checking engine… / इंजन जाँचा जा रहा है…
      </p>
    );
  }

  if (state === "down") {
    return (
      <div className="space-y-2 rounded border border-amber-400 bg-amber-50 p-4 text-sm text-amber-900">
        <p role="status">
          This feature needs a reachable Legal Luminaire backend. Demo content stays available.
          <br />
          <span lang="hi">इस सुविधा के लिए चालू बैकएंड आवश्यक है। डेमो सामग्री उपलब्ध है।</span>
        </p>
        <Button type="button" size="sm" variant="outline" onClick={retry}>Retry / पुनः प्रयास</Button>
      </div>
    );
  }

  return <>{children}</>;
}
