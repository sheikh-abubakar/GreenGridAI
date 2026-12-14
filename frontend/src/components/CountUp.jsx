import { animate, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'

export default function CountUp({ value, decimals = 0, suffix = '' }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const format = (n) =>
      n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix
    const controls = animate(0, value, {
      duration: reduced ? 0 : 1.4,
      ease: 'easeOut',
      onUpdate: (n) => {
        if (ref.current) ref.current.textContent = format(n)
      },
    })
    return () => controls.stop()
  }, [value, decimals, suffix, reduced])

  return <span ref={ref}>0</span>
}
