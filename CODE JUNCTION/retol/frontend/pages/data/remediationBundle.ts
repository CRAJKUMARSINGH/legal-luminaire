import guideRaw from '../../remediation-bundle/REMEDIATION-GUIDE-9.9.md?raw'
import p001 from '../../remediation-bundle/patches/001-pnpm-cross-spawn-override.patch?raw'
import p002 from '../../remediation-bundle/patches/002-python-requirements-pin.patch?raw'
import p003 from '../../remediation-bundle/patches/003-netlify-api-health.patch?raw'
import p004 from '../../remediation-bundle/patches/004-a11y-viewport-contrast.patch?raw'
import p005 from '../../remediation-bundle/patches/005-single-main-landmark.patch?raw'
import p006 from '../../remediation-bundle/patches/006-vite-manual-chunks.patch?raw'
import p007 from '../../remediation-bundle/patches/007-feature-flag-graceful-pages.patch?raw'
import verifyRaw from '../../remediation-bundle/scripts/verify-remediation.sh?raw'

export interface BundleFile {
  /** File name used on the user's disk when downloaded */
  name: string
  /** Where the file goes inside the legal-luminaire repo */
  target: string
  /** One-line description */
  description: string
  content: string
}

export const bundleFiles: BundleFile[] = [
  {
    name: 'REMEDIATION-GUIDE-9.9.md',
    target: 'repo root (or docs/)',
    description: 'Master guide: score-gap waterfall 6.9 → 9.9, issue ledger, ordered roadmap, verification matrix.',
    content: guideRaw,
  },
  {
    name: '001-pnpm-cross-spawn-override.patch',
    target: 'package.json (root)',
    description: 'S-1: pnpm override for the cross-spawn@7.0.6 critical advisory (GHSA-ghv9-86vm-4v8m).',
    content: p001,
  },
  {
    name: '002-python-requirements-pin.patch',
    target: 'backend/requirements.txt',
    description: 'S-2: raise pip floors for the 15 flagged deps; clean-venv rebuild procedure.',
    content: p002,
  },
  {
    name: '003-netlify-api-health.patch',
    target: 'netlify.toml',
    description: 'H-1: /api/v1/* rewrite before the SPA fallback so health returns JSON.',
    content: p003,
  },
  {
    name: '004-a11y-viewport-contrast.patch',
    target: 'index.html + theme tokens',
    description: 'A-1/A-2: remove maximum-scale=1; token-level contrast fixes for the 41 axe nodes.',
    content: p004,
  },
  {
    name: '005-single-main-landmark.patch',
    target: 'Layout.tsx + two views',
    description: 'A-3: one top-level <main>; views become div/section.',
    content: p005,
  },
  {
    name: '006-vite-manual-chunks.patch',
    target: 'vite.config.ts',
    description: 'P-1: manualChunks vendor split to drop the 615 kB entry under the 500 kB warning.',
    content: p006,
  },
  {
    name: '007-feature-flag-graceful-pages.patch',
    target: 'router + new component',
    description: 'N-1: DisabledFeaturePage replaces the three flag-gated 404 dead ends.',
    content: p007,
  },
  {
    name: 'verify-remediation.sh',
    target: 'scripts/',
    description: 'Post-remediation verification sweep mapped to the audit checklist (chmod +x before use).',
    content: verifyRaw,
  },
]

export const fullBundleName = 'legal-luminaire-remediation-bundle.md'

/** Combined single-file bundle: every file delimited with its repo target. */
export function buildCombinedBundle(): string {
  const header = [
    '# LEGAL LUMINAIRE — COMPLETE REMEDIATION BUNDLE (6.9 → 9.9)',
    '',
    'Single-file concatenation of all bundle files. Each section states where the',
    'file belongs inside the legal-luminaire repository. For per-file downloads use',
    'the individual buttons on the Remediation page.',
    '',
  ].join('\n')
  return (
    header +
    bundleFiles
      .map(
        (f) =>
          `\n\n<!-- ===================== ${f.name} ===================== -->\n` +
          `<!-- Repo target: ${f.target} -->\n\n` +
          f.content,
      )
      .join('\n')
  )
}
