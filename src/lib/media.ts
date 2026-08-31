/* ============================================================
   AFTERFORM — media
   The real campaign photography, and the sprite geometry that
   turns each contact sheet into a scroll-driven product turn.

   Every supplied sheet is a contact sheet: several angles of one
   piece laid out on a single studio frame. Rather than slicing
   files (there is no build step for that here) each angle is
   described as a CROP of the sheet, in sheet pixels:

     rw      crop width — the only thing that sets apparent scale,
             so frames of the same piece stay in proportion
     px py   centre of the product inside the sheet
     pw ph   size of the product inside the sheet
     clip    hard bounds of that angle's cell, so a neighbouring
             panel can never bleed into the crop

   Crops are always centred on the product, which means the
   product centre lands on the viewBox centre for every frame.
   That is what lets `dock()` stay pure arithmetic.
   ============================================================ */

/* ---------- files ---------- */

const RAW: Record<string, string> = {
  ...(import.meta.glob('/products/*.{png,jpg,jpeg,webp,avif}', {
    eager: true,
    query: '?url',
    import: 'default',
  }) as Record<string, string>),
  ...(import.meta.glob('/src/assets/products/*.{png,jpg,jpeg,webp,avif}', {
    eager: true,
    query: '?url',
    import: 'default',
  }) as Record<string, string>),
}

/** every photograph the build could see, for reporting */
export const SHEET_FILES: string[] = Object.keys(RAW)

/**
 * The supplied files are named `ChatGPT Image Aug 30, 2026, 07_39_37 PM.png`
 * and friends — spaces and commas included. They are matched on their unique
 * timestamp fragment so no filename is ever typed into markup, with clean
 * semantic names accepted as a fallback in case they are ever renamed.
 */
function find(fallback: string, ...tokens: string[]): string {
  for (const t of tokens) {
    const hit = SHEET_FILES.find((k) => k.toLowerCase().includes(t.toLowerCase()))
    if (hit) return RAW[hit]
  }
  return fallback
}

export interface Sheet {
  url: string
  /** natural pixel size of the sheet */
  w: number
  h: number
  /** sRGB level of the studio backdrop, 0..1 — used to sit the plate on the page */
  bg: number
  /** true when the backdrop is near white and has to be keyed out */
  light?: boolean
  /**
   * Shadow/midtone lift, applied BEFORE levelling as a gamma of `lift`.
   * Levelling a studio frame onto a near-black page pulls every tone down
   * with the backdrop, which is what made the black pieces disappear.
   * A gamma below 1 opens the garment back up while leaving both anchors
   * exactly where they were — the backdrop still lands on the page colour
   * and pure white is still pure white, so nothing clips and no plate can
   * start reading as a rectangle. 1 = untouched.
   */
  lift?: number
}

export const SHEET: Record<string, Sheet> = {
  tee: {
    url: find('/products/tee.png', '07_39_37', 'tee.png', 'graphic-tee'),
    w: 1536,
    h: 1024,
    bg: 0.105,
    /* a black body on a near-black page: without the lift the cloth
       renders darker than the backdrop it was shot against */
    lift: 0.68,
  },
  bottom: {
    url: find('/products/bottom.png', '07_57_24', 'bottom.png', 'bottom-wear'),
    w: 1536,
    h: 1024,
    bg: 0.075,
    /* already an off-white; only the shadow folds need opening */
    lift: 0.86,
  },
  shoe: {
    url: find('/products/sneakers.png', '07_57_08', 'sneaker', 'flame', 'shoe'),
    w: 1536,
    h: 1024,
    bg: 0.22,
    lift: 0.86,
  },
  glasses: {
    url: find('/products/sunglasses.png', '07_57_03', 'sunglass', 'glasses'),
    w: 1536,
    h: 1024,
    bg: 0.95,
    light: true,
    /* keyed, not levelled — the lift is what keeps a black acetate frame
       from vanishing into a black surface */
    lift: 0.62,
  },
  cap: {
    url: find('/products/cap.png', '07_56_56', 'cap.png', 'cap'),
    w: 1536,
    h: 1024,
    bg: 0.955,
    light: true,
    lift: 0.62,
  },
  model: { url: find('/products/model.png', '08_00_36', 'model', 'outfit'), w: 1024, h: 1536, bg: 0.1, lift: 0.74 },
}

/* ---------- sprite geometry ---------- */

/** one photographed angle, described in sheet pixels */
interface FrameSpec {
  /** the yaw this frame stands for, 0 = square to camera */
  a: number
  /** crop width in sheet px — sets apparent scale, shared across a piece */
  rw: number
  /** product centre in sheet px */
  px: number
  py: number
  /** product size in sheet px */
  pw: number
  ph: number
  /** cell bounds in sheet px: x0 y0 x1 y1 */
  clip: [number, number, number, number]
  /** reuse the previous side shot mirrored, for the far quarter */
  flip?: boolean
}

/** the same frame resolved into viewBox units */
export interface Frame {
  a: number
  flip: boolean
  /** <image> placement */
  ix: number
  iy: number
  iw: number
  ih: number
  /** cell clip */
  kx: number
  ky: number
  kw: number
  kh: number
  /** product size — the centre is always vbw/2, vbh/2 */
  w: number
  h: number
}

export interface Kit {
  id: string
  sheet: Sheet
  vbw: number
  vbh: number
  frames: Frame[]
  /** front-on product size in viewBox units, for docking onto the figure */
  w: number
  h: number
}

function build(id: string, sheet: Sheet, vbw: number, vbh: number, specs: FrameSpec[]): Kit {
  const frames: Frame[] = specs.map((s) => {
    const k = vbw / s.rw
    const rh = (s.rw * vbh) / vbw
    const rx = s.px - s.rw / 2
    const ry = s.py - rh / 2
    return {
      a: s.a,
      flip: !!s.flip,
      ix: -rx * k,
      iy: -ry * k,
      iw: sheet.w * k,
      ih: sheet.h * k,
      kx: (s.clip[0] - rx) * k,
      ky: (s.clip[1] - ry) * k,
      kw: (s.clip[2] - s.clip[0]) * k,
      kh: (s.clip[3] - s.clip[1]) * k,
      w: s.pw * k,
      h: s.ph * k,
    }
  })
  const first = frames[0]
  return { id, sheet, vbw, vbh, frames, w: first.w, h: first.h }
}

/* ---------- the five photographed pieces ---------- */

/* GRAPHIC TEE — one sheet, three panels: front, side, back.
   All three share rw 600 so the side really does read narrower
   than the front instead of being blown back up to match. */
const TEE = build('graphic-tee', SHEET.tee, 1000, 1250, [
  { a: 0, rw: 600, px: 295, py: 507.5, pw: 560, ph: 675, clip: [0, 100, 608, 900] },
  { a: 90, rw: 600, px: 775, py: 507.5, pw: 280, ph: 675, clip: [612, 100, 938, 900] },
  { a: 180, rw: 600, px: 1197.5, py: 507.5, pw: 485, ph: 675, clip: [942, 100, 1470, 900] },
  { a: 270, rw: 600, px: 775, py: 507.5, pw: 280, ph: 675, clip: [612, 100, 938, 900], flip: true },
])

/* BOTTOM WEAR — front, side, back. Tall crop; the leg fills it. */
const BOTTOM = build('bottom-wear', SHEET.bottom, 1000, 2010, [
  { a: 0, rw: 410, px: 259, py: 497.5, pw: 282, ph: 785, clip: [0, 88, 536, 932] },
  { a: 90, rw: 410, px: 756.5, py: 497.5, pw: 217, ph: 785, clip: [540, 88, 1050, 932] },
  { a: 180, rw: 410, px: 1250, py: 497.5, pw: 300, ph: 785, clip: [1058, 88, 1536, 932] },
  { a: 270, rw: 410, px: 756.5, py: 497.5, pw: 217, ph: 785, clip: [540, 88, 1050, 932], flip: true },
])

/* FLAME SNEAKERS — a 2x3 sheet. The turn orbits the pair: three
   quarters, then the near shoe eclipsing the far one in profile,
   then the heels, then the other profile. The top-down pair and
   the outsole in the third row are stills, not part of the turn. */
const SHOE = build('flame-sneaker', SHEET.shoe, 1000, 420, [
  { a: 0, rw: 900, px: 365, py: 535.6, pw: 670, ph: 270, clip: [0, 376, 762, 684] },
  { a: 90, rw: 900, px: 407, py: 214.7, pw: 705, ph: 200, clip: [0, 6, 762, 366] },
  { a: 180, rw: 900, px: 1142, py: 540, pw: 595, ph: 250, clip: [774, 376, 1536, 684] },
  { a: 270, rw: 900, px: 1175, py: 207, pw: 690, ph: 200, clip: [774, 6, 1536, 366] },
])

/* BLACK SUNGLASSES — shot on a near white backdrop, so this kit
   is keyed rather than levelled. The sheet is a 3x2 of usable views
   over a lower half of macro details, a temple tip and a packaging
   still; only the four turn views are addressed.
   The 180 cell is bounded at its real dividers (546..1000): the crop
   window itself reaches x 1085, and the looser bound it had let the
   grey rule between that cell and the crossed-temple shot beside it
   sit inside a keyed frame. */
const GLASSES = build('black-sunglasses', SHEET.glasses, 1000, 420, [
  { a: 0, rw: 560, px: 270, py: 147.5, pw: 500, ph: 165, clip: [0, 0, 538, 286] },
  { a: 90, rw: 560, px: 1265, py: 155, pw: 470, ph: 90, clip: [1008, 0, 1536, 286] },
  { a: 180, rw: 560, px: 805, py: 440, pw: 390, ph: 220, clip: [546, 290, 1000, 572] },
  { a: 270, rw: 560, px: 1265, py: 155, pw: 470, ph: 90, clip: [1008, 0, 1536, 286], flip: true },
])

/* LIGHTNING CAP — a 3x3 sheet whose top six cells are usable views;
   the bottom row (top-down, underside, bolt macro, strap macro) is
   stills. Also keyed.
   Reading the sheet: the brim swings LEFT through 45 and 90, so the
   rear three-quarter in row 2 col 1 — brim to the RIGHT — belongs on
   the far side of the turn, at 225. It was labelled 135, which made
   the brim jump left-to-right in the middle of the turn and back
   again. That one cell is now used twice: mirrored for 135, as shot
   for 225. Nothing but panel seams is asymmetric in a rear quarter,
   so the mirror is invisible, and the turn is monotonic. */
const CAP = build('lightning-cap', SHEET.cap, 1000, 700, [
  { a: 0, rw: 560, px: 220, py: 187.5, pw: 340, ph: 305, clip: [0, 0, 480, 392] },
  { a: 45, rw: 560, px: 735, py: 187.5, pw: 450, ph: 305, clip: [486, 0, 1004, 392] },
  { a: 90, rw: 560, px: 1280, py: 185, pw: 500, ph: 290, clip: [1008, 0, 1536, 392] },
  { a: 135, rw: 560, px: 252.5, py: 550, pw: 405, ph: 260, clip: [0, 396, 480, 712], flip: true },
  { a: 180, rw: 560, px: 740, py: 550, pw: 260, ph: 260, clip: [486, 396, 1004, 712] },
  { a: 225, rw: 560, px: 252.5, py: 550, pw: 405, ph: 260, clip: [0, 396, 480, 712] },
  { a: 270, rw: 560, px: 1217.5, py: 560, pw: 405, ph: 240, clip: [1008, 396, 1536, 712] },
])

export const KITS: Kit[] = [TEE, BOTTOM, SHOE, GLASSES, CAP]

/** product id → contact sheet. Absent means the piece was never shot. */
export const KIT_BY_ID: Record<string, Kit> = {
  'graphic-tee': TEE,
  'bottom-wear': BOTTOM,
  'flame-sneaker': SHOE,
  'black-sunglasses': GLASSES,
  'lightning-cap': CAP,
}

export const kitFor = (id: string): Kit | undefined => KIT_BY_ID[id]

/** the five ids that have real photography behind them */
export const SHOT_IDS = Object.keys(KIT_BY_ID)

export const isShot = (id: string) => id in KIT_BY_ID

/* ---------- how a photograph wants to be framed ----------
   Every plate renders `xMidYMid meet` inside whatever box it is given,
   so one house aspect letterboxes anything that is not the tee. The
   five kits fall into four proportions, and Shop, Collection and the
   viewer all size their frame from this rather than each re-deriving
   the same thresholds:

     ''      0.80  tee — and the fallback for an unphotographed piece
     'tall'  0.50  bottom wear, a flat lay
     'mid'   1.43  cap
     'wide'  2.38  sneakers, sunglasses
*/
export type Shape = '' | 'wide' | 'mid' | 'tall'

export function shapeOf(id: string): Shape {
  const k = KIT_BY_ID[id]
  if (!k) return ''
  const r = k.vbw / k.vbh
  return r > 2 ? 'wide' : r > 1.15 ? 'mid' : r < 0.62 ? 'tall' : ''
}

/** `base` plus its shape modifier, ready for a className */
export const shapeClass = (base: string, id: string): string => {
  const s = shapeOf(id)
  return s ? `${base} ${base}--${s}` : base
}

/* ---------- the figure ---------- */

/** a rectangle of a sheet, in sheet pixels */
export interface Crop {
  x: number
  y: number
  w: number
  h: number
}

/** a soft blob of the figure: cx cy rx ry in sheet pixels */
export type Blob = [number, number, number, number]

/**
 * The model frame, cropped in a touch from the supplied 1024x1536 so the
 * figure carries the box instead of floating in margin.
 * `regions` are the feathered areas the film lights up as each piece lands —
 * their union covers the whole figure, so the last reveal completes it.
 */
export const MODEL = {
  sheet: SHEET.model,
  crop: { x: 20, y: 92, w: 963, h: 1321 } as Crop,
  regions: {
    tee: [
      [585, 470, 175, 210],
      [430, 400, 110, 100],
      [790, 470, 110, 120],
    ] as Blob[],
    bottom: [
      [430, 900, 150, 200],
      [330, 800, 110, 120],
      [600, 1065, 110, 165],
    ] as Blob[],
    shoes: [
      [405, 1045, 92, 102],
      [665, 1240, 96, 106],
    ] as Blob[],
    glasses: [[562, 270, 78, 46]] as Blob[],
    cap: [[567, 193, 102, 82]] as Blob[],
  },
}

/** editorial crops of the same frame, used by the lookbook.
    `torso`, `stance` and `legs` are exactly 3:4 and `chest`, `head`
    and `feet` exactly 5:4, matching the frames they sit in, so the
    plate fills its box without a letterbox on either axis.
    `stance` began at y 250, which is the line the sunglasses sit on
    (y 252..285 in the frame) and put the lower sneaker's toe (to
    y 1320) just past its bottom edge — two accidental-looking slices
    at once. Moved down to the collar: the glasses are above the frame
    and the trailing shoe is below it, both cleanly out. */
export const PLATE: Record<string, Crop> = {
  full: { x: 20, y: 92, w: 963, h: 1321 },
  stance: { x: 175, y: 300, w: 640, h: 853 },
  torso: { x: 330, y: 200, w: 600, h: 800 },
  legs: { x: 150, y: 620, w: 620, h: 827 },
  chest: { x: 370, y: 330, w: 500, h: 400 },
  head: { x: 432, y: 110, w: 260, h: 208 },
  feet: { x: 300, y: 930, w: 500, h: 400 },
}

/* ---------- sitting a photograph on the page ---------- */

/**
 * Studio backdrops never match a website. Rather than cutting the dark
 * sheets out — the garments are black, so no key can separate them — the
 * plate is levelled: the backdrop is mapped onto the page colour with
 * white held in place. The rectangle stops reading as a pasted rectangle
 * and the extra contrast reads as lighting.
 *
 * Each value is the sRGB level of the surface the plate sits on:
 *   stage  --ink    #070707  the film
 *   plate  --ink-2  #0b0b0c  card and related frames
 *   char   --char   #141517  cart rows, search hits, the viewer
 *   bone            near white, for anything on the light surface
 */
export const TONE = { stage: 0.0275, plate: 0.0431, char: 0.0784, bone: 0.9 } as const

export type ToneKey = keyof typeof TONE

export interface Level {
  /** gamma to run over the sheet BEFORE the matrix, 1 = none */
  lift: number
  slope: number
  shift: number
}

/**
 * The transfer for one sheet onto one surface.
 *
 * `lift` is applied first as a gamma, then the matrix maps the LIFTED
 * backdrop onto the page colour. Both anchors therefore survive exactly:
 * backdrop → surface (so the crop never shows as a rectangle) and
 * white → white (so no highlight clips). Everything between the two
 * opens up, which is the whole point — a linear level onto a near-black
 * page drags a dark garment down with the backdrop.
 */
export function level(bg: number, to: number, lift = 1): Level {
  const b = lift === 1 ? bg : Math.pow(bg, lift)
  const slope = (1 - to) / Math.max(1 - b, 0.001)
  return { lift, slope, shift: to - b * slope }
}

