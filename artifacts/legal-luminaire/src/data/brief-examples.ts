import tc01 from "../../../../sample_cases/functional/TC-01-building-collapse.md?raw";
import tc02 from "../../../../test-assets/synthetic-inputs/bail-application-facts.md?raw";
import tc03 from "../../../../sample_cases/functional/TC-03-ni-act-discharge.md?raw";
import tcE07 from "../../../../test-assets/synthetic-inputs/adversarial-fake-citation.md?raw";
import expected01 from "../../../../sample_cases/functional/expected-outputs/TC-01-expected-output.md?raw";
import expected02 from "../../../../sample_cases/functional/expected-outputs/TC-02-expected-output.md?raw";
import expected03 from "../../../../sample_cases/functional/expected-outputs/TC-03-expected-output.md?raw";
import expectedE07 from "../../../../sample_cases/functional/expected-outputs/TC-E07-expected-output.md?raw";
import { RAJASTHAN_TUTORIAL_PAIRS } from "./rajasthan-tutorial-pairs";

export interface BriefExample {
  id: string;
  title: string;
  input: string;
  output: string;
}

export const BRIEF_EXAMPLES: BriefExample[] = [
  { id: "TC-01", title: "Building collapse defence", input: tc01, output: expected01 },
  { id: "TC-02", title: "NDPS bail", input: tc02, output: expected02 },
  { id: "TC-03", title: "NI Act discharge", input: tc03, output: expected03 },
  { id: "TC-E07", title: "Unverified citation refusal", input: tcE07, output: expectedE07 },
  ...RAJASTHAN_TUTORIAL_PAIRS.map(({ id, title, input, expected }) => ({
    id, title, input: input.text,
    output: expected.drafts.map((draft) => `${draft.title}\n${draft.body || draft.blockedReason || draft.status}`).join("\n\n")
      || expected.terminalOutcome.rationale,
  })),
];
