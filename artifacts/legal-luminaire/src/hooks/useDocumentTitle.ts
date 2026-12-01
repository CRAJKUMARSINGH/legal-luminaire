import { useEffect } from "react";

const BASE = "Legal Luminaire";

/**
 * G-6 — per-page <title>.
 * Sets document.title to "<title> · Legal Luminaire" for the lifetime of the
 * page, restoring the previous title on unmount. Helps tabs and bookmarks.
 */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    if (!title) return;
    const previous = document.title;
    document.title = `${title} · ${BASE}`;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
