import { motion } from 'framer-motion'
import { ArrowRight, Info } from 'lucide-react'

const METRICS = [
  ['IoU', '93.50%'],
  ['F1-Score', '96.64%'],
  ['Precision', '98.19%'],
  ['Recall', '95.14%'],
]

const PIPELINE = [
  'RGB satellite image',
  'Centre crop, resize to 512×512',
  'ImageNet normalisation',
  'U-Net + ResNet34',
  'Sigmoid > 0.5 mask',
  'Green % and priority',
]

const TIMELINE = [
  { version: 'v1', title: 'Baseline', text: 'First vegetation segmentation model.' },
  {
    version: 'v2',
    title: 'Shadow-Aware Dark-Canopy Fix',
    text: 'Used for the pre-computed Kozhikode analytics.',
  },
  {
    version: 'v3',
    title: 'Haze & Color-Invariant Augmentation',
    text: 'Used for the Live Cross-City Scanner.',
  },
]

export default function Insights() {
  return (
    <div className="space-y-4">
      <section className="glass p-5">
        <p className="text-xs tracking-widest text-emerald-300 uppercase">Architecture</p>
        <h2 className="mt-1 text-2xl font-bold">U-Net with ResNet34 Encoder</h2>
        <p className="mt-1 text-sm text-slate-400">Binary vegetation segmentation on 512×512 tiles.</p>
        <ol className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          {PIPELINE.map((step, i) => (
            <li key={step} className="flex items-center gap-2">
              <span className="rounded-lg border border-slate-400/20 bg-slate-800/50 px-3 py-1.5">{step}</span>
              {i < PIPELINE.length - 1 && <ArrowRight size={14} className="text-emerald-400" aria-hidden />}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="mb-2 font-semibold">v3 test metrics</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {METRICS.map(([name, value], i) => (
            <motion.div
              key={name}
              className="glass p-4"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <p className="text-xs tracking-wide text-slate-400 uppercase">{name}</p>
              <p className="mt-1 text-3xl font-bold text-emerald-300">{value}</p>
            </motion.div>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Test-set scores. Accuracy on other cities or imagery sources may differ.
        </p>
      </section>

      <section className="glass p-5">
        <h2 className="font-semibold">Iteration timeline</h2>
        <ol className="mt-4 space-y-5 border-l border-emerald-400/30 pl-5">
          {TIMELINE.map((item) => (
            <li key={item.version} className="relative">
              <span className="absolute top-1.5 -left-[26px] h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_12px_#10b981]" />
              <p className="font-semibold">
                <span className="mr-2 font-mono text-emerald-300">{item.version}</span>
                {item.title}
              </p>
              <p className="text-sm text-slate-400">{item.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <p className="flex items-start gap-2 rounded-xl border border-medium/30 bg-medium/10 px-4 py-3 text-sm">
        <Info size={16} className="mt-0.5 shrink-0 text-medium" aria-hidden />
        City Analytics shows pre-computed v2 results, while the Live Scanner runs v3. The same location can
        therefore score differently in the two views.
      </p>
    </div>
  )
}
