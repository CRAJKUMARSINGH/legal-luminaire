/**
 * Week 04 drafting-intake examples (EX-033 … EX-041).
 *
 * These nine fixtures used to be one page component each (Example33Page …
 * Example41Page). They are identical in shape, so they are folded into a
 * single registry consumed by /example/:id (D-3 route de-sprawl).
 */
import example33 from "@/fixtures/week04/example33_sale_deed_unreleased_mortgage.json";
import example34 from "@/fixtures/week04/example34_commercial_lease.json";
import example35 from "@/fixtures/week04/example35_mortgage_family_business.json";
import example36 from "@/fixtures/week04/example36_gift_deed.json";
import example37 from "@/fixtures/week04/example37_will_shares_executor_conflict.json";
import example38 from "@/fixtures/week04/example38_limited_poa.json";
import example39 from "@/fixtures/week04/example39_partnership_deed.json";
import example40 from "@/fixtures/week04/example40_easement_creation.json";
import example41 from "@/fixtures/week04/example41_subdivision.json";

export type Week04Example = {
  id: string;
  domain: string;
  complexity: string;
  approachStatus: string;
  documents: string[];
  actionPlan: string;
  draftStatus: string;
};

export const EXAMPLES: Week04Example[] = [
  example33,
  example34,
  example35,
  example36,
  example37,
  example38,
  example39,
  example40,
  example41,
];

/** Resolve an example by its two-digit slug (the `:id` in /example/:id). */
export function findExample(slug: string): Week04Example | undefined {
  return EXAMPLES.find((e) => e.id === `example${slug}`);
}
