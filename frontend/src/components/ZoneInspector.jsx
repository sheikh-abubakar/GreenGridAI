import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect } from 'react'
import { pct, PRIORITY } from '../lib/priority.js'
import PriorityBadge from './PriorityBadge.jsx'

export default function ZoneInspector({ zone, onClose }) {
  useEffect(() => {
    if (!zone) return
    const onKey = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zone, onClose])

  return (
    <AnimatePresence>
      {zone && (
        <motion.aside
          className="glass fixed top-28 right-3 bottom-3 z-20 w-[min(340px,calc(100vw-1.5rem))] overflow-y-auto p-5 sm:top-20"
          initial={{ x: 380, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 380, opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 260 }}
          aria-label="Block inspector"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs tracking-widest text-slate-400 uppercase">Block inspector</p>
              <h3 className="font-mono text-xl font-semibold">{zone.tile_id}</h3>
            </div>
            <button type="button" onClick={onClose} aria-label="Close inspector" className="p-1 text-slate-400">
              <X size={18} />
            </button>
          </div>

          <p className="mt-4 text-4xl font-bold">{pct(zone.green_pct)}</p>
          <p className="mb-2 text-sm text-slate-400">green cover</p>
          <PriorityBadge priority={zone.priority} />

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-700/60">
            <div
              className="h-full rounded-full"
              style={{ width: `${zone.green_pct}%`, background: PRIORITY[zone.priority].color }}
            />
          </div>

          <h4 className="mt-5 text-sm font-semibold text-emerald-300">Plantation recommendation</h4>
          <p className="mt-1 text-sm text-slate-300">{PRIORITY[zone.priority].recommendation}</p>

          <dl className="mt-5 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-slate-400/15 pt-4 text-sm">
            {[
              ['Grid row / col', `${zone.row} / ${zone.col}`],
              ['Pixel bbox', zone.bbox.join(', ')],
              ['Source file', zone.file],
              ['Cloud ratio', pct(zone.cloud_ratio * 100)],
              ['Water tile', zone.is_water ? 'Yes' : 'No'],
              ['U-Net green', pct(zone.unet_green_pct)],
              ['Shadow-aware index', pct(zone.v2_green_pct)],
              ['Refined index', pct(zone.refined_green_pct)],
              ['ExG index', pct(zone.exg_green_pct)],
              ['Texture std', zone.mean_std],
              ['Edge strength', zone.edge_strength],
            ].map(([term, value]) => (
              <div key={term} className="contents">
                <dt className="text-slate-400">{term}</dt>
                <dd className="text-right font-mono text-xs leading-5">{value}</dd>
              </div>
            ))}
          </dl>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
