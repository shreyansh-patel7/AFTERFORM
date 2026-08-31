import { useId } from 'react'

/* ============================================================
   Figure — editorial silhouette used for the model moment and
   the lookbook. Deliberately faceless: it reads as campaign
   photography treated to high contrast, and nothing has to be
   fetched for it to exist.
   ============================================================ */

export type FigureVariant = 0 | 1

export interface FigureProps {
  variant?: FigureVariant
  /** garment tone — the shell picks up the light, the base stays in shadow */
  shell?: string
  base?: string
  skin?: string
  className?: string
}

const A = {
  hair: 'M 176 60 Q 210 34 246 62 Q 254 96 246 124 L 236 100 Q 210 110 184 100 L 176 124 Q 168 92 176 60 Z',
  head: 'M 178 74 Q 210 62 242 74 Q 246 116 226 134 Q 210 142 194 134 Q 174 116 178 74 Z',
  neck: 'M 194 126 L 226 126 L 228 172 L 192 172 Z',
  shell:
    'M 126 178 Q 210 152 294 178 L 300 300 L 298 436 L 122 436 L 120 300 Z',
  collar: 'M 174 166 L 210 190 L 246 166 L 242 146 L 210 162 L 178 146 Z',
  armL: 'M 128 180 L 102 204 L 94 302 L 100 410 L 140 410 L 136 300 L 134 202 Z',
  armR: 'M 292 180 L 318 204 L 326 302 L 320 410 L 280 410 L 284 300 L 286 202 Z',
  handL: 'M 100 408 Q 122 404 140 410 L 138 442 Q 118 450 102 440 Z',
  handR: 'M 320 408 Q 298 404 280 410 L 282 442 Q 302 450 318 440 Z',
  legL: 'M 122 430 L 208 430 L 202 566 L 194 800 L 112 796 L 114 566 Z',
  legR: 'M 212 430 L 298 430 L 306 566 L 306 796 L 224 800 L 216 566 Z',
  shoeL: 'M 106 792 L 196 794 L 204 820 Q 154 832 102 822 Z',
  shoeR: 'M 314 792 L 226 794 L 218 820 Q 268 832 316 822 Z',
  zip: 'M 210 190 L 210 434',
}

const B = {
  hair: 'M 178 58 Q 214 32 248 64 Q 252 100 242 128 L 232 102 Q 208 112 184 100 L 178 126 Q 170 90 178 58 Z',
  head: 'M 180 74 Q 212 62 244 76 Q 246 118 226 136 Q 210 144 194 134 Q 176 116 180 74 Z',
  neck: 'M 196 128 L 228 128 L 230 174 L 194 174 Z',
  shell: 'M 132 180 Q 212 156 296 180 L 302 292 L 296 400 L 126 400 L 126 292 Z',
  collar: 'M 184 170 Q 212 190 240 170 L 236 154 Q 212 168 188 154 Z',
  armL: 'M 134 182 L 106 202 L 92 292 L 84 372 L 122 380 L 130 292 L 138 204 Z',
  armR: 'M 294 182 L 322 198 L 344 248 L 356 292 L 324 306 L 304 262 L 290 206 Z',
  handL: 'M 84 370 Q 106 368 122 378 L 118 408 Q 98 414 84 402 Z',
  handR: 'M 324 304 Q 340 292 356 292 L 368 316 Q 352 330 334 326 Z',
  legL: 'M 126 392 L 210 392 L 206 560 L 190 798 L 106 792 L 114 560 Z',
  legR: 'M 214 392 L 300 392 L 310 560 L 322 794 L 240 800 L 220 560 Z',
  shoeL: 'M 100 788 L 190 792 L 198 818 Q 148 830 96 818 Z',
  shoeR: 'M 330 790 L 242 794 L 234 820 Q 284 832 332 820 Z',
  zip: 'M 212 190 L 212 398',
}

export function Figure({
  variant = 0,
  shell = '#3c4046',
  base = '#22242a',
  skin = '#221f1d',
  className,
}: FigureProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const g = variant === 0 ? A : B
  const id = {
    shell: `fg-shell-${uid}`,
    base: `fg-base-${uid}`,
    rim: `fg-rim-${uid}`,
    floor: `fg-floor-${uid}`,
    shaft: `fg-shaft-${uid}`,
  }

  return (
    <svg
      className={className}
      viewBox="0 0 420 900"
      role="img"
      aria-label="AFTERFORM lookbook figure"
      preserveAspectRatio="xMidYMax meet"
    >
      <defs>
        <linearGradient id={id.shell} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0%" stopColor={shell} />
          <stop offset="58%" stopColor={base} />
          <stop offset="100%" stopColor="#0d0e10" />
        </linearGradient>
        <linearGradient id={id.base} x1="0.1" y1="0" x2="1" y2="0.8">
          <stop offset="0%" stopColor={base} />
          <stop offset="100%" stopColor="#0b0c0e" />
        </linearGradient>
        <linearGradient id={id.rim} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ece8e1" stopOpacity="0.7" />
          <stop offset="30%" stopColor="#ece8e1" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ece8e1" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id.floor}>
          <stop offset="0%" stopColor="#000" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id.shaft} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ece8e1" stopOpacity="0.09" />
          <stop offset="72%" stopColor="#ece8e1" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#ece8e1" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect x={96} y={0} width={228} height={860} fill={`url(#${id.shaft})`} />
      <ellipse cx={210} cy={828} rx={150} ry={26} fill={`url(#${id.floor})`} />

      <g fill={skin}>
        <path d={g.neck} />
        <path d={g.head} />
        <path d={g.hair} fill="#171513" />
        <path d={g.handL} />
        <path d={g.handR} />
      </g>

      <g fill={`url(#${id.base})`}>
        <path d={g.legL} />
        <path d={g.legR} />
      </g>
      <path d={g.shoeL} fill="#1a1b1e" />
      <path d={g.shoeR} fill="#15161a" />

      <g fill={`url(#${id.shell})`}>
        <path d={g.armR} />
        <path d={g.shell} />
        <path d={g.armL} />
        <path d={g.collar} fill={shell} opacity={0.9} />
      </g>

      {/* rim light + seams */}
      <g fill="none" stroke="#ece8e1">
        <path d={g.shell} stroke={`url(#${id.rim})`} strokeWidth={2.4} />
        <path d={g.armL} stroke={`url(#${id.rim})`} strokeWidth={2} />
        <path d={g.legL} stroke={`url(#${id.rim})`} strokeWidth={1.8} opacity={0.7} />
        <path d={g.zip} stroke="#ece8e1" strokeOpacity={0.14} strokeWidth={2} />
      </g>
      <path d={g.shell} fill="none" stroke="#000" strokeOpacity={0.35} strokeWidth={1} />
    </svg>
  )
}
