import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { pct, PRIORITIES } from '../lib/priority.js'
import PriorityBadge from './PriorityBadge.jsx'

const PAGE_SIZE = 12

export default function ZoneTable({ zones, onSelect }) {
  const [filter, setFilter] = useState('All')
  const [sort, setSort] = useState('asc')
  const [page, setPage] = useState(0)

  const rows = useMemo(() => {
    const filtered = filter === 'All' ? zones : zones.filter((z) => z.priority === filter)
    const direction = sort === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => direction * (a.green_pct - b.green_pct))
  }, [zones, filter, sort])

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))

  return (
    <section className="glass p-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="mr-auto font-semibold">Urban blocks</h2>
        <div className="flex gap-1" role="group" aria-label="Filter by priority">
          {['All', ...PRIORITIES].map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={filter === option}
              onClick={() => {
                setFilter(option)
                setPage(0)
              }}
              className={`rounded-lg border px-3 py-1 text-xs ${
                filter === option
                  ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
                  : 'border-slate-400/20 text-slate-400'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
        <select
          value={sort}
          onChange={(event) => {
            setSort(event.target.value)
            setPage(0)
          }}
          aria-label="Sort blocks"
          className="rounded-lg border border-slate-400/20 bg-panel px-2 py-1 text-xs"
        >
          <option value="asc">Lowest Green %</option>
          <option value="desc">Highest Green %</option>
        </select>
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead className="text-xs text-slate-400 uppercase">
            <tr className="border-b border-slate-400/15">
              <th className="py-2 font-medium">Tile ID</th>
              <th className="font-medium">Row / Col</th>
              <th className="text-right font-medium">Green %</th>
              <th className="pl-6 font-medium">Priority</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((z) => (
              <tr
                key={z.tile_id}
                onClick={() => onSelect(z)}
                className="cursor-pointer border-b border-slate-400/10 hover:bg-emerald-400/5"
              >
                <td className="py-1.5 font-mono">
                  <button type="button">{z.tile_id}</button>
                </td>
                <td className="text-slate-400">
                  {z.row} / {z.col}
                </td>
                <td className="text-right tabular-nums">{pct(z.green_pct)}</td>
                <td className="pl-6">
                  <PriorityBadge priority={z.priority} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
        <span>{rows.length.toLocaleString('en-US')} blocks</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
            aria-label="Previous page"
            className="rounded border border-slate-400/20 p-1 disabled:opacity-30"
          >
            <ChevronLeft size={14} />
          </button>
          <span className="tabular-nums">
            Page {page + 1} of {pages}
          </span>
          <button
            type="button"
            disabled={page >= pages - 1}
            onClick={() => setPage(page + 1)}
            aria-label="Next page"
            className="rounded border border-slate-400/20 p-1 disabled:opacity-30"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </section>
  )
}
