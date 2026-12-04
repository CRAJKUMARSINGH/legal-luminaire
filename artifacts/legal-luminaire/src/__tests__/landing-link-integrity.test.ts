/**
 * Landing-page link integrity.
 *
 * Guards the class of defect where a CTA points at a path that exists nowhere
 * in routes.tsx. Compiles every path="/…" in the route table to a segment
 * matcher, then asserts every internal href rendered on the landing page
 * resolves against it.
 *
 * The shared matcher includes declared routes and supported aliases.
 */
import { describe, expect, it } from "vitest";
import { LINK, read, resolves } from "./helpers/route-universe";

const LANDING_SOURCES = [
  "pages/Home.tsx",
  "components/home/PremiumHeroBanner.tsx",
  "components/home/OnboardingHero.tsx",
  "components/home/DemoModeCard.tsx",
  "components/home/RecentCasesWidget.tsx",
  "components/GuidedFlow.tsx",
  "components/HarveyEvaluationPanel.tsx",
  "components/SaraswatiMascot.tsx",
];

describe("landing page links", () => {
  it("every internal href resolves to a real route", () => {
    const broken: string[] = [];

    for (const file of LANDING_SOURCES) {
      for (const [, literal, template] of read(file).matchAll(LINK)) {
        const href = literal ?? template;
        if (!resolves(href)) broken.push(`${file}: ${href}`);
      }
    }

    expect(broken).toEqual([]);
  });

  it("hero footer uses client-side navigation for internal targets", () => {
    const raw = [...read("components/home/PremiumHeroBanner.tsx").matchAll(/<a\s[^>]*href="(\/[^"]*)"/g)]
      .map((m) => m[1]);

    expect(raw).toEqual([]);
  });
});
