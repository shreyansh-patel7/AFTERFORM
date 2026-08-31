import { useEffect, useMemo, useRef, useState } from 'react'
import Shot from '../art/Shot'
import { Model } from '../art/Model'
import { dock, makeTurn, type PieceKey, type TurnTrack } from '../lib/film'
import {
  gsap,
  isNarrow,
  prefersReduced,
  scrollToId,
  useGsap,
} from '../lib/motion'
import { OUTFIT_ORDER, need, usd, type Product } from '../lib/products'
import { useCart } from '../lib/cart'
import { useUi } from '../lib/ui'

/* ============================================================
   Film — the whole homepage story in one pinned stage.

   Nothing plays on its own. A single GSAP timeline is scrubbed
   by one ScrollTrigger, so scroll position *is* playhead
   position: down advances, up rewinds, and letting go stops the
   film dead. Timeline time is written in units of 0..100 and the
   section's height decides how much scroll one unit costs.

   Products keep their identity the whole way through: the same
   five photographed pieces that open the film are the ones that
   later land on the model, so the outfit assembles rather than
   cutting to a different garment.
   ============================================================ */

/* ---------- one product, turned by its own track ---------- */

interface TurnProps {
  product: Product
  track: TurnTrack
  /** angle quantisation — fewer redraws, still reads continuous */
  step?: number
  detail?: boolean
}

function Turn({ product, track, step = 5, detail = true }: TurnProps) {
  const snap = (v: number) => Math.round(v / step) * step
  const [angle, setAngle] = useState(() => snap(track.get()))
  const held = useRef(angle)

  useEffect(() => {
    held.current = snap(track.get())
    setAngle(held.current)
    return track.sub((v) => {
      const n = snap(v)
      if (n !== held.current) {
        held.current = n
        setAngle(n)
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track, step])

  return <Shot product={product} angle={angle} detail={detail} />
}

/* ---------- captions that name the act you are inside ---------- */

const PHASES: { at: number; out: number; ix: string; label: string }[] = [
  { at: 0, out: 10, ix: '01', label: 'THE OPENING' },
  { at: 10, out: 26, ix: '02', label: 'THE OBJECT' },
  { at: 26, out: 45, ix: '03', label: 'THE TURN' },
  { at: 45, out: 61, ix: '04', label: 'THE FOUNDATION' },
  { at: 61, out: 72, ix: '05', label: 'THE FIGURE' },
  { at: 72, out: 91, ix: '06', label: 'THE DRESSING' },
  { at: 91, out: 100, ix: '07', label: 'WORN IN FULL' },
]

const EDITORIAL = [
  { k: 'ed1', text: 'STATIC', cls: 'film__ed--a' },
  { k: 'ed2', text: 'MATERIAL STUDY', cls: 'film__ed--b' },
  { k: 'ed3', text: 'FOUNDATION', cls: 'film__ed--c' },
  { k: 'ed4', text: 'CARVED', cls: 'film__ed--d' },
  { k: 'ed5', text: 'WORN IN FULL', cls: 'film__ed--e' },
  { k: 'ed6', text: 'THE REMAINS', cls: 'film__ed--f' },
]

const size = (p: Product) =>
  p.sizes.includes('L') ? 'L' : p.sizes.includes('UK 9') ? 'UK 9' : p.sizes[0]

export function Film() {
  const root = useRef<HTMLElement | null>(null)
  const ui = useUi()
  const cart = useCart()

  /* five tracks, one per piece — each survives the whole film */
  const turns = useMemo(
    () => ({
      tee: makeTurn(0),
      bottom: makeTurn(0),
      shoe: makeTurn(-24),
      glasses: makeTurn(0),
      cap: makeTurn(0),
    }),
    [],
  )

  const pieces = useMemo(
    () => ({
      tee: need('graphic-tee'),
      bottom: need('bottom-wear'),
      shoe: need('flame-sneaker'),
      glasses: need('black-sunglasses'),
      cap: need('lightning-cap'),
    }),
    [],
  )

  useGsap(() => {
    const el = root.current
    if (!el) return

    const KEYS = [
      'grid',
      'glow',
      'w1',
      'w2',
      'w3',
      'meta',
      'cue',
      'tee',
      'bottom',
      'shoe',
      'glasses',
      'cap',
      'model',
      'sheet',
      'head',
      'bottomWrap',
      ...EDITORIAL.map((e) => e.k),
    ]
    const N: Record<string, HTMLElement> = {}
    for (const k of KEYS) {
      const found = el.querySelector<HTMLElement>(`[data-f="${k}"]`)
      if (!found) return
      N[k] = found
    }
    const rows = Array.from(el.querySelectorAll<HTMLElement>('[data-f="row"]'))
    const phases = Array.from(el.querySelectorAll<HTMLElement>('[data-f="ph"]'))
    const eds = EDITORIAL.map((e) => N[e.k])
    const worn = {
      tee: el.querySelector<SVGGElement>('.mdl-tee'),
      bottom: el.querySelector<SVGGElement>('.mdl-bottom'),
      shoes: el.querySelector<SVGGElement>('.mdl-shoes'),
      glasses: el.querySelector<SVGGElement>('.mdl-glasses'),
      cap: el.querySelector<SVGGElement>('.mdl-cap'),
    }
    const body = el.querySelector<SVGGElement>('.mdl-body')
    if (!worn.tee || !worn.bottom || !worn.shoes || !worn.glasses || !worn.cap || !body) return

    const objs = [N.tee, N.bottom, N.shoe, N.glasses, N.cap]
    const flat = [worn.tee, worn.bottom, worn.shoes, worn.glasses, worn.cap]

    /* ---------- reduced motion: the last frame, no film ---------- */
    if (prefersReduced()) {
      gsap.set(objs, { opacity: 0 })
      gsap.set([...flat, body, N.model, N.head, N.glow], { opacity: 1 })
      /* the sheet is the only interactive part of the stage, so it has to
         be reachable — and visible — without a timeline to open it */
      gsap.set(N.sheet, { opacity: 1, visibility: 'visible', pointerEvents: 'auto' })
      /* the same composition the film ends on: figure left, sheet right —
         on narrow screens the sheet docks to the bottom instead */
      gsap.set(N.model, isNarrow() ? { yPercent: -12, scale: 0.9 } : { xPercent: -26, scale: 0.94 })
      gsap.set(rows, { opacity: 1, y: 0 })
      /* the closing frame carries no opening title and no editorial words:
         every one of them is faded out by the film before the sheet lands,
         and at 13.5rem they would sit straight over the figure */
      gsap.set([N.w1, N.w2, N.w3, N.meta, N.cue, ...eds], { opacity: 0 })
      gsap.set(phases.slice(0, -1), { opacity: 0 })
      gsap.set(phases.slice(-1), { opacity: 1 })
      return
    }

    const ctx = gsap.context(() => {
      const vw = () => window.innerWidth
      const vh = () => window.innerHeight
      /* narrow screens keep the story but travel shorter distances */
      const K = isNarrow() ? 0.62 : 1
      /* where a piece has to land to sit on the figure. the figure is
         already lifted 2% of its own height by the time any garment
         arrives, so the dock has to be told about it */
      const at = (k: PieceKey, axis: 'x' | 'y' | 'scale') => () =>
        dock(k, N[k], N.model, -2)[axis]

      /* ---------- beat 0 state ---------- */
      gsap.set(objs, { opacity: 0 })
      gsap.set(flat, { opacity: 0 })
      gsap.set(N.model, { opacity: 0 })
      gsap.set(body, { opacity: 0.08 })
      gsap.set([N.sheet, N.head, ...eds], { opacity: 0 })
      gsap.set(rows, { opacity: 0, y: 34 })
      gsap.set(phases, { opacity: 0 })
      gsap.set(N.glow, { opacity: 0.35 })

      const tl = gsap.timeline({
        defaults: { ease: 'none', immediateRender: false },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      })

      /** turn a piece from one absolute angle to another, scroll-owned */
      const spin = (k: PieceKey, from: number, to: number, start: number, len: number) =>
        tl.fromTo(
          turns[k].state,
          { v: from },
          { v: to, duration: len, onUpdate: turns[k].emit },
          start,
        )

      /* the act captions, cross-faded on their own clock */
      phases.forEach((p, i) => {
        const b = PHASES[i]
        tl.fromTo(p, { opacity: 0 }, { opacity: 1, duration: 1.6 }, b.at)
        if (i < phases.length - 1) tl.to(p, { opacity: 0, duration: 1.4 }, b.out - 1.4)
      })

      /* ---------- 01 / the opening ---------- */
      tl.fromTo(N.w1, { yPercent: 26, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 3.2 }, 0)
      tl.fromTo(N.w2, { yPercent: 34, opacity: 0 }, { yPercent: 0, opacity: 0.9, duration: 3.6 }, 0.5)
      tl.fromTo(N.w3, { yPercent: 42, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 4 }, 1.1)
      tl.fromTo(N.meta, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 2.6 }, 1.8)
      tl.fromTo(
        N.tee,
        { opacity: 0, scale: 0.58, y: () => vh() * 0.08 },
        { opacity: 1, scale: 0.8, y: 0, duration: 5.4, ease: 'power2.out' },
        0.4,
      )
      tl.to(N.cue, { opacity: 0, duration: 2 }, 3.4)
      tl.to(N.grid, { scale: 1.09, duration: 100 }, 0)
      tl.to(N.glow, { opacity: 0.6, duration: 12 }, 2)

      /* ---------- 02 / the tee becomes the object ---------- */
      tl.to([N.w1, N.w3], { opacity: 0.12, duration: 4 }, 10)
      tl.to(N.w1, { x: () => -vw() * 0.16 * K, duration: 9 }, 10)
      tl.to(N.w3, { x: () => vw() * 0.18 * K, duration: 9 }, 10)
      tl.to(N.w2, { opacity: 0, yPercent: -28, duration: 5 }, 10)
      tl.to(N.tee, { scale: 1.02, duration: 9, ease: 'power1.inOut' }, 10)
      spin('tee', 0, 45, 10, 9)
      tl.fromTo(N.ed1, { opacity: 0, y: 46 }, { opacity: 1, y: 0, duration: 4 }, 14)
      tl.fromTo(
        N.ed2,
        { opacity: 0, x: () => vw() * 0.1 * K },
        { opacity: 0.85, x: 0, duration: 4.5 },
        19,
      )
      tl.to(N.meta, { opacity: 0.45, duration: 4 }, 20)
      tl.fromTo(N.tee, { y: 0 }, { y: () => -vh() * 0.02, duration: 5 }, 21)

      /* ---------- 03 / one full turn, type pulling the other way ---------- */
      spin('tee', 45, 405, 26, 13)
      tl.fromTo(N.tee, { rotate: 0 }, { rotate: 3, duration: 13 }, 26)
      tl.to(N.ed1, { x: () => vw() * 0.2 * K, rotate: -7 * K, duration: 13 }, 26)
      tl.to(N.ed2, { x: () => -vw() * 0.16 * K, rotate: 5 * K, duration: 13 }, 26)
      tl.to([N.w1, N.w3], { opacity: 0, duration: 5 }, 29)
      tl.fromTo(
        N.ed6,
        { opacity: 0, y: 58, scale: 1.14 },
        { opacity: 0.9, y: 0, scale: 1, duration: 5 },
        31,
      )
      tl.to(N.ed6, { x: () => vw() * 0.11 * K, duration: 8 }, 35)

      /* the tee leaves to the LEFT on a curve, still turning */
      spin('tee', 405, 455, 39, 6)
      tl.fromTo(
        N.tee,
        { x: 0 },
        { x: () => -vw() * 0.82, duration: 6, ease: 'power1.in' },
        39,
      )
      tl.fromTo(
        N.tee,
        { y: () => -vh() * 0.02 },
        { y: () => -vh() * 0.17, duration: 3, ease: 'sine.out' },
        39,
      )
      tl.fromTo(
        N.tee,
        { y: () => -vh() * 0.17 },
        { y: () => vh() * 0.04, duration: 3, ease: 'sine.in' },
        42,
      )
      tl.fromTo(
        N.tee,
        { scale: 1.02, rotate: 3 },
        { scale: 0.5, rotate: -22, duration: 6 },
        39,
      )
      tl.to(N.tee, { opacity: 0, duration: 2.4 }, 42.6)
      tl.to([N.ed1, N.ed2, N.ed6], { opacity: 0, duration: 4 }, 40)

      /* ---------- 04 / the foundation arrives out of depth ---------- */
      /* the wrapper carries the stacking order, so the piece genuinely
         comes up from behind the typography before passing in front */
      tl.set(N.bottomWrap, { zIndex: 0 }, 44.8)
      tl.fromTo(
        N.bottom,
        { opacity: 0, scale: 0.18, y: () => vh() * 0.15 },
        { opacity: 1, scale: 0.98, y: 0, duration: 6, ease: 'power2.out' },
        45,
      )
      tl.set(N.bottomWrap, { zIndex: 3 }, 48.4)
      tl.fromTo(N.ed3, { opacity: 0, scale: 1.35 }, { opacity: 1, scale: 1, duration: 4.5 }, 46)
      tl.to(N.glow, { opacity: 0.82, duration: 6 }, 45)

      /* one elegant rotation. every segment is butted against the next,
         never overlapped: two tweens writing the same scale (or the same
         turn track) resolve differently forwards and backwards */
      spin('bottom', 0, 360, 51, 6)
      tl.fromTo(N.bottom, { scale: 0.98 }, { scale: 1.04, duration: 6 }, 51)
      tl.to(N.ed3, { x: () => -vw() * 0.2 * K, rotate: 6 * K, duration: 9 }, 51)
      tl.fromTo(
        N.ed4,
        { opacity: 0, x: () => -vw() * 0.12 * K },
        { opacity: 0.9, x: 0, duration: 2.5 },
        52.5,
      )
      tl.to(N.ed4, { x: () => vw() * 0.07 * K, rotate: -5 * K, duration: 6 }, 55)

      /* and leaves to the RIGHT */
      spin('bottom', 360, 410, 57, 4)
      tl.fromTo(
        N.bottom,
        { x: 0 },
        { x: () => vw() * 0.84, duration: 4, ease: 'power1.in' },
        57,
      )
      tl.fromTo(N.bottom, { y: 0 }, { y: () => -vh() * 0.15, duration: 2, ease: 'sine.out' }, 57)
      tl.fromTo(
        N.bottom,
        { y: () => -vh() * 0.15 },
        { y: () => vh() * 0.05, duration: 2, ease: 'sine.in' },
        59,
      )
      tl.fromTo(
        N.bottom,
        { scale: 1.04, rotate: 0 },
        { scale: 0.52, rotate: 20, duration: 4 },
        57,
      )
      tl.to(N.bottom, { opacity: 0, duration: 2 }, 59)
      tl.to([N.ed3, N.ed4], { opacity: 0, duration: 3.5 }, 57.5)

      /* ---------- 05 / the figure comes up out of the dark ---------- */
      tl.to(N.glow, { opacity: 1, scale: 1.12, duration: 8 }, 61)
      tl.fromTo(
        N.model,
        { opacity: 0, yPercent: 22, scale: 1.08 },
        { opacity: 1, yPercent: 0, scale: 1, duration: 9, ease: 'power2.out' },
        61,
      )
      /* background, then silhouette, then the body itself */
      tl.fromTo(body, { opacity: 0.08 }, { opacity: 1, duration: 7 }, 63.4)
      tl.fromTo(N.ed5, { opacity: 0, y: 62 }, { opacity: 0.9, y: 0, duration: 5 }, 67)
      tl.to(N.ed5, { x: () => -vw() * 0.1 * K, duration: 14 }, 70)
      tl.fromTo(N.model, { yPercent: 0 }, { yPercent: -2, duration: 4 }, 70)

      /* ---------- 06 / the dressing ---------- */
      /* the tee comes back from the LEFT and lands on the chest.
         every value is written as an explicit fromTo so a scrub jump
         (or a fast reverse) always resolves to the same frame */
      tl.fromTo(N.tee, { opacity: 0 }, { opacity: 1, duration: 1.4 }, 72)
      spin('tee', 455, 720, 72, 5.5)
      tl.fromTo(
        N.tee,
        { x: () => -vw() * 0.82, scale: 0.5, rotate: -22 },
        {
          x: at('tee', 'x'),
          scale: at('tee', 'scale'),
          rotate: 0,
          duration: 5.5,
          ease: 'power2.inOut',
        },
        72,
      )
      tl.fromTo(
        N.tee,
        { y: () => vh() * 0.04 },
        { y: () => -vh() * 0.15, duration: 2.7, ease: 'sine.out' },
        72,
      )
      tl.fromTo(
        N.tee,
        { y: () => -vh() * 0.15 },
        { y: at('tee', 'y'), duration: 2.8, ease: 'sine.in' },
        74.7,
      )
      /* the handover happens ON the arrival, never before it: the flying
         tee reaches the chest at 77.5, and that is where it hands the
         garment to the worn layer */
      tl.to(N.tee, { opacity: 0, duration: 0.9 }, 77.5)
      tl.fromTo(worn.tee, { opacity: 0 }, { opacity: 1, duration: 1.4 }, 77.5)

      /* the bottom comes back from the RIGHT */
      tl.fromTo(N.bottom, { opacity: 0 }, { opacity: 1, duration: 1.4 }, 76.8)
      spin('bottom', 410, 720, 76.8, 5.5)
      tl.fromTo(
        N.bottom,
        { x: () => vw() * 0.84, scale: 0.52, rotate: 20 },
        {
          x: at('bottom', 'x'),
          scale: at('bottom', 'scale'),
          rotate: 0,
          duration: 5.5,
          ease: 'power2.inOut',
        },
        76.8,
      )
      tl.fromTo(
        N.bottom,
        { y: () => vh() * 0.05 },
        { y: () => -vh() * 0.11, duration: 2.7, ease: 'sine.out' },
        76.8,
      )
      tl.fromTo(
        N.bottom,
        { y: () => -vh() * 0.11 },
        { y: at('bottom', 'y'), duration: 2.8, ease: 'sine.in' },
        79.5,
      )
      /* the bottom lands at 82.3 */
      tl.to(N.bottom, { opacity: 0, duration: 0.9 }, 82.3)
      tl.fromTo(worn.bottom, { opacity: 0 }, { opacity: 1, duration: 1.4 }, 82.3)

      /* the sneakers rise from BELOW, small first so they read as far off.
         opacity is its own short tween rather than part of the arrival:
         a long fade-in still running when the fade-out starts resolves
         one way forwards and the other way in reverse, which pops. */
      tl.fromTo(N.shoe, { opacity: 0 }, { opacity: 1, duration: 1.3 }, 81.5)
      tl.fromTo(
        N.shoe,
        { scale: 0.2, y: () => vh() * 0.62, rotate: -16 },
        {
          scale: at('shoe', 'scale'),
          x: at('shoe', 'x'),
          y: at('shoe', 'y'),
          rotate: 0,
          duration: 3.8,
          ease: 'power2.out',
        },
        81.5,
      )
      /* the turn has to end square to the camera: dock() sizes the piece
         from its front-on width, so landing mid-turn lands it undersized */
      spin('shoe', -24, 360, 81.5, 3.8)
      tl.to(N.shoe, { opacity: 0, duration: 0.8 }, 85.3)
      tl.fromTo(worn.shoes, { opacity: 0 }, { opacity: 1, duration: 1.3 }, 85.3)

      /* the sunglasses settle onto the face */
      tl.fromTo(N.glasses, { opacity: 0 }, { opacity: 1, duration: 1.1 }, 84.5)
      tl.fromTo(
        N.glasses,
        { scale: 0.4, y: () => -vh() * 0.3, rotate: 12 },
        {
          scale: at('glasses', 'scale'),
          x: at('glasses', 'x'),
          y: at('glasses', 'y'),
          rotate: 0,
          duration: 2.7,
          ease: 'power2.out',
        },
        84.5,
      )
      spin('glasses', 0, 360, 84.5, 2.7)
      tl.to(N.glasses, { opacity: 0, duration: 0.8 }, 87.2)
      tl.fromTo(worn.glasses, { opacity: 0 }, { opacity: 1, duration: 1.2 }, 87.2)

      /* the cap descends LAST */
      tl.fromTo(N.cap, { opacity: 0 }, { opacity: 1, duration: 1.4 }, 86.4)
      tl.fromTo(
        N.cap,
        { scale: 0.38, y: () => -vh() * 0.72, rotate: -18 },
        {
          scale: at('cap', 'scale'),
          x: at('cap', 'x'),
          y: at('cap', 'y'),
          rotate: 0,
          duration: 4,
          ease: 'power2.out',
        },
        86.4,
      )
      spin('cap', 0, 360, 86.4, 4)
      /* it settles on the crown at 90.4, and only then hands over */
      tl.to(N.cap, { opacity: 0, duration: 0.9 }, 90.4)
      tl.fromTo(worn.cap, { opacity: 0 }, { opacity: 1, duration: 1.3 }, 90.4)

      /* ---------- 07 / worn in full, held, then named ---------- */
      /* the outfit completes at 91.7 and nothing else moves until 96.3:
         a slow 5% push in, the metadata clearing out of the column the
         sheet is about to occupy, and nothing else */
      tl.fromTo(N.model, { scale: 1 }, { scale: 1.05, duration: 5.3 }, 91)
      tl.to(N.glow, { opacity: 1.18, duration: 6 }, 91)
      tl.to(N.meta, { opacity: 0, duration: 2 }, 92.6)
      tl.fromTo(
        N.ed6,
        { opacity: 0, y: 52, x: 0, rotate: 0, scale: 1 },
        { opacity: 0.8, y: 0, duration: 4 },
        91.4,
      )

      /* the figure clears the right-hand column so the sheet can be read;
         on narrow screens it lifts instead, because the sheet docks low */
      const endPose: Record<string, number> = isNarrow()
        ? { yPercent: -16, scale: 0.86 }
        : { xPercent: -26, scale: 0.94 }
      tl.fromTo(
        N.model,
        { xPercent: 0, yPercent: -2, scale: 1.05 },
        { ...endPose, duration: 3.7, ease: 'power2.inOut' },
        96.3,
      )
      tl.to([N.ed5, N.ed6], { opacity: 0, duration: 2.2 }, 96.2)
      /* hidden rather than merely transparent, so the six buttons inside
         it stay out of the tab order for the whole film */
      tl.set(N.sheet, { visibility: 'visible', pointerEvents: 'auto' }, 96.2)
      tl.to(N.sheet, { opacity: 1, duration: 1.6 }, 96.2)
      tl.fromTo(N.head, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 2.4 }, 96.6)
      tl.fromTo(rows, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 2, stagger: 0.32 }, 96.7)
      /* pin the timeline length to exactly 100 units */
      tl.set(N.glow, { opacity: 1.18 }, 100)
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section className="film" id="top" ref={root}>
      <div className="film__stage">
        <div className="film__grid" data-f="grid" aria-hidden="true" />
        <div className="film__glow" data-f="glow" aria-hidden="true" />

        <div className="film__model">
          <div className="film__modelIn" data-f="model">
            <Model />
          </div>
        </div>

        <h1 className="film__title">
          <span className="film__w film__w--a" data-f="w1">
            WEAR
          </span>
          <span className="film__w film__w--b" data-f="w2">
            WHAT
          </span>
          <span className="film__w film__w--c" data-f="w3">
            REMAINS.
          </span>
        </h1>

        {EDITORIAL.map((e) => (
          <p key={e.k} className={`film__ed ${e.cls}`} data-f={e.k} aria-hidden="true">
            {e.text}
          </p>
        ))}

        <div className="film__obj film__obj--tee" aria-hidden="true">
          <div className="film__objIn" data-f="tee">
            <Turn product={pieces.tee} track={turns.tee} />
          </div>
        </div>
        <div className="film__obj film__obj--bottom" data-f="bottomWrap" aria-hidden="true">
          <div className="film__objIn" data-f="bottom">
            <Turn product={pieces.bottom} track={turns.bottom} />
          </div>
        </div>
        <div className="film__obj film__obj--shoe" aria-hidden="true">
          <div className="film__objIn" data-f="shoe">
            <Turn product={pieces.shoe} track={turns.shoe} step={6} />
          </div>
        </div>
        <div className="film__obj film__obj--glasses" aria-hidden="true">
          <div className="film__objIn" data-f="glasses">
            <Turn product={pieces.glasses} track={turns.glasses} step={10} />
          </div>
        </div>
        <div className="film__obj film__obj--cap" aria-hidden="true">
          <div className="film__objIn" data-f="cap">
            <Turn product={pieces.cap} track={turns.cap} step={8} />
          </div>
        </div>

        <ul className="film__phase" aria-hidden="true">
          {PHASES.map((p) => (
            <li key={p.ix} className="film__ph" data-f="ph">
              <b>{p.ix}</b>
              {p.label}
            </li>
          ))}
        </ul>

        <div className="film__meta" data-f="meta" aria-hidden="true">
          <span>AFTERFORM 01</span>
          <span>ARCHIVE / THE REMAINS</span>
          <span>240 GSM</span>
          <span>OBJECT / 001</span>
        </div>

        <p className="film__cue" data-f="cue" aria-hidden="true">
          SCROLL
        </p>

        <div className="film__sheet" data-f="sheet">
          <p className="film__head" data-f="head">
            DROP 01 <i>/</i> FIVE OBJECTS
          </p>
          <ul className="film__rows">
            {OUTFIT_ORDER.map((id, i) => {
              const p = need(id)
              return (
                <li className="film__row" data-f="row" key={id}>
                  <button
                    type="button"
                    className="film__rowOpen"
                    onClick={() => ui.openDetail(p.id)}
                  >
                    <span className="film__rowIx">{String(i + 1).padStart(2, '0')}</span>
                    <span className="film__rowName">{p.name}</span>
                    <span className="film__rowPrice">{usd(p.price)}</span>
                  </button>
                  <button
                    type="button"
                    className="film__rowAdd"
                    onClick={() => {
                      cart.add(p.id, size(p))
                      cart.setOpen(true)
                    }}
                    aria-label={`Add ${p.name} to bag`}
                  >
                    ADD
                  </button>
                </li>
              )
            })}
          </ul>
          <button type="button" className="film__all" onClick={() => scrollToId('shop')}>
            ENTER THE SHOP
          </button>
        </div>
      </div>
    </section>
  )
}

