import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { PRIORITIES, PRIORITY } from '../lib/priority.js'

export default function PriorityChart({ counts, total }) {
  const data = PRIORITIES.map((name) => ({ name, value: counts[name] }))
  const share = (value) => `${((value / total) * 100).toFixed(1)}%`

  return (
    <section className="glass p-4">
      <h2 className="font-semibold">Priority distribution</h2>
      <div className="relative h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius="62%" outerRadius="90%" stroke="#0b1120" strokeWidth={2}>
              {data.map((d) => (
                <Cell key={d.name} fill={PRIORITY[d.name].color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${value.toLocaleString('en-US')} blocks (${share(value)})`, name]}
              contentStyle={{ background: '#0b1120', border: '1px solid #334155', borderRadius: 8 }}
              itemStyle={{ color: '#e2e8f0' }}
              wrapperStyle={{ zIndex: 10 }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold">{total.toLocaleString('en-US')}</span>
          <span className="text-xs text-slate-400">blocks</span>
        </div>
      </div>
      <ul className="space-y-1.5 text-sm">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: PRIORITY[d.name].color }} />
            <span>{d.name}</span>
            <span className="text-xs text-slate-500">{PRIORITY[d.name].range}</span>
            <span className="ml-auto tabular-nums">{d.value.toLocaleString('en-US')}</span>
            <span className="w-14 text-right text-slate-400 tabular-nums">{share(d.value)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
