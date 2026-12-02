/** Synthetic tutorial fixtures shared by the tutorial library and Brief Workspace. */
import type { TutorialPair } from "./tutorial-pair-types";

const fixtures = import.meta.glob<TutorialPair>("../../../../tutorial-data/pairs/TP-RJ-*.json", {
  eager: true,
  import: "default",
});

export const RAJASTHAN_TUTORIAL_PAIRS = Object.values(fixtures)
  .sort((first, second) => first.id.localeCompare(second.id, "en", { numeric: true }));
