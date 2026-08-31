/* ============================================================
   film — the tiny store that lets the scroll turn one product
   at a time without re-rendering the whole sequence.

   GSAP tweens `state.v` (a plain number, no React involved) and
   calls `emit` on update. Only the <Turn> that subscribed to
   that track re-renders, and only when its quantised angle
   actually changes. Scrolling back up runs the same tween in
   reverse, so the rotation reverses with it.
   ============================================================ */

import { KIT_BY_ID } from './media'

export type TurnSub = (v: number) => void

export interface TurnTrack {
  /** the object GSAP tweens — never read this in render */
  state: { v: number }
  emit: () => void
  sub: (f: TurnSub) => () => void
  get: () => number
}

export function makeTurn(initial = 0): TurnTrack {
  const state = { v: initial }
  const subs = new Set<TurnSub>()
  return {
    state,
    emit: () => {
      for (const f of subs) f(state.v)
    },
    sub: (f: TurnSub) => {
      subs.add(f)
      return () => {
        subs.delete(f)
      }
    },
    get: () => state.v,
  }
}

/** viewBox geometry of each flying object, in its own units.
    Every crop in `media.ts` is centred on its product, so the product
    centre is always the viewBox centre and dock() needs no offsets. */
export interface ArtBox {
  vbw: number
  vbh: number
  /** size of the photographed piece, front on */
  w: number
  h: number
}

/** where the same piece sits on the model, as fractions of the model crop */
export interface DockBox {
  /** centre of the worn piece, 0..1 across / down the crop */
  fx: number
  fy: number
  /** size of the worn piece, as a fraction of the crop */
  fw: number
  fh: number
}

export type PieceKey = 'tee' | 'bottom' | 'shoe' | 'glasses' | 'cap'

const SHOT_OF: Record<PieceKey, string> = {
  tee: 'graphic-tee',
  bottom: 'bottom-wear',
  shoe: 'flame-sneaker',
  glasses: 'black-sunglasses',
  cap: 'lightning-cap',
}

function box(key: PieceKey): ArtBox {
  const k = KIT_BY_ID[SHOT_OF[key]]
  return { vbw: k.vbw, vbh: k.vbh, w: k.w, h: k.h }
}

export const ART: Record<PieceKey, ArtBox> = {
  tee: box('tee'),
  bottom: box('bottom'),
  shoe: box('shoe'),
  glasses: box('glasses'),
  cap: box('cap'),
}

/* Measured off the campaign frame, then divided by the crop in
   MODEL.crop (963 x 1321). The shoe entry covers the PAIR, since the
   photographed turn orbits the pair rather than a single shoe. */
export const ON: Record<PieceKey, DockBox> = {
  tee: { fx: 0.612, fy: 0.298, fw: 0.498, fh: 0.307 },
  bottom: { fx: 0.436, fy: 0.634, fw: 0.54, fh: 0.424 },
  shoe: { fx: 0.537, fy: 0.795, fw: 0.4, fh: 0.269 },
  glasses: { fx: 0.563, fy: 0.135, fw: 0.109, fh: 0.03 },
  cap: { fx: 0.5685, fy: 0.078, fw: 0.151, fh: 0.091 },
}

/**
 * Where a flying object has to land so it sits on the figure.
 * Both wrappers are flex-centred in the same stage and both SVGs are
 * `width:100%; height:auto`, so the viewBox fills its box exactly and
 * the maths is pure layout — nothing is read back from a transformed
 * box, and it survives a resize.
 *
 * The piece is fitted INSIDE its worn region on both axes. A flat
 * garment photograph and the same garment worn on a body have very
 * different aspect ratios (the flat pant is 2.8:1, the worn legs are
 * about 1:1), so matching width alone would land a pant twice the
 * height of the figure.
 *
 * `mdlYPct` is the figure's own yPercent at the moment of the landing:
 * the film lifts the model 2% of its height before the dressing starts,
 * and a dock that ignored that would hand every garment over low.
 */
export function dock(
  key: PieceKey,
  objIn: HTMLElement,
  modelIn: HTMLElement,
  mdlYPct = 0,
) {
  const a = ART[key]
  const o = ON[key]
  const mw = modelIn.offsetWidth
  const mh = modelIn.offsetHeight
  const st = objIn.offsetWidth / a.vbw
  const aw = a.w * st
  const ah = a.h * st
  const scale = aw > 0 && ah > 0 ? Math.min((o.fw * mw) / aw, (o.fh * mh) / ah) : 1
  return {
    scale,
    x: (o.fx - 0.5) * mw,
    y: (o.fy - 0.5) * mh + (mdlYPct / 100) * mh,
  }
}
