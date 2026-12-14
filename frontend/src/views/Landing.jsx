import { motion } from 'framer-motion'
import { Map as MapIcon, Satellite, ScanLine } from 'lucide-react'
import { useEffect, useState } from 'react'
import Globe from '../components/Globe.jsx'

const KOZHIKODE = [11.2588, 75.7804]
const DESCENT_MS = 1400

export default function Landing({ onExplore, onScan }) {
  const [descending, setDescending] = useState(false)

  useEffect(() => {
    if (!descending) return
    const timer = setTimeout(onExplore, DESCENT_MS)
    return () => clearTimeout(timer)
  }, [descending, onExplore])

  return (
    <motion.main
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <motion.div
        className="relative z-10 text-center"
        animate={{ opacity: descending ? 0 : 1, y: descending ? -30 : 0 }}
      >
        <p className="mb-2 flex items-center justify-center gap-2 text-xs tracking-[0.35em] text-emerald-300 uppercase">
          <Satellite size={14} aria-hidden /> Mission Control
        </p>
        <h1 className="bg-gradient-to-r from-emerald-300 via-cyan-200 to-emerald-400 bg-clip-text text-5xl font-bold tracking-tight text-transparent sm:text-6xl">
          GreenGridAI
        </h1>
        <p className="mt-2 text-sm text-slate-300 sm:text-base">
          Orbital Urban Greenery &amp; Plantation Priority Intelligence
        </p>
      </motion.div>

      <motion.div
        className="w-[min(92vw,58vh,640px)]"
        animate={descending ? { scale: 3.6, opacity: 0 } : { scale: 1, opacity: 1 }}
        transition={
          descending
            ? { duration: DESCENT_MS / 1000, ease: [0.6, 0, 0.8, 0.4], opacity: { delay: 0.9, duration: 0.5 } }
            : { duration: 0.8 }
        }
      >
        <Globe focus={descending ? KOZHIKODE : null} />
      </motion.div>

      <motion.div
        className="relative z-10 flex flex-wrap justify-center gap-3"
        animate={{ opacity: descending ? 0 : 1, y: descending ? 30 : 0 }}
      >
        <button
          type="button"
          disabled={descending}
          onClick={() => setDescending(true)}
          className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 font-semibold text-emerald-950 shadow-[0_0_30px_rgb(16_185_129/0.45)] transition hover:bg-emerald-400"
        >
          <MapIcon size={18} aria-hidden /> Explore Kozhikode Grid
        </button>
        <button
          type="button"
          disabled={descending}
          onClick={onScan}
          className="glass flex items-center gap-2 px-5 py-3 font-semibold text-cyan-100 transition hover:border-cyan-300/50"
        >
          <ScanLine size={18} aria-hidden /> Launch Live Satellite Scanner
        </button>
      </motion.div>

      <p className="relative z-10 mt-3 h-4 text-xs text-slate-400" aria-live="polite">
        {descending ? 'Descending to Kozhikode · 11.2588° N, 75.7804° E' : 'Drag the globe to rotate'}
      </p>
    </motion.main>
  )
}
