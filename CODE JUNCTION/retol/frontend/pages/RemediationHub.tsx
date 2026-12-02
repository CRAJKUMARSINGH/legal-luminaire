import { useState } from 'react'
import { Download, FileText, Package, ChevronDown, AlertTriangle, ClipboardCopy, Check } from 'lucide-react'
import { bundleFiles, buildCombinedBundle, fullBundleName, type BundleFile } from './data/remediationBundle'

/** Same-origin URL for a bundle asset (CSP-safe download link). */
function fileUrl(name: string): string {
  return `${import.meta.env['BASE_URL']}remediation-files/${encodeURIComponent(name)}`
}

/** Fallback copy-to-clipboard, used when the preview iframe blocks downloads. */
async function copyToClipboard(content: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(content)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = content
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      return ok
    } catch {
      return false
    }
  }
}

function downloadViaBlob(fileName: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

const scoreRows = [
  { area: 'Security & dependencies', before: 0.3, after: 1.4, delta: '+1.10' },
  { area: 'Hosted readiness', before: 0.3, after: 1.0, delta: '+0.70' },
  { area: 'Navigation & workflows', before: 2.1, after: 2.5, delta: '+0.40' },
  { area: 'A11y & performance', before: 0.6, after: 1.0, delta: '+0.35' },
  { area: 'Build & dev workflow', before: 1.7, after: 2.0, delta: '+0.30' },
  { area: 'Backend & data', before: 1.9, after: 2.0, delta: '+0.10' },
]

function CopyButton({ content, label = 'Copy' }: { content: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={async () => {
        if (await copyToClipboard(content)) {
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        }
      }}
      className="inline-flex shrink-0 items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent"
    >
      {copied ? (
        <Check className="h-4 w-4 text-primary" aria-hidden="true" />
      ) : (
        <ClipboardCopy className="h-4 w-4" aria-hidden="true" />
      )}
      {copied ? 'Copied' : label}
    </button>
  )
}

export default function RemediationHub() {
  const [preview, setPreview] = useState<BundleFile>(bundleFiles[0]!)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-6 py-10">
        {/* Header */}
        <header className="mb-8">
          <p className="text-sm font-medium text-muted-foreground">CRAJKUMARSINGH/legal-luminaire</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Remediation Bundle: 6.9 → 9.9</h1>
          <p className="mt-2 max-w-3xl text-muted-foreground">
            Every fix derived strictly from <span className="font-medium text-foreground">AUDIT-REPORT-v1.0.md</span> evidence —
            file paths, versions, and counts as cited. No line numbers are claimed; each patch carries a locator and a
            verification step, and is independently revertible.
          </p>
        </header>

        {/* Score waterfall */}
        <section className="mb-8 rounded-lg border bg-card p-5 shadow-sm">
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
            <Package className="h-5 w-5 text-primary" aria-hidden="true" />
            Score-gap waterfall
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Area</th>
                  <th className="py-2 pr-4 text-right font-medium">Before</th>
                  <th className="py-2 pr-4 text-right font-medium">After</th>
                  <th className="py-2 text-right font-medium">Gain</th>
                </tr>
              </thead>
              <tbody>
                {scoreRows.map((r) => (
                  <tr key={r.area} className="border-b last:border-0">
                    <td className="py-2 pr-4">{r.area}</td>
                    <td className="py-2 pr-4 text-right tabular-nums">{r.before.toFixed(1)}</td>
                    <td className="py-2 pr-4 text-right font-medium tabular-nums">{r.after.toFixed(1)}</td>
                    <td className="py-2 text-right tabular-nums text-primary">{r.delta}</td>
                  </tr>
                ))}
                <tr>
                  <td className="py-2 pr-4 font-semibold">Total</td>
                  <td className="py-2 pr-4 text-right font-semibold tabular-nums">6.9</td>
                  <td className="py-2 text-right font-semibold tabular-nums">9.9</td>
                  <td className="py-2 text-right font-semibold tabular-nums text-primary">+3.00</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Honesty note */}
        <div className="mb-8 flex gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            <span className="font-semibold">Apply with review.</span> These patches were authored without repository
            source access, so they are intent-accurate but context-unverified. Apply one at a time, verify per the
            embedded steps, and commit each separately so every fix is independently revertible.
          </p>
        </div>

        {/* Download actions — same-origin links so the CSP allows them */}
        <section className="mb-4 flex flex-wrap items-center gap-3">
          {bundleFiles.map((f) => (
            <a
              key={f.name}
              href={fileUrl(f.name)}
              download={f.name}
              className="inline-flex items-center gap-2 rounded-md border bg-card px-3 py-1.5 text-xs font-medium transition-colors hover:bg-accent"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {f.name}
            </a>
          ))}
          <button
            onClick={() => downloadViaBlob(fullBundleName, buildCombinedBundle())}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download combined bundle
          </button>
          <CopyButton content={buildCombinedBundle()} label="Copy combined bundle" />
        </section>

        <p className="mb-8 text-xs text-muted-foreground">
          If nothing downloads, the editor preview iframe may be blocking it — open the app in a full browser tab
          (published app or preview toolbar's open-in-tab control), or use the copy buttons instead.
        </p>

        {/* File list + preview */}
        <section className="grid gap-6 md:grid-cols-[320px_1fr]">
          <aside>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
              <FileText className="h-5 w-5 text-primary" aria-hidden="true" />
              Bundle files
            </h2>
            <ul className="space-y-2">
              {bundleFiles.map((f) => (
                <li key={f.name}>
                  <button
                    onClick={() => setPreview(f)}
                    className={`w-full rounded-md border p-3 text-left transition-colors ${
                      preview.name === f.name ? 'border-primary bg-accent' : 'bg-card hover:bg-accent/60'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-medium">{f.name}</span>
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">{f.description}</span>
                    <span className="mt-1 block text-[11px] text-muted-foreground">→ {f.target}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <div className="min-w-0">
            <div className="mb-2 flex items-center justify-between gap-4">
              <h2 className="truncate font-mono text-sm font-semibold">{preview.name}</h2>
              <span className="flex shrink-0 items-center gap-2">
                <a
                  href={fileUrl(preview.name)}
                  download={preview.name}
                  className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download
                </a>
                <CopyButton content={preview.content} />
              </span>
            </div>
            <pre className="max-h-[60vh] overflow-auto rounded-lg border bg-muted/40 p-4 text-xs leading-relaxed">
              {preview.content}
            </pre>
          </div>
        </section>
      </div>
    </div>
  )
}
