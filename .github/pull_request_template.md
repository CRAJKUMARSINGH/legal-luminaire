## Summary
<!-- One paragraph: what changed and why. -->

## Type of change
- [ ] Bug fix
- [ ] New feature
- [ ] Refactor / structural
- [ ] Documentation / governance

## Accuracy contract
- [ ] No citation tier was changed without updating the registry
- [ ] PENDING citations are still blocked from all draft exports
- [ ] `saveCases` / `loadCasesWithReport` changes have passing store tests
- [ ] No `VITE_API_URL` was added to Netlify environment variables

## Evidence
<!-- Paste terminal output showing tests pass and build succeeds. -->
```bash
pnpm --filter @workspace/legal-luminaire run test
pnpm --filter @workspace/legal-luminaire run build
```

## Checklist
- [ ] `pnpm run typecheck` passes
- [ ] `pnpm --filter @workspace/legal-luminaire run test` passes  
- [ ] `pnpm --filter @workspace/legal-luminaire run build` succeeds
- [ ] No new `console.error` or unhandled promise rejections added
- [ ] CODEOWNERS files updated if new protected paths were added
