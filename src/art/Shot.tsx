import { useId, type CSSProperties } from 'react'
import type { Product } from '../lib/products'
import { kitFor, level, MODEL, TONE, type Crop, type Frame, type Kit, type ToneKey } from '../lib/media'

/* ============================================================
   Shot — the real product photography, cropped out of its
   contact sheet and turned by scroll.

   It renders as an <svg> on purpose. Every surface in this
   project already sizes an `svg` child (`width:100%; height:auto`
   in the film, `height:100%` in the grid) and several of them let
   it overflow, so an <svg><image> with a viewBox is a drop-in for
   the old procedural art: no container changes, no distortion,
   and clipping and keying stay available.

   The turn is a crossfade between two adjacent photographed
   angles with a shared horizontal squeeze through the handover.
   It is scroll-driven image interpolation, not a 3D model, and
   it reverses exactly because it is a pure function of `angle`.
   ============================================================ */

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v)

/** the two photographed angles either side of `angle`, and the mix */
function seek(kit: Kit, angle: number) {
  const n = kit.frames.length
  const a = ((angle % 360) + 360) % 360
  let i = 0
  for (let j = n - 1; j >= 0; j--) {
    if (a >= kit.frames[j].a) {
      i = j
      break
    }
  }
  const hi = i + 1 < n ? kit.frames[i + 1].a : 360
  const span = hi - kit.frames[i].a
  const t = span > 0 ? (a - kit.frames[i].a) / span : 0
  return { from: kit.frames[i], to: kit.frames[(i + 1) % n], t }
}

export interface ShotProps {
  product: Product
  /** 0 = square to camera, 90 = edge on, 180 = reversed. Owned by scroll. */
  angle?: number
  /** kept for signature compatibility with the art it replaces */
  detail?: boolean
  className?: string
  style?: CSSProperties
  /** which surface the plate is sitting on, so the backdrop can match it */
  tone?: ToneKey
}

/* ---------- sitting a plate on the page ----------
   The dark sheets are not cut out — the garments are black, so no
   key could separate them. Instead the backdrop is mapped onto the
   page colour with white held in place, which stops the crop from
   reading as a pasted rectangle. The sheet's own `lift` runs first,
   as a gamma, so the garment does not travel down with its backdrop. */
function Sit({ id, kit, to }: { id: string; kit: Kit; to: number }) {
  const { lift, slope, shift } = level(kit.sheet.bg, to, kit.sheet.lift)
  const m = [
    `${slope} 0 0 0 ${shift}`,
    `0 ${slope} 0 0 ${shift}`,
    `0 0 ${slope} 0 ${shift}`,
    '0 0 0 1 0',
  ].join(' ')
  return (
    <filter
      id={id}
      filterUnits="userSpaceOnUse"
      x={-8}
      y={-8}
      width={kit.vbw + 16}
      height={kit.vbh + 16}
      colorInterpolationFilters="sRGB"
    >
      <Lift g={lift} />
      <feColorMatrix type="matrix" values={m} />
    </filter>
  )
}

/* a gamma on r/g/b only: 0 stays 0, 1 stays 1, the middle opens up */
export function Lift({ g }: { g: number }) {
  if (g === 1) return null
  return (
    <feComponentTransfer>
      <feFuncR type="gamma" exponent={g} />
      <feFuncG type="gamma" exponent={g} />
      <feFuncB type="gamma" exponent={g} />
    </feComponentTransfer>
  )
}

/* ---------- lifting a piece off a white sheet ----------
   The sunglasses and the cap were shot on near-white. Alpha is taken
   from luminance, then the mask is CLOSED — dilate, erode — so the
   white embroidered bolt and the steel temples are held instead of
   being punched out with the backdrop. */
function Key({ id, kit }: { id: string; kit: Kit }) {
  return (
    <filter
      id={id}
      filterUnits="userSpaceOnUse"
      x={-28}
      y={-28}
      width={kit.vbw + 56}
      height={kit.vbh + 56}
      colorInterpolationFilters="sRGB"
    >
      <feColorMatrix
        type="matrix"
        values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -0.383 -1.287 -0.13 0 1.62"
        result="k"
      />
      {/* un-premultiplied transparent margin reads as black: re-intersect source alpha */}
      <feComposite in="k" in2="SourceGraphic" operator="in" result="ka" />
      {/* hard cut, so soft studio shadow never survives to be dilated */}
      <feComponentTransfer in="ka" result="hard">
        <feFuncA type="discrete" tableValues="0 0 0 1 1 1 1 1 1 1" />
      </feComponentTransfer>
      <feGaussianBlur in="hard" stdDeviation="16" result="w1" />
      <feComponentTransfer in="w1" result="grown">
        <feFuncA type="discrete" tableValues="0 1 1 1 1 1 1 1 1 1" />
      </feComponentTransfer>
      <feGaussianBlur in="grown" stdDeviation="16" result="w2" />
      <feComponentTransfer in="w2" result="tight">
        <feFuncA type="discrete" tableValues="0 0 0 0 0 0 0 0 0 1" />
      </feComponentTransfer>
      <feGaussianBlur in="tight" stdDeviation="2.5" result="soft" />
      <feComposite in="SourceGraphic" in2="soft" operator="in" result="cut" />
      {/* the piece itself is black acetate or black twill and it now has
          to sit on a black surface with no backdrop left to lift it, so
          the lift runs on the cut result */}
      <Lift g={kit.sheet.lift ?? 1} />
    </filter>
  )
}

/* ---------- one photographed angle ----------
   Nesting order matters: the cell clip has to happen before the key
   (so a neighbouring panel can never be keyed in), the mirror has to
   sit between them (so the clip follows the flipped frame), and the
   crossfade opacity has to ride on the filtered element itself. */
interface LayerProps {
  kit: Kit
  f: Frame
  cid: string
  fid: string
  opacity: number
  squeeze: number
}

function Layer({ kit, f, cid, fid, opacity, squeeze }: LayerProps) {
  const cx = kit.vbw / 2
  return (
    <g
      opacity={opacity}
      filter={`url(#${fid})`}
      transform={`translate(${cx} 0) scale(${squeeze} 1) translate(${-cx} 0)`}
    >
      <g transform={f.flip ? `translate(${2 * cx} 0) scale(-1 1)` : undefined}>
        <g clipPath={`url(#${cid})`}>
          <image
            href={kit.sheet.url}
            x={f.ix}
            y={f.iy}
            width={f.iw}
            height={f.ih}
            preserveAspectRatio="none"
          />
        </g>
      </g>
    </g>
  )
}

export default function Shot({ product, angle = 0, className, style, tone = 'stage' }: ShotProps) {
  const raw = useId()
  const uid = raw.replace(/[^a-zA-Z0-9_-]/g, '')
  const kit = kitFor(product.id)

  if (!kit) return <Index product={product} className={className} style={style} />

  const { from, to, t } = seek(kit, angle)
  /* smoothstep the handover, then hold each frame either side of it so
     the piece reads as a turn rather than a permanent double exposure */
  const e = t * t * (3 - 2 * t)
  const mix = clamp((e - 0.22) / 0.56)
  /* a shared squeeze about the product centre: the turn passes through
     its narrowest point exactly where the two frames hand over */
  const squeeze = 1 - 0.075 * Math.sin(Math.PI * clamp(t))
  const fid = `${uid}-f`
  const ca = `${uid}-ca`
  const cb = `${uid}-cb`

  return (
    <svg
      className={className}
      style={style}
      viewBox={`0 0 ${kit.vbw} ${kit.vbh}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={product.name}
    >
      <defs>
        {kit.sheet.light ? <Key id={fid} kit={kit} /> : <Sit id={fid} kit={kit} to={TONE[tone]} />}
        <clipPath id={ca}>
          <rect x={from.kx} y={from.ky} width={from.kw} height={from.kh} />
        </clipPath>
        <clipPath id={cb}>
          <rect x={to.kx} y={to.ky} width={to.kw} height={to.kh} />
        </clipPath>
        {/* a cell clip can reach a little past the viewBox; keep the plate
            inside its own box, since every container lets svg overflow */}
        <clipPath id={`${uid}-vb`}>
          <rect x={0} y={0} width={kit.vbw} height={kit.vbh} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}-vb)`}>
        <Layer kit={kit} f={from} cid={ca} fid={fid} opacity={1} squeeze={squeeze} />
        {mix > 0.002 && <Layer kit={kit} f={to} cid={cb} fid={fid} opacity={mix} squeeze={squeeze} />}
      </g>
    </svg>
  )
}

/* ---------- pieces that were never shot ----------
   Nine archive products have no photography. Rather than invent a
   garment for them, they get an honest typographic field: a mark, a
   rule, and their own code. No fabricated silhouette. */
function Index({ product, className, style }: Omit<ShotProps, 'angle' | 'tone'>) {
  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 1000 1250"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={`${product.name} — no campaign image`}
    >
      <g style={{ stroke: 'var(--edge)' }} fill="none" strokeWidth={2}>
        <rect x={1} y={1} width={998} height={1248} />
        <line x1={0} y1={252} x2={1000} y2={252} />
        <line x1={0} y1={998} x2={1000} y2={998} />
        <line x1={500} y1={252} x2={500} y2={998} strokeDasharray="5 17" strokeWidth={1.5} />
      </g>
      <text
        x={500}
        y={730}
        textAnchor="middle"
        style={{ fill: 'var(--smoke)', fontFamily: 'var(--sans, sans-serif)', fontWeight: 700 }}
        fontSize={392}
        letterSpacing={-14}
      >
        AF
      </text>
      <text
        x={500}
        y={1105}
        textAnchor="middle"
        style={{ fill: 'var(--gray-dim)', fontFamily: 'var(--mono, monospace)' }}
        fontSize={46}
        letterSpacing={7}
      >
        {product.id.replace(/-/g, ' ').toUpperCase()}
      </text>
    </svg>
  )
}

/* ---------- editorial crops of the campaign frame ----------
   The lookbook does not need a turn, only a cleanly framed piece of
   the model photograph, levelled onto whichever surface it sits on.
   Width is normalised to 1000 units so the viewBox carries the crop's
   own aspect and `xMidYMid meet` can never letterbox it.

   `fit="slice"` is for the one frame whose box aspect is set by the
   grid rather than by the crop: the plate fills it edge to edge and
   loses a little off the bottom of the frame, held from the top so
   the head is never the thing that gets cut. */
export interface PlateProps {
  crop?: Crop
  tone?: ToneKey
  fit?: 'meet' | 'slice'
  className?: string
  style?: CSSProperties
  label?: string
}

export function Plate({
  crop = MODEL.crop,
  tone = 'plate',
  fit = 'meet',
  className,
  style,
  label = 'AFTERFORM campaign',
}: PlateProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const s = MODEL.sheet
  const k = 1000 / crop.w
  const vbh = crop.h * k
  const { lift, slope, shift } = level(s.bg, TONE[tone], s.lift)
  const m = `${slope} 0 0 0 ${shift} 0 ${slope} 0 0 ${shift} 0 0 ${slope} 0 ${shift} 0 0 0 1 0`
  return (
    <svg
      className={className}
      style={style}
      viewBox={`0 0 1000 ${vbh}`}
      preserveAspectRatio={fit === 'slice' ? 'xMidYMin slice' : 'xMidYMid meet'}
      role="img"
      aria-label={label}
    >
      <defs>
        <filter
          id={`${uid}-l`}
          filterUnits="userSpaceOnUse"
          x={-6}
          y={-6}
          width={1012}
          height={vbh + 12}
          colorInterpolationFilters="sRGB"
        >
          <Lift g={lift} />
          <feColorMatrix type="matrix" values={m} />
        </filter>
        <clipPath id={`${uid}-c`}>
          <rect x={0} y={0} width={1000} height={vbh} />
        </clipPath>
      </defs>
      <g filter={`url(#${uid}-l)`} clipPath={`url(#${uid}-c)`}>
        <image
          href={s.url}
          x={-crop.x * k}
          y={-crop.y * k}
          width={s.w * k}
          height={s.h * k}
          preserveAspectRatio="none"
        />
      </g>
    </svg>
  )
}

