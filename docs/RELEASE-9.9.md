# Legal Luminaire 9.9 release guide

This guide reconciles the audit at `ae565d3` with the integration branch at `8204299`. The audit recorded **6.9/10**. Treat 9.9 as a release target and require fresh evidence against the deployed commit before rescoring.

## Markdown sources reviewed

| Source in CODE JUNCTION | Treatment |
| --- | --- |
| `LEGAL-LUMINAIRE-9.9-GUIDE.md` | Composite guide. Use its checklists after comparing the overlapping patches with the integration branch. Its older examples target a different source snapshot. |
| `hercules/LEGAL-LUMINAIRE-9.9-GUIDE.md` | Release plan and sign-off evidence. The Node advisory and launch fixes already overlap with the integration work. |
| `v.md` | Venice patch text. Keep one source for review because its SHA-256 matches `venice.md`. |
| `venice.md` | Use as the representative Venice input. The proposed hard-coded backend URL requires verified ownership and readiness before deployment. |
| `genspark/guide.md` | Reviewed the inline remediation. The external patch is gated behind an export wall and its stated applicability is for `ae565d3`. |
| `retol/retool.md` | Local remediation UI and companion notes. The prototype lives separately from the production app. |
| `retol/Untitled-1.md` | Overlapping Retool excerpts and recommendations. Use the current source and fresh tests to resolve differences. |
| `retol/frontend/remediation-bundle/REMEDIATION-GUIDE-9.9.md` | Representative Retool bundle guide. The seven published `.patch` files are prose and before/after snippets. `git apply --check` rejected all seven as invalid unified patches. |
| `retol/frontend/public/remediation-files/REMEDIATION-GUIDE-9.9.md` | Byte-identical to the remediation-bundle guide and therefore a duplicate input. |

Generated build output and dependency documentation are outside this inventory.

## Verified deployment blocker

The public Netlify homepage and drafting deep link returned HTTP 200 HTML. `/api/v1/health` also returned HTTP 200 HTML. This fails API readiness and is consistent with the SPA fallback answering API traffic. The new read-only release check verifies both HTML shell routes and real API JSON with provider and index readiness.

```sh
node scripts/check-netlify-release.mjs https://legal-luminaire.netlify.app
```

Use the configured preview URL for an isolated release candidate. Use a verified HTTPS FastAPI origin in the approved site build configuration. Keep the API rule ahead of the SPA rule and require a JSON response from the API. Add authenticated session verification with synthetic case data when the preview is configured to require sign-in.

## Release proof, in order

1. **Build and supply chain.** Use the repository-pinned pnpm and Node 22. Run a frozen install and build from a clean checkout. Repeat the Node audit and audit the Python environment resolved for the intended host. Record packages, commands, versions, and explicit exceptions.
2. **Data and security workflows.** Run the backend suite and check case ownership, upload, redaction, citation blocking, and export. Preserve the legal-source review gates. Track source-evidence skips until the required evidence arrives.
3. **Navigation and accessibility.** Run the browser smoke suite, direct-link recovery, keyboard navigation, and axe on Home, Brief Workspace, tutorial detail, and drafting. Check zoom and one main landmark on each affected page.
4. **Performance.** Measure actual compressed entry bytes and the static import graph. Run browser-based performance checks and record the conditions alongside LCP, CLS, and blocking time.
5. **Representative coverage.** Run the 125 beginner, 75 intermediate, and 51 advanced synthetic-persona cases, with seeded random order, recovery paths, refresh persistence, and complete workflows.
6. **Hosted readiness.** Record the deployed SHA, run the read-only deployment check, test a synthetic brief through the approved preview, and confirm its citation and export behavior before sign-off.

The integration checkout contained other uncommitted fixes during this review. This handoff branch carries the Netlify verification tool and release guide independently. It does not certify the full remediation set or modify the production deployment.
