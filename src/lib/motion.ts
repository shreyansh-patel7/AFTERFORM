import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect } from 'react'

gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }

/** GSAP setup runs before paint so nothing flashes in its untweened state. */
export const useGsap = useLayoutEffect

export const mq = (q: string) =>
  typeof window === 'undefined' ? false : window.matchMedia(q).matches

export const prefersReduced = () => mq('(prefers-reduced-motion: reduce)')
export const isNarrow = () => mq('(max-width: 860px)')

/** Scale motion down on small screens and off for reduced-motion users. */
export const motionScale = () => (prefersReduced() ? 0 : isNarrow() ? 0.55 : 1)

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  const y = el.getBoundingClientRect().top + window.scrollY - 8
  window.scrollTo({ top: y, behavior: prefersReduced() ? 'auto' : 'smooth' })
}
