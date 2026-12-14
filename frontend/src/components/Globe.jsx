import createGlobe from 'cobe'
import { useEffect, useRef } from 'react'

const CITIES = [
  { name: 'Kozhikode', location: [11.2588, 75.7804], color: [0.2, 1, 0.65] },
  { name: 'Lahore', location: [31.5204, 74.3587], color: [0.3, 0.85, 1] },
]
const ELEVATION = 0.02
const RAD = Math.PI / 180

// Camera angles that bring a [lat, lon] point to the centre of the globe.
const facing = ([lat, lon]) => ({ phi: 1.5 * Math.PI - lon * RAD, theta: lat * RAD })

// Same projection cobe uses, so HTML labels stay attached to their markers.
function project([lat, lon], phi, theta) {
  const radius = 0.8 + ELEVATION
  const a = lat * RAD
  const b = lon * RAD - Math.PI
  const px = -Math.cos(a) * Math.cos(b) * radius
  const py = Math.sin(a) * radius
  const pz = Math.cos(a) * Math.sin(b) * radius
  const x = Math.cos(phi) * px + Math.sin(phi) * pz
  const z = Math.cos(phi) * pz - Math.sin(phi) * px
  const y = Math.cos(theta) * py - Math.sin(theta) * z
  const depth = Math.sin(theta) * py + Math.cos(theta) * z
  return { left: (x + 1) / 2, top: (1 - y) / 2, visible: depth > 0.1 }
}

export default function Globe({ focus }) {
  const hostRef = useRef(null)
  const labelRefs = useRef([])
  const focusRef = useRef(focus)
  const drag = useRef({ active: false, x: 0, offset: 0 })

  useEffect(() => {
    focusRef.current = focus
  }, [focus])

  useEffect(() => {
    const host = hostRef.current
    // cobe re-parents its canvas into a wrapper of its own, so React must not own the canvas.
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'width:100%;height:100%'
    host.appendChild(canvas)

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let size = host.offsetWidth
    let { phi } = facing([20, 62])
    let theta = 0.25
    const globe = createGlobe(canvas, {
      devicePixelRatio: Math.min(window.devicePixelRatio, 2),
      width: size,
      height: size,
      phi,
      theta,
      dark: 1,
      diffuse: 1.3,
      mapSamples: 20000,
      mapBrightness: 6,
      baseColor: [0.16, 0.34, 0.42],
      markerColor: [0.1, 0.9, 0.55],
      glowColor: [0.07, 0.5, 0.45],
      markerElevation: ELEVATION,
      markers: CITIES.map(({ location, color }) => ({ location, color, size: 0.05 })),
    })

    const observer = new ResizeObserver(() => {
      size = host.offsetWidth
      globe.update({ width: size, height: size })
    })
    observer.observe(host)

    let frame
    const render = () => {
      const target = focusRef.current && facing(focusRef.current)
      if (target) {
        // Ease the camera (including any drag offset) the shortest way round to the target.
        phi += drag.current.offset
        drag.current.offset = 0
        phi += Math.atan2(Math.sin(target.phi - phi), Math.cos(target.phi - phi)) * 0.08
        theta += (target.theta - theta) * 0.08
      } else if (!drag.current.active && !still) {
        phi += 0.0025
      }
      const view = phi + drag.current.offset
      globe.update({ phi: view, theta })
      CITIES.forEach((city, i) => {
        const label = labelRefs.current[i]
        if (!label) return // detached just before the effect cleanup runs
        const p = project(city.location, view, theta)
        label.style.left = `${p.left * 100}%`
        label.style.top = `${p.top * 100}%`
        label.style.opacity = p.visible ? 1 : 0
      })
      frame = requestAnimationFrame(render)
    }
    render()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      globe.destroy()
      host.replaceChildren()
    }
  }, [])

  const startDrag = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current.active = true
    drag.current.x = event.clientX - drag.current.offset * 200
  }
  const moveDrag = (event) => {
    if (drag.current.active) drag.current.offset = (event.clientX - drag.current.x) / 200
  }
  const endDrag = () => {
    drag.current.active = false
  }

  return (
    <div className="relative aspect-square w-full">
      <div className="absolute inset-[10%] rounded-full bg-emerald-400/10 shadow-[0_0_120px_40px_rgb(34_211_238/0.18)]" />
      <div
        ref={hostRef}
        className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        role="img"
        aria-label="Rotating globe with markers on Kozhikode, India and Lahore, Pakistan"
      />
      {CITIES.map((city, i) => (
        <span
          key={city.name}
          ref={(node) => {
            labelRefs.current[i] = node
          }}
          className="pointer-events-none absolute z-10 ml-3 -translate-y-1/2 rounded-md border border-emerald-400/30 bg-space/80 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-emerald-200 opacity-0 transition-opacity"
        >
          {city.name}
        </span>
      ))}
    </div>
  )
}
