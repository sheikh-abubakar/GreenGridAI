// Deterministic pseudo-random positions, so stars don't jump between renders.
const rand = (n) => {
  const x = Math.sin(n * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

const STARS = Array.from({ length: 180 }, (_, i) => ({
  x: rand(i + 1) * 100,
  y: rand(i + 501) * 100,
  r: 0.4 + rand(i + 1001) * 1.1,
  delay: rand(i + 1501) * 4,
}))

export default function Starfield() {
  return (
    <svg className="pointer-events-none fixed inset-0 h-full w-full" aria-hidden>
      {STARS.map((s, i) => (
        <circle
          key={i}
          className="star"
          cx={`${s.x}%`}
          cy={`${s.y}%`}
          r={s.r}
          fill="#cbd5e1"
          style={{ animationDelay: `${s.delay}s` }}
        />
      ))}
    </svg>
  )
}
