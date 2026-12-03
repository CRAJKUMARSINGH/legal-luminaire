import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { fireEvent, screen } from "@testing-library/dom";
import { afterEach, expect, it, vi } from "vitest";
import "@testing-library/jest-dom/vitest";

vi.mock("@/context/CaseContext", () => ({
  useCaseContext: () => ({ selectedCase: { id: "synthetic-citation-test" } }),
}));

let root: Root | undefined;
let container: HTMLDivElement | undefined;
afterEach(async () => {
  await act(async () => root?.unmount());
  container?.remove();
  vi.unstubAllGlobals();
});

it.each([
  [0, "(2099) 99 SCC 99999"],
  [1, "(1979) 3 SCC 4; (२०९९) ९९ SCC ९९९९९"],
])("disables bilingual export for an unknown reporter in panel %i", async (panel, draft) => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("React", React);
  const { default: BilingualDraftPage } = await import("@/pages/BilingualDraftPage");
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => root?.render(<BilingualDraftPage />));
  const exportButton = screen.getByRole("button", { name: /export .txt/i });
  const editor = screen.getAllByRole("textbox")[panel]!;
  await act(async () => { fireEvent.change(editor, { target: { value: "(1979) 3 SCC 4" } }); });
  expect(exportButton).toBeEnabled();
  await act(async () => { fireEvent.change(editor, { target: { value: draft } }); });
  expect(exportButton).toBeDisabled();
  expect(screen.getByText(/resolve blocked citations/i)).toBeVisible();
});
