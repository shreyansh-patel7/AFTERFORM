import { useCallback, useEffect, useRef, useState } from 'react'
import { ScrollTrigger, isNarrow, prefersReduced } from './motion'

/**
 * Scroll owns the garment's rotation. The angle is quantised so a scene
 * re-renders a couple of dozen times instead of on every frame — the
 * in-between smoothness comes from the CSS transform GSAP is scrubbing.
 */
export function useScrollAngle(step = 9) {
  const [angle, setAngle] = useState(0)
  const q = useRef(0)
  const set = useCallback(
    (deg: number) => {
      const next = Math.round(deg / step) * step
      if (next === q.current) return
      q.current = next
      setAngle(next)
    },
    [step],
  )
  return [angle, set] as const
}

/** Reveal on enter, once, for editorial blocks that are not scrubbed. */
export function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReduced()) {
      setShown(true)
      return
    }
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: () => setShown(true),
    })
    return () => st.kill()
  }, [])
  return { ref, shown }
}

export function useMedia() {
  const [state, setState] = useState(() => ({
    narrow: isNarrow(),
    reduced: prefersReduced(),
  }))
  useEffect(() => {
    const on = () => setState({ narrow: isNarrow(), reduced: prefersReduced() })
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return state
}

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/**
 * Counts every surface that has ever claimed the keyboard. A closing trap
 * reads this, then checks it again a tick later: if another surface claimed
 * focus in the same commit — the bag handing over to the object view, the
 * object view handing back to the bag — the closing one skips its restore,
 * so a screen reader is not walked through the nav button in between.
 */
let claims = 0

/**
 * Keeps the keyboard inside a surface that claims `aria-modal`. Without
 * this, Tab walks straight out of the drawer and into the page behind it,
 * which is worse than having no dialog at all.
 *
 * Attach the returned ref to the dialog element. While `open`:
 *  - focus moves to `[data-autofocus]`, else the first focusable inside,
 *  - Tab and Shift+Tab wrap at the ends,
 *  - and on close, focus returns to whatever opened it.
 *
 * `focusKey` re-seats focus without the surface closing: the object view
 * stays open when a RELATED piece is chosen, so passing the shown id sends
 * the caret back to the top of the new object instead of leaving it on a
 * button that has just been unmounted.
 *
 * Escape is not handled here — the Ui context owns the whole close chain
 * so the layers unwind in the right order.
 */
export function useFocusTrap<T extends HTMLElement>(open: boolean, focusKey?: string | number) {
  const ref = useRef<T | null>(null)

  useEffect(() => {
    const box = ref.current
    if (!open || !box) return

    claims += 1
    const before = document.activeElement as HTMLElement | null
    const list = () => Array.from(box.querySelectorAll<HTMLElement>(FOCUSABLE))

    /* let the surface finish its entrance transform before taking focus,
       or the browser scrolls the panel to a half-animated position.
       [data-autofocus] wins over DOM order, so the search field takes the
       caret instead of the CLOSE button above it. */
    const id = window.setTimeout(() => {
      const want = box.querySelector<HTMLElement>('[data-autofocus]')
      const first = want ?? list()[0]
      if (first) first.focus()
      else {
        box.tabIndex = -1
        box.focus()
      }
    }, 40)

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const items = list()
      if (!items.length) {
        e.preventDefault()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const here = document.activeElement
      if (e.shiftKey && (here === first || !box.contains(here))) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (here === last || !box.contains(here))) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey, true)
    return () => {
      window.clearTimeout(id)
      document.removeEventListener('keydown', onKey, true)
      /* only take focus back if this surface still holds it, and only if
         nothing else has claimed it in the meantime */
      if (!before || !box.contains(document.activeElement)) return
      const seen = claims
      window.setTimeout(() => {
        if (claims !== seen) return
        if (before.isConnected) before.focus()
      }, 0)
    }
  }, [open, focusKey])

  return ref
}
