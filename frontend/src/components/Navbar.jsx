import { BarChart3, BrainCircuit, Orbit, ScanLine } from 'lucide-react'

const TABS = [
  { id: 'analytics', label: 'City Analytics', icon: BarChart3 },
  { id: 'scanner', label: 'Live AI Scanner', icon: ScanLine },
  { id: 'insights', label: 'Model Insights', icon: BrainCircuit },
]

export default function Navbar({ view, onNavigate }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-400/10 bg-space/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <span className="text-lg font-bold text-emerald-300">GreenGridAI</span>
        <nav className="order-last flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={view === id ? 'page' : undefined}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition ${
                view === id ? 'bg-emerald-500/15 text-emerald-200' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Icon size={15} aria-hidden /> {label}
            </button>
          ))}
        </nav>
        <button
          type="button"
          onClick={() => onNavigate('orbit')}
          className="ml-auto flex items-center gap-2 rounded-lg border border-cyan-300/25 px-3 py-1.5 text-xs text-cyan-200 transition hover:bg-cyan-400/10"
        >
          <Orbit size={14} aria-hidden /> Return to Orbit
        </button>
      </div>
    </header>
  )
}
