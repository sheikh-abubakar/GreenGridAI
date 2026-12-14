import { useState } from 'react'

const jpeg = (b64) => `data:image/jpeg;base64,${b64}`
const png = (b64) => `data:image/png;base64,${b64}`
const clamp = (n) => Math.min(100, Math.max(0, n))

function WipeSlider({ original, overlay }) {
  const [position, setPosition] = useState(50)

  const track = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    setPosition(clamp(((event.clientX - bounds.left) / bounds.width) * 100))
  }
  const onKeyDown = (event) => {
    const step = { ArrowLeft: -5, ArrowRight: 5, Home: -100, End: 100 }[event.key]
    if (!step) return
    event.preventDefault()
    setPosition((p) => clamp(p + step))
  }

  return (
    <div
      className="relative aspect-square touch-none overflow-hidden rounded-xl select-none"
      role="slider"
      tabIndex={0}
      aria-label="Before and after comparison"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      onKeyDown={onKeyDown}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        track(event)
      }}
      onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && track(event)}
    >
      <img src={jpeg(original)} alt="Original crop" draggable={false} className="block h-full w-full" />
      <img
        src={jpeg(overlay)}
        alt="Vegetation overlay"
        draggable={false}
        className="absolute inset-0 h-full w-full"
        style={{ clipPath: `inset(0 0 0 ${position}%)` }}
      />
      <div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" style={{ left: `${position}%` }}>
        <span className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-sm font-bold text-slate-900 shadow-lg">
          ⇆
        </span>
      </div>
      <span className="absolute top-2 left-2 rounded bg-black/60 px-2 py-0.5 text-xs">Original</span>
      <span className="absolute top-2 right-2 rounded bg-black/60 px-2 py-0.5 text-xs">Overlay</span>
    </div>
  )
}

function OpacityViewer({ original, mask }) {
  const [opacity, setOpacity] = useState(60)
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-xl">
        <img src={jpeg(original)} alt="Original crop" className="block h-full w-full" />
        <img
          src={png(mask)}
          alt="Canopy mask"
          className="absolute inset-0 h-full w-full"
          style={{ opacity: opacity / 100 }}
        />
      </div>
      <label className="mt-3 flex items-center gap-3 text-sm">
        <span className="text-slate-400">Mask opacity</span>
        <input
          type="range"
          min={0}
          max={100}
          value={opacity}
          onChange={(event) => setOpacity(Number(event.target.value))}
          className="flex-1 accent-emerald-500"
        />
        <span className="w-10 text-right tabular-nums">{opacity}%</span>
      </label>
    </div>
  )
}

export default function ResultViewer({ result }) {
  const [mode, setMode] = useState('wipe')
  return (
    <div className="mx-auto max-w-[min(640px,max(320px,72vh))]">
      <div className="mb-3 flex gap-1 text-xs">
        {[
          ['wipe', 'Before / After Wipe'],
          ['opacity', 'Mask Opacity'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={mode === id}
            onClick={() => setMode(id)}
            className={`rounded-lg px-3 py-1.5 ${mode === id ? 'bg-emerald-500/20 text-emerald-200' : 'text-slate-400'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === 'wipe' ? (
        <WipeSlider original={result.original_image_b64} overlay={result.overlay_image_b64} />
      ) : (
        <OpacityViewer original={result.original_image_b64} mask={result.mask_image_b64} />
      )}
    </div>
  )
}
