import { useId, type CSSProperties, type ReactNode } from 'react'
import type { Product, Silhouette } from '../lib/products'
import { clamp01, cosA, project, shade, sinA, type Prof, type Projected } from './svgkit'

/* ============================================================
   Garment — one procedural SVG per silhouette, drawn from a
   local rotation angle. No bitmaps, no WebGL: the scroll owns
   `angle`, the projection does the rest.
   ============================================================ */

interface Ctx {
  a: number
  c: number
  s: number
  base: string
  trim: string
  mark?: string
  line: string
  soft: string
}

interface Panel {
  prof: Prof
  t: number
  /** lateral centre — decides whether the panel is near or far in the turn */
  zu: number
  /** depth centre: negative reaches toward the viewer, positive away */
  zc?: number
  /** -1 sits behind the body, 1 in front, 0 resolved by depth */
  layer?: number
  soft?: boolean
  tone?: number
}

interface Spec {
  vb: [number, number]
  cx: number
  t: number
  soft: boolean
  body: Prof
  panels: Panel[]
  ground: number
  reach: number
  front: (k: Ctx) => ReactNode
  back: (k: Ctx) => ReactNode
}

const mirror = (p: Prof): Prof => p.map(([y, l, r]) => [y, -r, -l])

/* ---------- small drawing primitives used by the detail layers ---------- */

const Seam = ({ d, k, o = 0.4, w = 1 }: { d: string; k: Ctx; o?: number; w?: number }) => (
  <path d={d} fill="none" stroke={k.line} strokeWidth={w} opacity={o} strokeLinecap="round" />
)

const Stitch = ({ d, k, o = 0.5 }: { d: string; k: Ctx; o?: number }) => (
  <path
    d={d}
    fill="none"
    stroke={k.soft}
    strokeWidth={1}
    strokeDasharray="4 5"
    opacity={o}
    strokeLinecap="round"
  />
)

const Label = ({ x, y, t, k, size = 13 }: { x: number; y: number; t: string; k: Ctx; size?: number }) => (
  <text
    x={x}
    y={y}
    textAnchor="middle"
    fontFamily="Archivo, Helvetica, Arial, sans-serif"
    fontSize={size}
    fontWeight={700}
    letterSpacing={size * 0.18}
    fill={k.line}
    opacity={0.62}
  >
    {t}
  </text>
)

const Neck = ({ y, rx, ry, k }: { y: number; rx: number; ry: number; k: Ctx }) => (
  <>
    <ellipse cx={0} cy={y} rx={rx} ry={ry} fill={shade(k.base, -0.52)} />
    <ellipse
      cx={0}
      cy={y}
      rx={rx}
      ry={ry}
      fill="none"
      stroke={shade(k.base, 0.14)}
      strokeWidth={6}
      opacity={0.55}
    />
    <ellipse cx={0} cy={y} rx={rx} ry={ry} fill="none" stroke={shade(k.base, -0.34)} strokeWidth={1} opacity={0.6} />
  </>
)

/* ============================== SPECS ============================== */

const TEE_SLEEVE: Prof = [
  [116, 112, 152],
  [124, 116, 196],
  [134, 119, 226],
  [148, 122, 240],
  [172, 125, 246],
  [204, 128, 246],
  [232, 132, 243],
  [250, 137, 238],
  [260, 144, 231],
  [266, 152, 222],
]

const TEE: Spec = {
  vb: [400, 540],
  cx: 200,
  t: 44,
  soft: true,
  ground: 474,
  reach: 250,
  body: [
    [108, -140, 140],
    [114, -149, 149],
    [122, -154, 154],
    [148, -156, 156],
    [212, -155, 155],
    [284, -153, 153],
    [352, -152, 152],
    [406, -153, 153],
    [426, -154, 154],
    [434, -152, 152],
    [440, -147, 147],
  ],
  panels: [
    { prof: TEE_SLEEVE, t: 34, zu: 192 },
    { prof: mirror(TEE_SLEEVE), t: 34, zu: -192 },
  ],
  front: (k) => (
    <>
      <Neck y={126} rx={44} ry={12} k={k} />
      <Seam d="M -152 424 L 152 424" k={k} o={0.3} />
      <Stitch d="M -148 432 L 148 432" k={k} o={0.35} />
      <Seam d="M -128 130 L -104 172" k={k} o={0.22} />
      <Seam d="M 128 130 L 104 172" k={k} o={0.22} />
      <Seam d="M -104 196 Q -86 300 -100 414" k={k} o={0.14} w={2.4} />
      <Seam d="M 104 206 Q 88 312 102 414" k={k} o={0.14} w={2.4} />
      <Seam d="M -34 344 Q -8 384 -38 420" k={k} o={0.11} w={2.4} />
      {k.mark && (
        <g>
          <Label x={0} y={272} t={k.mark} k={k} size={26} />
          <Seam d="M -54 292 L 54 292" k={k} o={0.35} />
          <Label x={0} y={314} t="AFTERFORM" k={k} size={9} />
        </g>
      )}
    </>
  ),
  back: (k) => (
    <>
      <Neck y={122} rx={38} ry={9} k={k} />
      <rect x={-16} y={146} width={32} height={20} fill={shade(k.base, -0.42)} opacity={0.85} />
      <Seam d="M -152 424 L 152 424" k={k} o={0.3} />
      <Label x={0} y={392} t="DROP 01" k={k} size={9} />
    </>
  ),
}

const SHIRT_SLEEVE: Prof = [
  [114, 126, 208],
  [166, 131, 222],
  [268, 134, 220],
  [340, 136, 212],
  [366, 139, 206],
]

const SHIRT: Spec = {
  vb: [400, 560],
  cx: 200,
  t: 40,
  soft: true,
  ground: 494,
  reach: 224,
  body: [
    [108, -128, 128],
    [122, -136, 136],
    [204, -139, 139],
    [326, -135, 135],
    [434, -131, 131],
    [462, -128, 128],
  ],
  panels: [
    { prof: SHIRT_SLEEVE, t: 34, zu: 170 },
    { prof: mirror(SHIRT_SLEEVE), t: 34, zu: -170 },
  ],
  front: (k) => (
    <>
      {/* camp collar */}
      <path d="M -44 112 L -6 118 L -34 156 Z" fill={shade(k.base, 0.12)} opacity={0.95} />
      <path d="M 44 112 L 6 118 L 34 156 Z" fill={shade(k.base, 0.12)} opacity={0.95} />
      <path d="M -46 110 L 0 122 L 46 110" fill="none" stroke={k.line} strokeWidth={1.4} opacity={0.5} />
      {/* placket */}
      <rect x={-11} y={120} width={22} height={342} fill={shade(k.base, 0.07)} opacity={0.9} />
      <Seam d="M -11 120 L -11 462 M 11 120 L 11 462" k={k} o={0.35} />
      {[170, 226, 282, 338, 394].map((y) => (
        <circle key={y} cx={0} cy={y} r={3.4} fill={k.trim} opacity={0.9} />
      ))}
      <rect x={54} y={186} width={68} height={78} fill="none" stroke={k.line} strokeWidth={1.2} opacity={0.42} />
      <Stitch d="M -124 452 L -20 452 M 20 452 L 124 452" k={k} o={0.3} />
      <Seam d="M 136 340 L 206 340" k={k} o={0.3} />
      <Seam d="M -136 340 L -206 340" k={k} o={0.3} />
    </>
  ),
  back: (k) => (
    <>
      <path d="M -46 112 L 46 112 L 40 132 L -40 132 Z" fill={shade(k.base, 0.1)} opacity={0.95} />
      <Seam d="M -110 148 L 110 148" k={k} o={0.32} />
      <Seam d="M 0 148 L 0 462" k={k} o={0.2} />
      <Label x={0} y={200} t="RAW FORM" k={k} size={10} />
    </>
  ),
}

const LEG: Prof = [
  [182, 8, 116],
  [244, 6, 123],
  [366, 4, 128],
  [486, 3, 131],
  [528, 4, 128],
]

const PANT: Spec = {
  vb: [400, 600],
  cx: 200,
  t: 40,
  soft: true,
  ground: 562,
  reach: 132,
  body: [
    [92, -104, 104],
    [122, -110, 110],
    [166, -116, 116],
    [190, -118, 118],
  ],
  panels: [
    { prof: LEG, t: 38, zu: 66 },
    { prof: mirror(LEG), t: 38, zu: -66 },
  ],
  front: (k) => (
    <>
      <rect x={-104} y={92} width={208} height={30} fill={shade(k.base, 0.12)} opacity={0.95} />
      <Seam d="M -104 122 L 104 122" k={k} o={0.45} />
      {[-70, -24, 24, 70].map((x) => (
        <rect key={x} x={x - 5} y={90} width={10} height={34} fill={shade(k.base, -0.24)} opacity={0.8} />
      ))}
      <circle cx={0} cy={107} r={4} fill={k.trim} />
      <Seam d="M 0 122 L 0 176" k={k} o={0.4} />
      {/* cargo pockets */}
      {[1, -1].map((sg) => (
        <g key={sg}>
          <rect
            x={sg > 0 ? 44 : -116}
            y={262}
            width={72}
            height={92}
            fill={shade(k.base, 0.08)}
            stroke={k.line}
            strokeWidth={1.2}
            opacity={0.9}
          />
          <rect
            x={sg > 0 ? 40 : -120}
            y={256}
            width={80}
            height={20}
            fill={shade(k.base, 0.16)}
            opacity={0.95}
          />
        </g>
      ))}
      <Seam d="M 64 190 L 74 520 M -64 190 L -74 520" k={k} o={0.22} />
      <Stitch d="M 6 512 L 128 512 M -6 512 L -128 512" k={k} o={0.32} />
    </>
  ),
  back: (k) => (
    <>
      <rect x={-104} y={92} width={208} height={30} fill={shade(k.base, 0.1)} opacity={0.95} />
      <Seam d="M 0 122 L 0 178" k={k} o={0.35} />
      {[1, -1].map((sg) => (
        <rect
          key={sg}
          x={sg > 0 ? 30 : -100}
          y={168}
          width={70}
          height={54}
          fill="none"
          stroke={k.line}
          strokeWidth={1.2}
          opacity={0.45}
        />
      ))}
      <Label x={0} y={150} t="CARVED" k={k} size={9} />
    </>
  ),
}

const JACKET_SLEEVE: Prof = [
  [110, 152, 244],
  [152, 158, 256],
  [244, 162, 256],
  [332, 166, 248],
  [356, 169, 243],
]

const JACKET: Spec = {
  vb: [400, 560],
  cx: 200,
  t: 54,
  soft: false,
  ground: 500,
  reach: 260,
  body: [
    [104, -152, 152],
    [116, -163, 163],
    [196, -166, 166],
    [306, -164, 164],
    [404, -162, 162],
    [434, -159, 159],
  ],
  panels: [
    { prof: JACKET_SLEEVE, t: 38, zu: 200 },
    { prof: mirror(JACKET_SLEEVE), t: 38, zu: -200 },
  ],
  front: (k) => (
    <>
      {/* structured collar */}
      <path d="M -62 104 L -4 116 L -6 158 L -58 140 Z" fill={shade(k.base, 0.16)} />
      <path d="M 62 104 L 4 116 L 6 158 L 58 140 Z" fill={shade(k.base, 0.16)} />
      <path d="M -64 102 L 0 118 L 64 102" fill="none" stroke={shade(k.base, 0.3)} strokeWidth={2} opacity={0.55} />
      {/* zip */}
      <rect x={-4} y={118} width={8} height={286} fill={shade(k.base, 0.26)} opacity={0.85} />
      <rect x={-7} y={214} width={14} height={26} fill={k.trim} rx={2} />
      {/* pockets */}
      {[1, -1].map((sg) => (
        <rect
          key={sg}
          x={sg > 0 ? 46 : -142}
          y={296}
          width={96}
          height={26}
          fill={shade(k.base, 0.14)}
          stroke={k.line}
          strokeWidth={1}
          opacity={0.95}
        />
      ))}
      {/* hem band */}
      <rect x={-160} y={404} width={320} height={30} fill={shade(k.base, -0.2)} opacity={0.9} />
      <Seam d="M -160 404 L 160 404" k={k} o={0.4} />
      <Seam d="M 158 356 L 246 356 M -158 356 L -246 356" k={k} o={0.35} />
      <Label x={-96} y={220} t="AF" k={k} size={11} />
    </>
  ),
  back: (k) => (
    <>
      <path d="M -62 104 L 62 104 L 54 134 L -54 134 Z" fill={shade(k.base, 0.16)} />
      <rect x={-160} y={404} width={320} height={30} fill={shade(k.base, -0.2)} opacity={0.9} />
      <Seam d="M -120 168 L 120 168" k={k} o={0.35} />
      <Label x={0} y={250} t="FOUNDATION" k={k} size={13} />
    </>
  ),
}

const HOOD: Prof = [
  [48, -66, 66],
  [64, -88, 88],
  [92, -100, 100],
  [122, -106, 106],
  [142, -102, 102],
]

const HOODIE_SLEEVE: Prof = [
  [134, 148, 238],
  [178, 153, 250],
  [274, 157, 249],
  [326, 160, 243],
  [348, 163, 238],
]

const HOODIE: Spec = {
  vb: [400, 560],
  cx: 200,
  t: 50,
  soft: true,
  ground: 500,
  reach: 254,
  body: [
    [126, -148, 148],
    [140, -157, 157],
    [214, -160, 160],
    [322, -158, 158],
    [398, -156, 156],
    [428, -152, 152],
  ],
  panels: [
    { prof: HOOD, t: 46, zu: 0, layer: -1, tone: -0.12 },
    { prof: HOODIE_SLEEVE, t: 36, zu: 196 },
    { prof: mirror(HOODIE_SLEEVE), t: 36, zu: -196 },
  ],
  front: (k) => (
    <>
      <path
        d="M -78 132 Q -40 176 0 178 Q 40 176 78 132"
        fill={shade(k.base, -0.5)}
        opacity={0.9}
      />
      <path
        d="M -78 132 Q -40 176 0 178 Q 40 176 78 132"
        fill="none"
        stroke={shade(k.base, 0.18)}
        strokeWidth={6}
        opacity={0.65}
      />
      {/* drawstrings */}
      <Seam d="M -22 176 L -26 246" k={k} o={0.6} w={3} />
      <Seam d="M 22 176 L 30 238" k={k} o={0.6} w={3} />
      <circle cx={-26} cy={250} r={4} fill={k.trim} />
      <circle cx={30} cy={242} r={4} fill={k.trim} />
      {/* kangaroo pocket */}
      <path
        d="M -108 302 L 108 302 L 104 374 L -104 374 Z"
        fill={shade(k.base, 0.07)}
        stroke={k.line}
        strokeWidth={1.2}
        opacity={0.95}
      />
      <Seam d="M -108 302 L -108 340 M 108 302 L 108 340" k={k} o={0.3} />
      {/* ribs */}
      <rect x={-153} y={398} width={306} height={30} fill={shade(k.base, -0.18)} opacity={0.9} />
      {[-140, -120, -100, -80, -60, -40, -20, 0, 20, 40, 60, 80, 100, 120, 140].map((x) => (
        <line key={x} x1={x} y1={400} x2={x} y2={426} stroke={k.line} strokeWidth={1} opacity={0.22} />
      ))}
      {k.mark && <Label x={0} y={266} t={k.mark} k={k} size={12} />}
    </>
  ),
  back: (k) => (
    <>
      <path d="M -80 128 Q 0 106 80 128 L 76 148 Q 0 132 -76 148 Z" fill={shade(k.base, 0.1)} />
      <rect x={-153} y={398} width={306} height={30} fill={shade(k.base, -0.18)} opacity={0.9} />
      <Label x={0} y={280} t="AFTERFORM" k={k} size={13} />
    </>
  ),
}

const SHOE: Spec = {
  vb: [440, 320],
  cx: 220,
  t: 52,
  soft: true,
  ground: 288,
  reach: 190,
  body: [
    [118, -142, -52],
    [134, -152, 4],
    [158, -158, 72],
    [186, -163, 128],
    [214, -168, 166],
    [242, -174, 182],
    [258, -170, 176],
  ],
  panels: [],
  front: (k) => (
    <>
      {/* midsole */}
      <path
        d="M -176 226 L 184 216 L 180 258 L -172 260 Z"
        fill={shade(k.base, 0.2)}
        opacity={0.96}
      />
      <Seam d="M -176 232 L 182 222" k={k} o={0.4} />
      <Stitch d="M -168 250 L 176 242" k={k} o={0.3} />
      {/* heel counter */}
      <path d="M -152 126 L -104 140 L -116 226 L -168 224 Z" fill={shade(k.base, -0.2)} opacity={0.9} />
      {/* lace panel */}
      {[-118, -98, -78, -58].map((x, i) => (
        <g key={x}>
          <line
            x1={x}
            y1={140 + i * 9}
            x2={x + 34}
            y2={150 + i * 9}
            stroke={k.line}
            strokeWidth={2.4}
            opacity={0.5}
          />
          <circle cx={x} cy={140 + i * 9} r={2.6} fill={k.trim} opacity={0.9} />
        </g>
      ))}
      {/* toe cap + side panel */}
      <path d="M 96 190 L 172 208 L 176 222 L 92 218 Z" fill={shade(k.base, -0.12)} opacity={0.85} />
      <path d="M -40 168 L 40 186 L 30 216 L -46 210 Z" fill={shade(k.base, -0.16)} opacity={0.6} />
      <Seam d="M -46 152 L -30 214" k={k} o={0.3} />
    </>
  ),
  back: (k) => (
    <>
      <path d="M -176 226 L 184 216 L 180 258 L -172 260 Z" fill={shade(k.base, 0.18)} opacity={0.96} />
      <path d="M -150 128 L -100 142 L -112 224 L -166 224 Z" fill={shade(k.base, -0.22)} opacity={0.9} />
      <Label x={-4} y={190} t="ARCHIVE" k={k} size={10} />
    </>
  ),
}

/* ---------------- black rectangular sunglasses ---------------- */

/** the frame front, read as one band because the piece is all one black */
const GLASS_FRONT: Prof = [
  [86, -152, 152],
  [92, -158, 158],
  [104, -159, 159],
  [130, -155, 155],
  [146, -146, 146],
  [154, -128, 128],
]

/** a straight temple, extruded away from the viewer */
const TEMPLE: Prof = [
  [92, 142, 156],
  [100, 143, 156],
  [116, 144, 153],
]

const GLASSES: Spec = {
  vb: [440, 240],
  cx: 220,
  t: 9,
  soft: false,
  ground: 198,
  reach: 160,
  body: GLASS_FRONT,
  panels: [
    { prof: TEMPLE, t: 78, zu: 150, zc: 88, tone: -0.04 },
    { prof: mirror(TEMPLE), t: 78, zu: -150, zc: 88, tone: -0.04 },
  ],
  front: (k) => (
    <>
      {[-1, 1].map((sg) => (
        <g key={sg}>
          <path
            d={`M ${sg * 26} 94 L ${sg * 150} 92 L ${sg * 146} 138 L ${sg * 30} 144 Z`}
            fill={shade(k.base, 0.1)}
            opacity={0.92}
          />
          <path
            d={`M ${sg * 36} 101 L ${sg * 98} 98 L ${sg * 62} 137 L ${sg * 40} 138 Z`}
            fill={shade(k.base, 0.34)}
            opacity={0.3}
          />
        </g>
      ))}
      {/* bridge */}
      <path d="M -28 96 Q 0 106 28 96 L 28 110 Q 0 118 -28 110 Z" fill={shade(k.base, 0.16)} />
      {/* brow */}
      <Seam d="M -156 90 Q 0 84 156 90" k={k} o={0.5} w={2.2} />
      {/* steel core at the hinge */}
      {[-1, 1].map((sg) => (
        <rect
          key={sg}
          x={sg > 0 ? 138 : -152}
          y={98}
          width={14}
          height={22}
          fill={k.trim}
          opacity={0.85}
        />
      ))}
    </>
  ),
  back: (k) => (
    <>
      <Seam d="M -152 92 Q 0 86 152 92" k={k} o={0.4} w={2} />
      {[-1, 1].map((sg) => (
        <rect
          key={sg}
          x={sg > 0 ? 108 : -158}
          y={100}
          width={50}
          height={13}
          fill={shade(k.base, 0.14)}
          opacity={0.8}
        />
      ))}
      <path d="M -22 98 Q 0 108 22 98 L 22 112 Q 0 120 -22 112 Z" fill={shade(k.base, 0.1)} />
    </>
  ),
}

/* ---------------- six panel cap with a forward brim ---------------- */

const CROWN: Prof = [
  [96, -30, 30],
  [104, -74, 74],
  [120, -110, 110],
  [146, -134, 134],
  [178, -146, 146],
  [212, -150, 150],
  [228, -148, 148],
]

const BRIM: Prof = [
  [212, -138, 138],
  [224, -150, 150],
  [234, -142, 142],
]

const CAP: Spec = {
  vb: [440, 340],
  cx: 220,
  t: 122,
  soft: true,
  ground: 292,
  reach: 152,
  body: CROWN,
  panels: [{ prof: BRIM, t: 64, zu: 0, zc: -188, tone: -0.05 }],
  front: (k) => (
    <>
      <Seam d="M 0 96 L 0 212" k={k} o={0.16} w={2} />
      <Seam d="M -74 104 Q -96 158 -104 210" k={k} o={0.2} w={2} />
      <Seam d="M 74 104 Q 96 158 104 210" k={k} o={0.2} w={2} />
      <circle cx={0} cy={98} r={9} fill={shade(k.base, 0.2)} />
      <circle cx={0} cy={98} r={4} fill={shade(k.base, -0.3)} />
      {[-52, 52].map((x) => (
        <circle key={x} cx={x} cy={150} r={3} fill={shade(k.base, -0.5)} opacity={0.8} />
      ))}
      {/* the one white bolt, dead centre */}
      <path
        d="M 2 126 L 28 126 L 11 158 L 32 158 L -7 208 L 4 164 L -16 164 Z"
        fill={k.trim}
        opacity={0.96}
      />
      <Stitch d="M -140 206 Q 0 216 140 206" k={k} o={0.3} />
    </>
  ),
  back: (k) => (
    <>
      <Seam d="M 0 96 L 0 176" k={k} o={0.16} w={2} />
      {/* the adjustable strap, open at the rear */}
      <path d="M -46 176 L 46 176 L 46 226 L -46 226 Z" fill="#050506" opacity={0.9} />
      <rect x={-46} y={186} width={40} height={16} fill={shade(k.base, 0.22)} />
      <rect x={6} y={186} width={40} height={16} fill={shade(k.base, 0.22)} />
      <rect x={-10} y={182} width={20} height={24} fill={k.trim} opacity={0.7} />
      <Label x={0} y={150} t="AFTERFORM" k={k} size={9} />
    </>
  ),
}

const SPECS: Record<Silhouette, Spec> = {
  tee: TEE,
  shirt: SHIRT,
  pant: PANT,
  jacket: JACKET,
  hoodie: HOODIE,
  shoe: SHOE,
  glasses: GLASSES,
  cap: CAP,
}

/* ============================== RENDER ============================== */

const maxReach = (prof: Prof) =>
  prof.reduce((m, [, l, r]) => Math.max(m, Math.abs(l), Math.abs(r)), 0)

export interface GarmentProps {
  product: Product
  /** 0 = facing the viewer, 90 = edge on, 180 = reversed. Owned by scroll. */
  angle?: number
  detail?: boolean
  className?: string
  style?: CSSProperties
}

export function Garment({ product, angle = 0, detail = true, className, style }: GarmentProps) {
  const raw = useId()
  const uid = raw.replace(/[^a-zA-Z0-9]/g, '')
  const spec = SPECS[product.silhouette]
  const a = ((angle % 360) + 360) % 360
  const c = cosA(a)
  const s = sinA(a)
  const base = product.cloth

  const k: Ctx = {
    a,
    c,
    s,
    base,
    trim: product.trim,
    mark: product.mark,
    line: shade(base, -0.44),
    soft: shade(base, 0.34),
  }

  const body = project(spec.body, spec.t, a, spec.cx, spec.soft)
  const items = spec.panels.map((p, i) => ({
    key: i,
    p,
    /* > 0 means the panel sits behind the body plane once turned */
    z: -p.zu * s + (p.zc ?? 0) * c,
    layer: p.layer ?? 0,
    pr: project(p.prof, p.t, a, spec.cx, p.soft ?? spec.soft, p.zc ?? 0),
  }))
  const isBehind = (i: (typeof items)[number]) => i.layer < 0 || (i.layer === 0 && i.z > 0)

  const fFront = clamp01((c - 0.03) * 5)
  const fBack = clamp01((-c - 0.03) * 5)
  const turn = Math.abs(s)
  const [vw, vh] = spec.vb
  const shadowRx = (maxReach(spec.body) * Math.abs(c) + spec.t * turn) * 1.05

  const ids = {
    face: `af-face-${uid}`,
    sil: `af-sil-${uid}`,
    weave: `af-weave-${uid}`,
    shade: `af-shade-${uid}`,
    vol: `af-vol-${uid}`,
    drop: `af-drop-${uid}`,
  }

  /** dark mass — everything the turn exposes behind the front panel */
  const sil = (d: Projected, key: string) => (
    <g key={key}>
      <path d={d.sil} fill={`url(#${ids.sil})`} />
      <path d={d.sil} fill="none" stroke={shade(base, 0.26)} strokeWidth={1.2} opacity={0.34} />
    </g>
  )

  /** lit front panel, with cylindrical falloff so the cloth has volume */
  const face = (d: Projected, key: string, tone = 0) => (
    <g key={key} opacity={1 + tone}>
      <path d={d.face} fill={`url(#${ids.face})`} />
      <path d={d.face} fill={`url(#${ids.weave})`} opacity={0.62} />
      <path d={d.face} fill={`url(#${ids.vol})`} />
      <path d={d.face} fill={`url(#${ids.drop})`} />
      <path d={d.face} fill="#000" opacity={turn * 0.2} />
      <path d={d.face} fill="none" stroke={shade(base, -0.52)} strokeWidth={1.5} opacity={turn * 0.45} />
    </g>
  )

  const behind = items.filter(isBehind)
  const infront = items.filter((i) => !isBehind(i))

  return (
    <svg
      className={className}
      style={style}
      viewBox={`0 0 ${vw} ${vh}`}
      role="img"
      aria-label={product.name}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient
          id={ids.face}
          gradientUnits="userSpaceOnUse"
          x1={vw * 0.04}
          y1={0}
          x2={vw * 0.96}
          y2={vh * 0.82}
        >
          <stop offset="0%" stopColor={shade(base, 0.13)} />
          <stop offset="44%" stopColor={base} />
          <stop offset="100%" stopColor={shade(base, -0.28)} />
        </linearGradient>
        <linearGradient id={ids.sil} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={vw} y2={vh * 0.3}>
          <stop offset="0%" stopColor={shade(base, -0.32)} />
          <stop offset="100%" stopColor={shade(base, -0.6)} />
        </linearGradient>
        <linearGradient id={ids.vol} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000" stopOpacity="0.34" />
          <stop offset="16%" stopColor="#000" stopOpacity="0" />
          <stop offset="72%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id={ids.drop} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0.1" />
          <stop offset="26%" stopColor="#000" stopOpacity="0" />
          <stop offset="70%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.24" />
        </linearGradient>
        <pattern id={ids.weave} width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 6 L6 0" stroke={shade(base, -0.42)} strokeWidth="0.8" opacity="0.28" />
        </pattern>
        <radialGradient id={ids.shade}>
          <stop offset="0%" stopColor="#000" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx={spec.cx} cy={spec.ground} rx={Math.max(24, shadowRx)} ry={13} fill={`url(#${ids.shade})`} />

      {/* pass 1 — the whole garment as one dark mass, so panels read as one object */}
      {behind.map((i) => sil(i.pr, `bs${i.key}`))}
      {sil(body, 'body-s')}
      {infront.map((i) => sil(i.pr, `fs${i.key}`))}

      {/* pass 2 — lit panels, depth ordered */}
      {behind.map((i) => face(i.pr, `bf${i.key}`, i.p.tone ?? -0.07))}
      {face(body, 'body-f')}

      {detail && fFront > 0.01 && (
        <g
          transform={`translate(${body.faceCx} 0) scale(${Math.max(0.02, c)} 1)`}
          opacity={fFront}
        >
          {spec.front(k)}
        </g>
      )}
      {detail && fBack > 0.01 && (
        <g
          transform={`translate(${body.backCx} 0) scale(${Math.max(0.02, -c)} 1)`}
          opacity={fBack}
        >
          {spec.back(k)}
        </g>
      )}

      {infront.map((i) => face(i.pr, `ff${i.key}`, i.p.tone ?? 0))}
    </svg>
  )
}
