import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger, prefersReduced } from '../lib/motion'

/**
 * One continuous ground for the whole page: the vertical rules and the
 * warm bloom drift at their own speeds so scenes never feel stacked.
 */
export function Backdrop() {
  const rules = useRef<HTMLDivElement | null>(null)
  const glow = useRef<HTMLDivElement | null>(null)
  const rail = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (prefersReduced()) return
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const p = self.progress
        gsap.set(rules.current, { y: -p * 260, x: p * 40 })
        gsap.set(glow.current, { y: p * 520, x: Math.sin(p * Math.PI * 2) * 160, scale: 1 + p * 0.5 })
        gsap.set(rail.current, { scaleX: p })
      },
    })
    return () => st.kill()
  }, [])

  return (
    <>
      <div className="backdrop" aria-hidden="true">
        <div className="backdrop__rules" ref={rules} />
        <div className="backdrop__glow" ref={glow} />
        <div className="backdrop__horizon" />
      </div>
      <div className="rail" ref={rail} aria-hidden="true" />
    </>
  )
}
