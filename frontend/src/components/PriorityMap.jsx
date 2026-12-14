import { useMemo, useState } from 'react'
import { pct, PRIORITIES, PRIORITY } from '../lib/priority.js'
import PriorityBadge from './PriorityBadge.jsx'

export default function PriorityMap({ zones, selected, onSelect }) {
  const [tilted, setTilted] = useState(true)
  const [hover, setHover] = useState(null)

  const { byId, box } = useMemo(() => {
    const rows = zones.map((z) => z.row)
    const cols = zones.map((z) => z.col)
    const x = Math.min(...cols) - 1
    const y = Math.min(...rows) - 1
    return {
      byId: new Map(zones.map((z) => [z.tile_id, z])),
      box: { x, y, w: Math.max(...cols) - x + 2, h: Math.max(...rows) - y + 2 },
    }
  }, [zones])

  // Memoised so that moving the pointer doesn't re-render ~1,800 cells.
  const cells = useMemo(
    () => (
      <>
        {zones.map((z) => (
          <rect
            key={z.tile_id}
            data-id={z.tile_id}
            x={z.col + 0.06}
            y={z.row + 0.06}
            width={0.88}
            height={0.88}
            rx={0.14}
            fill={PRIORITY[z.priority].color}
          />
        ))}
        {zones
          .filter((z) => z.priority === 'High')
          .map((z) => (
            <rect
              key={z.tile_id}
              className="high-halo"
              x={z.col - 0.45}
              y={z.row - 0.45}
              width={1.9}
              height={1.9}
              rx={0.7}
              fill={PRIORITY.High.color}
            />
          ))}
      </>
    ),
    [zones],
  )

  const zoneAt = (event) => byId.get(event.target.dataset.id)

  const onMove = (event) => {
    const zone = zoneAt(event)
    if (!zone) return setHover(null)
    const bounds = event.currentTarget.getBoundingClientRect()
    setHover({ zone, x: event.clientX - bounds.left, y: event.clientY - bounds.top, width: bounds.width })
  }

  const outline = (zone) =>
    zone && (
      <rect
        x={zone.col - 0.1}
        y={zone.row - 0.1}
        width={1.2}
        height={1.2}
        fill="none"
        stroke="#fff"
        strokeWidth={0.22}
        pointerEvents="none"
      />
    )

  return (
    <section className="glass p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Priority Grid · Kozhikode</h2>
          <p className="text-xs text-slate-400">Row runs north to south, column west to east. Click a block.</p>
        </div>
        <div className="flex rounded-lg border border-slate-400/20 p-0.5 text-xs">
          {[
            [true, '3D Orbital Tilt'],
            [false, '2D Top-Down'],
          ].map(([value, label]) => (
            <button
              key={label}
              type="button"
              aria-pressed={tilted === value}
              onClick={() => setTilted(value)}
              className={`rounded-md px-3 py-1.5 ${tilted === value ? 'bg-emerald-500/20 text-emerald-200' : 'text-slate-400'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div
        className="relative flex h-[min(150vw,660px)] items-center justify-center overflow-hidden"
        style={{ perspective: '1400px' }}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        <div
          className="relative w-[min(420px,62%)] rounded-xl border border-cyan-300/20 bg-slate-950/70 transition-[transform,box-shadow] duration-700 ease-out"
          style={{
            transform: tilted ? 'rotateX(50deg) rotateZ(-24deg)' : 'none',
            boxShadow: tilted
              ? '-24px 36px 50px rgb(0 0 0 / 0.65), 0 0 60px rgb(34 211 238 / 0.12)'
              : '0 0 30px rgb(34 211 238 / 0.08)',
          }}
        >
          <svg
            viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
            className="block w-full cursor-pointer"
            onClick={(event) => zoneAt(event) && onSelect(zoneAt(event))}
            role="img"
            aria-label="Colour-coded priority grid. The table on this page lists the same blocks."
          >
            {cells}
            {outline(selected)}
            {outline(hover?.zone)}
          </svg>
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl">
            <div className="map-sweep absolute inset-x-0 h-px bg-cyan-300/70 shadow-[0_0_18px_6px_rgb(34_211_238/0.25)]" />
          </div>
        </div>

        {hover && (
          <div
            className="glass pointer-events-none absolute z-10 w-40 p-2.5 text-xs"
            style={{
              left: hover.x + 176 > hover.width ? hover.x - 172 : hover.x + 14,
              top: hover.y + 14,
            }}
          >
            <p className="font-mono font-semibold">{hover.zone.tile_id}</p>
            <p className="my-1 text-slate-300">Green: {pct(hover.zone.green_pct)}</p>
            <PriorityBadge priority={hover.zone.priority} />
          </div>
        )}
      </div>

      <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
        {PRIORITIES.map((p) => (
          <li key={p} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: PRIORITY[p].color }} />
            {p} ({PRIORITY[p].range})
          </li>
        ))}
        <li className="text-slate-500">Blank areas have no block in the data (water, cloud or border)</li>
      </ul>
    </section>
  )
}
