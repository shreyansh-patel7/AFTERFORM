/* ============================================================
   svgkit — tiny projection helpers shared by the local artwork.
   A garment is described as a stack of horizontal spans in its
   own lateral space (u) and extruded to a given half-depth (t).
   Rotating about the vertical axis is then plain orthographic
   projection, which is enough to read as a real turn.
   ============================================================ */

export type Pt = [number, number]
/** [y, uLeft, uRight] — a horizontal slice of a panel. */
export type Prof = [number, number, number][]

const D2R = Math.PI / 180

export const cosA = (a: number) => Math.cos(a * D2R)
export const sinA = (a: number) => Math.sin(a * D2R)
export const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n)

/** Straight polygon path. */
export function poly(pts: Pt[]): string {
  return 'M ' + pts.map((p) => `${r(p[0])},${r(p[1])}`).join(' L ') + ' Z'
}

/** Closed path with every corner softened — reads as cloth. */
export function cloth(pts: Pt[]): string {
  const n = pts.length
  if (n < 3) return poly(pts)
  const mid = (i: number, j: number): Pt => [
    (pts[i][0] + pts[j][0]) / 2,
    (pts[i][1] + pts[j][1]) / 2,
  ]
  const start = mid(n - 1, 0)
  let d = `M ${r(start[0])},${r(start[1])}`
  for (let i = 0; i < n; i++) {
    const m = mid(i, (i + 1) % n)
    d += ` Q ${r(pts[i][0])},${r(pts[i][1])} ${r(m[0])},${r(m[1])}`
  }
  return d + ' Z'
}

const r = (n: number) => Math.round(n * 10) / 10

export interface Projected {
  /** full outer silhouette (front + turned side face) */
  sil: string
  /** the visible front panel only */
  face: string
  /** x of the front panel centre after the turn */
  faceCx: number
  /** x of the back panel centre after the turn */
  backCx: number
}

/**
 * Project a panel at rotation `a` (0 = facing viewer, 90 = edge on,
 * 180 = reversed). `t` is the half thickness of the panel and `zc`
 * shifts the whole slab along depth — negative comes toward the
 * viewer (a cap brim), positive goes away (a glasses temple).
 */
export function project(
  prof: Prof,
  t: number,
  a: number,
  cx: number,
  soft = true,
  zc = 0,
): Projected {
  const c = cosA(a)
  const s = sinA(a)
  const near = (zc - t) * s
  const far = (zc + t) * s
  const L: Pt[] = []
  const R: Pt[] = []
  const FL: Pt[] = []
  const FR: Pt[] = []
  for (const [y, uL, uR] of prof) {
    const u = cx + uL * c
    const v = cx + uR * c
    L.push([Math.min(u + near, u + far), y])
    R.push([Math.max(v + near, v + far), y])
    FL.push([u + near, y])
    FR.push([v + near, y])
  }
  const build = soft ? cloth : poly
  return {
    sil: build(L.concat(R.slice().reverse())),
    face: build(FL.concat(FR.slice().reverse())),
    faceCx: cx + near,
    backCx: cx + far,
  }
}

/* ---------------- colour ---------------- */

function hex2rgb(h: string): [number, number, number] {
  const v = h.replace('#', '')
  const f = v.length === 3 ? v.split('').map((x) => x + x).join('') : v
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)]
}

/** amt < 0 darkens toward black, amt > 0 lifts toward white. */
export function shade(hexColor: string, amt: number): string {
  const [red, g, b] = hex2rgb(hexColor)
  const t = amt < 0 ? 0 : 255
  const k = Math.abs(amt)
  const mixc = (x: number) => Math.round(x + (t - x) * k)
  return `rgb(${mixc(red)},${mixc(g)},${mixc(b)})`
}
