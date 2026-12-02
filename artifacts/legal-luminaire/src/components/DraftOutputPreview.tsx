import { useId } from "react";

interface DraftOutputPreviewProps {
  text: string;
  emptyMessage: string;
  language?: "en" | "hi";
}

export function DraftOutputPreview({ text, emptyMessage, language }: DraftOutputPreviewProps) {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="min-w-0 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
      <h2 id={headingId} className="mb-3 font-semibold">Output preview</h2>
      {text.trim() ? (
        <div
          role="region"
          aria-label="Draft text"
          tabIndex={0}
          lang={language}
          className="max-h-[65vh] overflow-auto whitespace-pre-wrap break-words rounded-lg border bg-background p-4 font-serif text-sm leading-relaxed sm:p-6"
        >
          {text}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">{emptyMessage}</p>
      )}
    </section>
  );
}
