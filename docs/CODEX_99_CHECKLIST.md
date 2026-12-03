# Legal Luminaire 9.9 release checklist

Record the candidate SHA, deployment ID, test date, and evidence links for each completed item. Use the [remediation guide](CODEX_TO_99_PATCH.md) for commands and scope.

- [ ] Inventory root cleanup candidates and verify each candidate's consumers before removal or relocation.
- [x] Link the open blocker records from release readiness and retain their owners and acceptance criteria.
- [ ] Install from the frozen lockfile and pass `pnpm launch:gate` on a clean Windows and Linux checkout.
- [ ] Verify PR CI and required status checks, tutorial fixture validation, and offline browser smoke.
- [ ] Verify the zero-key first-run demo, paired examples, Rajasthan tutorial discovery, bilingual drafting, and download.
- [ ] Record the Fact-Fit, citation-blocking, redaction, and export results for this candidate.
- [ ] Verify production identity and case isolation against the staging acceptance criteria.
- [ ] Close or formally document dependency exceptions and obtain qualified review of authoritative legal sources.
- [ ] Record the deployed commit and pass the robotic Netlify smoke check, including API health JSON.
- [ ] Run a fresh independent audit against the same evidence and record its score and outstanding findings.
