import { useId, type CSSProperties } from 'react'
import { Lift } from './Shot'
import { level, MODEL, TONE, type Blob, type ToneKey } from '../lib/media'

/* ============================================================
   Model — the AFTERFORM campaign frame: the figure held mid-air
   wearing all five pieces of Drop 01.

   This is ONE photograph, not five. The film still needs to bring
   the outfit up piece by piece, so the frame is stacked: a dimmed
   base carries the silhouette, and each garment is a full-brightness
   copy of the same photograph revealed through a feathered mask that
   hugs that garment. Fading a layer in therefore reads as light
   finding the piece, and the masks' union covers the whole figure,
   so the last reveal completes it.

   Every worn piece keeps its stable class (`.mdl-tee` and friends)
   because the film animates their inline opacity directly, without
   a React re-render.
   ============================================================ */

export interface ModelProps {
  /** 0..1 per layer; omitted keys default to 1 (fully worn) */
  worn?: {
    tee?: number
    bottom?: number
    shoes?: number
    glasses?: number
    cap?: number
  }
  /**
   * true  — the layered frame the film dresses piece by piece
   * false — one plain campaign frame, for the lookbook
   */
  staged?: boolean
  /** the surface it sits on, so the studio backdrop can match it */
  tone?: ToneKey
  className?: string
  style?: CSSProperties
}

const ORDER: Array<[keyof typeof MODEL.regions, string]> = [
  ['bottom', 'mdl-bottom'],
  ['shoes', 'mdl-shoes'],
  ['tee', 'mdl-tee'],
  ['glasses', 'mdl-glasses'],
  ['cap', 'mdl-cap'],
]

export function Model({ worn, staged = true, tone = 'stage', className, style }: ModelProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const s = MODEL.sheet
  const c = MODEL.crop
  const o = {
    tee: worn?.tee ?? 1,
    bottom: worn?.bottom ?? 1,
    shoes: worn?.shoes ?? 1,
    glasses: worn?.glasses ?? 1,
    cap: worn?.cap ?? 1,
  }

  const to = TONE[tone]
  const { lift, slope, shift } = level(s.bg, to, s.lift)
  /* the base is the same plate pulled DOWN toward the page rather than
     toward black, so the studio backdrop still lands exactly on the page
     colour and no layer boundary can show as a rectangle */
  const d = 0.46
  const lit = `${slope} 0 0 0 ${shift} 0 ${slope} 0 0 ${shift} 0 0 ${slope} 0 ${shift} 0 0 0 1 0`
  const ds = slope * d
  const dt = shift * d + (1 - d) * to
  const dim = `${ds} 0 0 0 ${dt} 0 ${ds} 0 0 ${dt} 0 0 ${ds} 0 ${dt} 0 0 0 1 0`

  const plate = (cls: string, filter: string) => (
    <g className={cls} filter={`url(#${filter})`}>
      <image href={s.url} x={0} y={0} width={s.w} height={s.h} preserveAspectRatio="none" />
    </g>
  )

  return (
    <svg
      className={className}
      style={style}
      viewBox={`${c.x} ${c.y} ${c.w} ${c.h}`}
      role="img"
      aria-label="AFTERFORM model wearing the full Drop 01 outfit"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <filter id={`${uid}-lit`} filterUnits="userSpaceOnUse" x={0} y={0} width={s.w} height={s.h} colorInterpolationFilters="sRGB">
          <Lift g={lift} />
          <feColorMatrix type="matrix" values={lit} />
        </filter>
        <filter id={`${uid}-dim`} filterUnits="userSpaceOnUse" x={0} y={0} width={s.w} height={s.h} colorInterpolationFilters="sRGB">
          <Lift g={lift} />
          <feColorMatrix type="matrix" values={dim} />
        </filter>
        <filter id={`${uid}-soft`} filterUnits="userSpaceOnUse" x={-120} y={-120} width={s.w + 240} height={s.h + 240} colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={34} />
        </filter>
        {ORDER.map(([key]) => (
          <mask key={key} id={`${uid}-${key}`} maskUnits="userSpaceOnUse" x={0} y={0} width={s.w} height={s.h}>
            <g filter={`url(#${uid}-soft)`} fill="#fff">
              {(MODEL.regions[key] as Blob[]).map((b, i) => (
                <ellipse key={i} cx={b[0]} cy={b[1]} rx={b[2]} ry={b[3]} />
              ))}
            </g>
          </mask>
        ))}
      </defs>

      {staged ? (
        <>
          {plate('mdl-body', `${uid}-dim`)}
          {ORDER.map(([key, cls]) => (
            <g
              key={key}
              className={`mdl-layer ${cls}`}
              opacity={o[key]}
              filter={`url(#${uid}-lit)`}
              mask={`url(#${uid}-${key})`}
            >
              <image href={s.url} x={0} y={0} width={s.w} height={s.h} preserveAspectRatio="none" />
            </g>
          ))}
        </>
      ) : (
        plate('mdl-body', `${uid}-lit`)
      )}
    </svg>
  )
}

