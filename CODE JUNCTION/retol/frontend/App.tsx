/** @jsxRuntime automatic */
/* eslint-disable react-perf/jsx-no-new-object-as-prop */

// App.tsx — patched from compiled Retool bundle (agent-vite_data/index_7wdj.js).
// Original: full-screen StarterCanvas only, no router.
// Patch (retool.md v1 + Untitled-1.md v2): added Routes/Route + nav bar.
// Router provider lives in index.tsx.

import { Routes, Route, Link } from 'react-router-dom'
import { StarterCanvas } from './components/StarterCanvas'
import RemediationHub from './pages/RemediationHub'

export default function App() {
  return (
    <div
      style={{
        fontFamily: 'sans-serif',
        padding: 0,
        margin: 0,
        background: '#F0EFEE',
        position: 'relative',
        width: '100vw',
        height: '100vh',
        overflow: 'hidden',
      }}
    >
      {/* Navigation bar — added by patch */}
      <nav className="flex items-center gap-4 px-4 py-2 text-sm" style={{ position: 'relative', zIndex: 10 }}>
        <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
          Canvas
        </Link>
        <Link to="/remediation" className="text-muted-foreground hover:text-foreground transition-colors">
          Remediation Bundle
        </Link>
      </nav>

      {/* Router — added by patch */}
      <Routes>
        <Route path="/" element={<StarterCanvas fadeIn={false} />} />
        <Route path="/remediation" element={<RemediationHub />} />
      </Routes>
    </div>
  )
}
