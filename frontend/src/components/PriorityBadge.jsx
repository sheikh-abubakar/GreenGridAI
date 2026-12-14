import { CircleAlert, CircleCheck, TriangleAlert } from 'lucide-react'
import { PRIORITY } from '../lib/priority.js'

const ICONS = { High: TriangleAlert, Medium: CircleAlert, Low: CircleCheck }

export default function PriorityBadge({ priority }) {
  const Icon = ICONS[priority]
  const { color } = PRIORITY[priority]
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold text-slate-100"
      style={{ borderColor: `${color}80`, background: `${color}22` }}
    >
      <Icon size={13} style={{ color }} aria-hidden />
      {priority}
    </span>
  )
}
