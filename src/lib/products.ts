/* ============================================================
   AFTERFORM — DROP 01 / THE REMAINS
   Four categories only. Prices are held in cents so cart maths
   never touches a float.
   ============================================================ */

export type Category = 'TEES' | 'BOTTOMS' | 'FOOTWEAR' | 'ACCESSORIES'

/** Silhouette families the local SVG renderer knows how to draw. */
export type Silhouette = 'tee' | 'shirt' | 'pant' | 'jacket' | 'hoodie' | 'shoe' | 'glasses' | 'cap'

/** Front print treatment handled by the tee renderer. */
export type Graphic = 'bolt' | 'block' | 'grid'

export interface Product {
  id: string
  name: string
  /** price in cents */
  price: number
  category: Category
  silhouette: Silhouette
  /** base cloth colour + secondary trim, used by the SVG garment renderer */
  cloth: string
  trim: string
  /** short graphic token printed on the garment */
  mark?: string
  graphic?: Graphic
  sizes: string[]
  fit: string
  material: string
  cut: string
  drop: string
  /** one-line editorial note for cards and scenes */
  note: string
  blurb: string
  care: string[]
  keywords: string[]
  /** true for the five pieces that make up the campaign outfit */
  core?: boolean
}

const APPAREL = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const FOOT = ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11']
const ONE = ['ONE SIZE']

export const PRODUCTS: Product[] = [
  {
    id: 'graphic-tee',
    name: 'AFTERFORM GRAPHIC TEE',
    price: 699,
    category: 'TEES',
    silhouette: 'tee',
    cloth: '#17181b',
    trim: '#e8e4dd',
    mark: 'AF',
    graphic: 'bolt',
    sizes: APPAREL,
    fit: 'BOXY OVERSIZED',
    material: '240 GSM COTTON',
    cut: 'UNISEX',
    drop: 'DROP 01 / 2026',
    note: 'The first piece. Black body, struck once.',
    blurb:
      'The opening object of the archive. Heavyweight black cotton cut two sizes wide at the shoulder, printed once on the chest and left alone. Side seams sit forward of the body so the garment holds its own shape off the hanger.',
    care: ['COLD WASH INSIDE OUT', 'DRY FLAT', 'NO IRON ON PRINT'],
    keywords: ['tee', 'shirt', 't-shirt', 'tshirt', 'graphic', 'black', 'top', 'archive'],
    core: true,
  },
  {
    id: 'bottom-wear',
    name: 'AFTERFORM BOTTOM WEAR',
    price: 999,
    category: 'BOTTOMS',
    silhouette: 'pant',
    cloth: '#d9d4c9',
    trim: '#8d8880',
    sizes: APPAREL,
    fit: 'STRUCTURED STRAIGHT',
    material: 'DRY COTTON TWILL',
    cut: 'UNISEX',
    drop: 'DROP 01 / 2026',
    note: 'Off-white, structured, deliberately quiet.',
    blurb:
      'Built to hold a line rather than drape. Dry twill in an undyed off-white, flat waistband with no curve, leg drafted straight from hip to hem so the shoe reads underneath it.',
    care: ['COLD WASH SEPARATELY', 'HANG DRY', 'WARM IRON'],
    keywords: ['bottom', 'bottoms', 'pant', 'pants', 'trouser', 'trousers', 'white', 'off-white'],
    core: true,
  },
  {
    id: 'flame-sneaker',
    name: 'AFTERFORM FLAME SNEAKERS',
    price: 900,
    category: 'FOOTWEAR',
    silhouette: 'shoe',
    cloth: '#e6e2da',
    trim: '#26272b',
    sizes: FOOT,
    fit: 'TRUE TO SIZE',
    material: 'LEATHER / MESH UPPER',
    cut: 'UNISEX',
    drop: 'DROP 01 / 2026',
    note: 'White upper. Black and grey flame across the quarter.',
    blurb:
      'A low, flat unit in off-white with a black and grey flame running from the toe box across the quarter panel. Midsole left unpainted so it takes the city on quickly.',
    care: ['BRUSH CLEAN', 'AIR DRY', 'DO NOT MACHINE WASH'],
    keywords: ['shoe', 'shoes', 'sneaker', 'sneakers', 'flame', 'trainer', 'footwear', 'white'],
    core: true,
  },
  {
    id: 'black-sunglasses',
    name: 'AFTERFORM BLACK SUNGLASSES',
    price: 799,
    category: 'ACCESSORIES',
    silhouette: 'glasses',
    cloth: '#131417',
    trim: '#9ea3a9',
    sizes: ONE,
    fit: 'ONE SIZE',
    material: 'ACETATE / STEEL CORE',
    cut: 'UNISEX',
    drop: 'DROP 01 / 2026',
    note: 'Rectangular black lens, steel detail at the hinge.',
    blurb:
      'A narrow rectangular lens in flat black with a brushed steel core visible at the hinge. Temples run straight, no taper, so the frame sits level under a cap.',
    care: ['WIPE WITH CLOTH', 'STORE IN CASE', 'AVOID HEAT'],
    keywords: ['sunglasses', 'glasses', 'shades', 'eyewear', 'black', 'accessory'],
    core: true,
  },
  {
    id: 'lightning-cap',
    name: 'AFTERFORM LIGHTNING CAP',
    price: 599,
    category: 'ACCESSORIES',
    silhouette: 'cap',
    cloth: '#15161a',
    trim: '#ece8e1',
    mark: 'BOLT',
    sizes: ONE,
    fit: 'ADJUSTABLE',
    material: 'BRUSHED COTTON TWILL',
    cut: 'UNISEX',
    drop: 'DROP 01 / 2026',
    note: 'Black crown. One white bolt, centred.',
    blurb:
      'Six-panel crown in brushed black twill with a flat white bolt embroidered dead centre. Brim pre-curved by hand, adjustable strap at the rear.',
    care: ['SPOT CLEAN', 'AIR DRY', 'DO NOT MACHINE WASH'],
    keywords: ['cap', 'hat', 'lightning', 'bolt', 'headwear', 'black', 'accessory'],
    core: true,
  },
  {
    id: 'static-signal-tee',
    name: 'STATIC SIGNAL TEE',
    price: 799,
    category: 'TEES',
    silhouette: 'tee',
    cloth: '#1c1d20',
    trim: '#3a3d42',
    mark: 'SIG',
    graphic: 'grid',
    sizes: APPAREL,
    fit: 'BOXY FIT',
    material: '260 GSM COTTON',
    cut: 'UNISEX',
    drop: 'DROP 01 / 2026',
    note: 'Screened until the image broke.',
    blurb:
      'Screened four times until the image gave out. What remains is interference — a shape you recognise without being able to name it.',
    care: ['COLD WASH INSIDE OUT', 'DRY FLAT', 'NO IRON ON PRINT'],
    keywords: ['tee', 'shirt', 'static', 'signal', 'black', 'top'],
  },
  {
    id: 'null-panel-tee',
    name: 'NULL PANEL TEE',
    price: 649,
    category: 'TEES',
    silhouette: 'tee',
    cloth: '#b9b3a8',
    trim: '#7a746b',
    mark: '00',
    graphic: 'block',
    sizes: APPAREL,
    fit: 'RELAXED FIT',
    material: '220 GSM COTTON',
    cut: 'UNISEX',
    drop: 'DROP 01 / 2026',
    note: 'Two bodies, one garment.',
    blurb:
      'The front panel is lifted from a deadstock blank; the back is whatever we had left in the same weight. No two units line up the same way.',
    care: ['COLD WASH', 'DRY FLAT', 'WARM IRON'],
    keywords: ['tee', 'shirt', 'null', 'panel', 'grey', 'stone', 'top'],
  },
  {
    id: 'second-hand-tee',
    name: 'SECOND HAND TEE',
    price: 749,
    category: 'TEES',
    silhouette: 'tee',
    cloth: '#2a2c30',
    trim: '#4b4e54',
    mark: '2ND',
    sizes: APPAREL,
    fit: 'OVERSIZED FIT',
    material: '240 GSM COTTON',
    cut: 'UNISEX',
    drop: 'DROP 01 / 2026',
    note: 'Sourced worn. Re-cut at the shoulder.',
    blurb:
      'Sourced worn, washed, opened and re-cut with a dropped shoulder. Every unit carries a different history in the fade.',
    care: ['COLD WASH', 'DRY FLAT', 'DO NOT BLEACH'],
    keywords: ['tee', 'shirt', 'second', 'hand', 'used', 'top'],
  },
  {
    id: 'carved-cargo',
    name: 'CARVED CARGO',
    price: 1199,
    category: 'BOTTOMS',
    silhouette: 'pant',
    cloth: '#3b3a34',
    trim: '#5f5d54',
    sizes: APPAREL,
    fit: 'WIDE LEG',
    material: 'RIPSTOP COTTON',
    cut: 'UNISEX',
    drop: 'DROP 01 / 2026',
    note: 'Two pairs, one leg each.',
    blurb:
      'The seam that joins them runs off-centre on purpose. Cargo pockets sit low and hold their shape empty.',
    care: ['COLD WASH', 'HANG DRY', 'DO NOT TUMBLE'],
    keywords: ['bottom', 'pant', 'cargo', 'carved', 'wide', 'trouser'],
  },
  {
    id: 'quarry-wide-pant',
    name: 'QUARRY WIDE PANT',
    price: 1099,
    category: 'BOTTOMS',
    silhouette: 'pant',
    cloth: '#26282b',
    trim: '#484b50',
    sizes: APPAREL,
    fit: 'EXTRA WIDE',
    material: '13 OZ DENIM',
    cut: 'UNISEX',
    drop: 'DROP 01 / 2026',
    note: 'A leg opening wide enough to swallow the shoe.',
    blurb:
      'Stone-collapsed denim, waistband drafted flat with no curve and no apology. Hem left unfinished at the fold.',
    care: ['COLD WASH SEPARATELY', 'HANG DRY', 'NO BLEACH'],
    keywords: ['bottom', 'pant', 'quarry', 'denim', 'wide', 'trouser', 'jean'],
  },
  {
    id: 'residue-short',
    name: 'RESIDUE SHORT',
    price: 849,
    category: 'BOTTOMS',
    silhouette: 'pant',
    cloth: '#4a4740',
    trim: '#6e6a60',
    sizes: APPAREL,
    fit: 'LOOSE SHORT',
    material: 'RIPSTOP COTTON',
    cut: 'UNISEX',
    drop: 'DROP 01 / 2026',
    note: 'What was left after the cargo was cut.',
    blurb: 'Same cloth, half the length, hem finished with a raw fold and nothing else.',
    care: ['COLD WASH', 'HANG DRY', 'WARM IRON'],
    keywords: ['bottom', 'short', 'shorts', 'residue', 'summer'],
  },
  {
    id: 'archive-runner',
    name: 'ARCHIVE RUNNER',
    price: 1499,
    category: 'FOOTWEAR',
    silhouette: 'shoe',
    cloth: '#d4cfc5',
    trim: '#4d4a44',
    sizes: FOOT,
    fit: 'TRUE TO SIZE',
    material: 'SUEDE / MESH UPPER',
    cut: 'UNISEX',
    drop: 'DROP 01 / 2026',
    note: 'A runner rebuilt on a flatter unit.',
    blurb:
      'A runner shape lifted out of the archive and set on a wider, flatter sole. Foam left visible at the midsole.',
    care: ['BRUSH CLEAN', 'AIR DRY', 'DO NOT MACHINE WASH'],
    keywords: ['shoe', 'shoes', 'runner', 'sneaker', 'archive', 'footwear'],
  },
  {
    id: 'offcut-low',
    name: 'OFFCUT LOW',
    price: 1299,
    category: 'FOOTWEAR',
    silhouette: 'shoe',
    cloth: '#2b2d31',
    trim: '#7d7a72',
    sizes: FOOT,
    fit: 'TRUE TO SIZE',
    material: 'CANVAS / RUBBER',
    cut: 'UNISEX',
    drop: 'DROP 01 / 2026',
    note: 'Panels rarely match. That is the pair.',
    blurb: 'Built from upper offcuts on a vulcanised sole, assembled from whatever came off the table.',
    care: ['BRUSH CLEAN', 'AIR DRY', 'NO BLEACH'],
    keywords: ['shoe', 'shoes', 'offcut', 'low', 'sneaker', 'canvas', 'footwear'],
  },
]

export const CATEGORIES: Category[] = ['TEES', 'BOTTOMS', 'FOOTWEAR', 'ACCESSORIES']

/**
 * What the Shop grid is currently showing. Held in the Ui context rather
 * than inside Shop, so the Collection rows can point the archive at a
 * family before scrolling to it.
 */
export type ShopFilter = 'ALL' | Category

export const CATEGORY_LABEL: Record<Category, string> = {
  TEES: 'T-SHIRTS',
  BOTTOMS: 'BOTTOM WEAR',
  FOOTWEAR: 'FOOTWEAR',
  ACCESSORIES: 'ACCESSORIES',
}

export const CATEGORY_NOTE: Record<Category, string> = {
  TEES: 'Heavy cotton bodies, printed once and left alone.',
  BOTTOMS: 'Structured legs drafted flat. Nothing tapers.',
  FOOTWEAR: 'Low units. Flat soles. Graphics that burn across the quarter.',
  ACCESSORIES: 'The last two pieces. Worn on the face and the head.',
}

/** The five pieces the film assembles, in the order they land on the figure. */
export const OUTFIT_ORDER = [
  'graphic-tee',
  'bottom-wear',
  'flame-sneaker',
  'black-sunglasses',
  'lightning-cap',
] as const

export const byId = (id: string) => PRODUCTS.find((p) => p.id === id)

/** Non-null lookup for scene definitions authored against known ids. */
export const need = (id: string): Product => {
  const p = byId(id)
  if (!p) throw new Error(`AFTERFORM: unknown product "${id}"`)
  return p
}

export const inCategory = (c: Category) => PRODUCTS.filter((p) => p.category === c)

/** cents → $0.00 */
export const usd = (cents: number) => '$' + (cents / 100).toFixed(2)

/**
 * The size a piece is most likely to be pulled in, and the default for
 * every add-to-bag path. Cards, the product detail and the closing sheet
 * of the film all use this, so the same piece added from any of the three
 * merges into one cart line instead of three.
 * APPAREL → L, FOOT → UK 9, ONE → ONE SIZE.
 */
export const defaultSize = (p: Product) => p.sizes[Math.floor(p.sizes.length / 2)]

export function searchProducts(term: string): Product[] {
  const t = term.trim().toLowerCase()
  if (!t) return []
  if ('afterform'.startsWith(t) && t.length > 2) return PRODUCTS
  return PRODUCTS.filter((p) => {
    const hay = [p.name, p.category, CATEGORY_LABEL[p.category], p.material, p.fit, ...p.keywords]
      .join(' ')
      .toLowerCase()
    return hay.includes(t)
  })
}

/* Related leans on the five campaign pieces first and the same family
   second. The campaign five are the only ones with photography, so this
   keeps the related row from filling with archive placeholders — and
   pointing at the rest of the outfit reads better than three more tees. */
const rank = (o: Product, p: Product) => (o.core ? 2 : 0) + (o.category === p.category ? 1 : 0)

export const related = (p: Product, n = 3) =>
  PRODUCTS.filter((o) => o.id !== p.id)
    .sort((a, b) => rank(b, p) - rank(a, p))
    .slice(0, n)
