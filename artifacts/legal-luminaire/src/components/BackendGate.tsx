import type { ReactNode } from "react";
import { useBackendAvailable } from "@/hooks/useBackendAvailable";

/**
 * Renders `children` once the engine probe succeeds; shows a bilingual notice
 * with a Retry only when it fails. Children render while still "checking" so a
 * slow network never flashes the notice (E4).
 */
export function BackendGate({ children }: { children: ReactNode }) {
  const { state, retry } = useBackendAvailable();

  if (state === "down") {
    return (
      <div role="status" className="rounded border border-amber-400 bg-amber-50 p-4 text-sm text-amber-900">
        The legal engine is not reachable right now. Start the backend, then retry — demo content
        stays fully available.
        <br />
        इस समय कानूनी इंजन उपलब्ध नहीं है। बैकएंड प्रारंभ करें, फिर पुनः प्रयास करें — डेमो सामग्री पूरी तरह उपलब्ध है।
        <div className="mt-3">
          <button
            type="button"
            onClick={() => void retry()}
            className="rounded border border-amber-500 px-3 py-1 font-medium hover:bg-amber-100"
          >
            Retry / पुनः प्रयास
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
