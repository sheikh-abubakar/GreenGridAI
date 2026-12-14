import { motion } from 'framer-motion'
import { Blocks, Leaf, RefreshCw, Sprout, TriangleAlert } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { getSummary, getZones } from '../api.js'
import CountUp from '../components/CountUp.jsx'
import PriorityChart from '../components/PriorityChart.jsx'
import PriorityMap from '../components/PriorityMap.jsx'
import ZoneInspector from '../components/ZoneInspector.jsx'
import ZoneTable from '../components/ZoneTable.jsx'

function Kpi({ icon: Icon, label, color, delay, children }) {
  return (
    <motion.div
      className="glass p-4"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <p className="flex items-center gap-2 text-xs tracking-wide text-slate-400 uppercase">
        <Icon size={15} style={{ color }} aria-hidden /> {label}
      </p>
      <p className="mt-2 text-2xl font-bold sm:text-3xl">{children}</p>
    </motion.div>
  )
}

export default function Analytics({ active }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [selected, setSelected] = useState(null)
  const closeInspector = useCallback(() => setSelected(null), [])

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([getSummary(controller.signal), getZones(controller.signal)])
      .then(([summary, zones]) => setData({ summary, zones }))
      .catch((err) => err.name !== 'AbortError' && setError(err.message))
    return () => controller.abort()
  }, [attempt])

  if (error) {
    return (
      <div className="glass mx-auto max-w-lg p-6 text-center" role="alert">
        <TriangleAlert className="mx-auto text-medium" aria-hidden />
        <p className="mt-3 text-sm">{error}</p>
        <button
          type="button"
          onClick={() => {
            setError(null)
            setAttempt(attempt + 1)
          }}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-emerald-950"
        >
          <RefreshCw size={14} aria-hidden /> Retry
        </button>
      </div>
    )
  }
  if (!data) return <p className="py-20 text-center text-slate-400">Downlinking city data…</p>

  const { summary, zones } = data
  const counts = summary.priority_counts

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi icon={Blocks} label="Total Urban Blocks" color="#22d3ee" delay={0}>
          <CountUp value={summary.total_blocks} />
        </Kpi>
        <Kpi icon={Leaf} label="Avg Green Cover" color="#10b981" delay={0.08}>
          <CountUp value={summary.avg_green_pct} decimals={2} suffix="%" />
        </Kpi>
        <Kpi icon={TriangleAlert} label="High Priority" color="#ef4444" delay={0.16}>
          <CountUp value={counts.High} />
        </Kpi>
        <Kpi icon={Sprout} label="Medium / Low" color="#f59e0b" delay={0.24}>
          <CountUp value={counts.Medium} /> <span className="text-slate-500">/</span>{' '}
          <CountUp value={counts.Low} />
        </Kpi>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <PriorityMap zones={zones} selected={selected} onSelect={setSelected} />
        <div className="space-y-4">
          {/* Recharts cannot measure a hidden container. */}
          {active && <PriorityChart counts={counts} total={summary.total_blocks} />}
          <ZoneTable zones={zones} onSelect={setSelected} />
        </div>
      </div>

      {/* The inspector is position:fixed; `active` closes it while another view is showing. */}
      <ZoneInspector zone={active ? selected : null} onClose={closeInspector} />
    </div>
  )
}
