import Shot from '../art/Shot'
import { isShot, shapeClass } from '../lib/media'
import { useUi } from '../lib/ui'
import { scrollToId } from '../lib/motion'
import {
  CATEGORIES,
  CATEGORY_LABEL,
  CATEGORY_NOTE,
  PRODUCTS,
  inCategory,
  usd,
} from '../lib/products'

/* ============================================================
   Collection — the four families as a magazine spread. Rows
   alternate side to side; the previews open the piece.

   A preview is always a piece that was actually photographed, so
   no family is ever illustrated by an invented silhouette.
   ============================================================ */

const two = (n: number) => (n < 10 ? `0${n}` : `${n}`)

/** previews are held at slightly different angles */
const ANGLES: number[] = [12, 48]

export function Collection() {
  const ui = useUi()

  return (
    <section className="sh-col shell" id="collection">
      <header className="section-head">
        <p className="label label--oxide">02 / COLLECTION</p>
        <span className="num">FOUR FAMILIES</span>
      </header>

      <div className="sh-col__top">
        <h2 className="display d-xl sh-col__mark">AFTERFORM 01</h2>
        <p className="display d-md sh-col__sub">THE REMAINS COLLECTION</p>
        <p className="serif-note sh-col__quote">
          One drop, four families, {PRODUCTS.length} objects. Assembled from the offcuts of the
          last thing we made.
        </p>
      </div>

      <div className="sh-col__rows">
        {CATEGORIES.map((c, i) => {
          const items = inCategory(c)
          /* only photographed pieces are shown as an image */
          const shot = items.filter((p) => isShot(p.id))
          const previews = shot.slice(0, 2)
          /* Math.min() of nothing is Infinity, and an empty family would
             have rendered "FROM $Infinity". No family is empty today; the
             guard is here so adding one can't print that. */
          const low = items.length ? Math.min(...items.map((p) => p.price)) : 0

          return (
            <article className="sh-col__row" key={c}>
              <div className="sh-col__lede">
                <span className="sh-col__idx" aria-hidden="true">
                  {two(i + 1)}
                </span>
                <div className="sh-col__text">
                  <h3 className="display d-md sh-col__name">{CATEGORY_LABEL[c]}</h3>
                  <p className="body-copy sh-col__note">{CATEGORY_NOTE[c]}</p>
                  <div className="sh-col__meta">
                    <span className="num">{two(items.length)} PIECES</span>
                    {items.length ? <span className="num">FROM {usd(low)}</span> : null}
                  </div>
                  <button
                    type="button"
                    className="sh-rule"
                    onClick={() => {
                      /* the label promises a family, so point the archive at
                         it before travelling — otherwise the grid arrives
                         showing whatever was filtered last */
                      ui.setShopFilter(c)
                      scrollToId('shop')
                    }}
                    aria-label={`View ${items.length} ${CATEGORY_LABEL[c]} pieces in the archive`}
                  >
                    VIEW {items.length} PIECES
                  </button>
                </div>
              </div>

              <div className="sh-col__pieces">
                {previews.map((p, j) => {
                  return (
                    <button
                      type="button"
                      key={p.id}
                      className="sh-col__piece"
                      onClick={() => ui.openDetail(p.id)}
                      aria-label={`View ${p.name} — ${usd(p.price)}`}
                    >
                      <span className={shapeClass('sh-col__art', p.id)}>
                        <Shot product={p} angle={ANGLES[j]} tone="plate" />
                      </span>
                      <span className="sh-col__tag">
                        <span className="sh-col__piece-name">{p.name}</span>
                        <span className="num">{usd(p.price)}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
