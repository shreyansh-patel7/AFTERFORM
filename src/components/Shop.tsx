import { useMemo } from 'react'
import { ProductCard } from './ProductCard'
import { isShot } from '../lib/media'
import { useUi } from '../lib/ui'
import {
  CATEGORIES,
  CATEGORY_LABEL,
  PRODUCTS,
  usd,
} from '../lib/products'

/* ============================================================
   Shop — the archive laid flat. Filtering is the only
   interaction; nothing sorts, nothing recommends.

   Only the five pieces that were actually photographed get a
   plate. The rest of the archive is a typographic index: real
   products, real prices, no invented garment standing in for a
   photograph that does not exist.

   The filter lives in the Ui context, not here, so a Collection
   row can point the grid at a family on its way to it.
   ============================================================ */

const TOTAL = PRODUCTS.length
const CAMPAIGN = PRODUCTS.filter((p) => isShot(p.id))
const REST = PRODUCTS.filter((p) => !isShot(p.id))

export function Shop() {
  const ui = useUi()
  const filter = ui.shopFilter
  const setFilter = ui.setShopFilter

  const list = useMemo(
    () => (filter === 'ALL' ? CAMPAIGN : CAMPAIGN.filter((p) => p.category === filter)),
    [filter],
  )
  const rest = useMemo(
    () => (filter === 'ALL' ? REST : REST.filter((p) => p.category === filter)),
    [filter],
  )

  return (
    <section className="sh-shop shell" id="shop">
      <header className="section-head">
        <p className="label label--oxide">01 / SHOP</p>
        <span className="num">{TOTAL} PIECES</span>
      </header>

      <div className="sh-shop__top">
        <h2 className="display d-lg sh-shop__title">THE REMAINS</h2>
        <p className="body-copy sh-shop__intro">
          Every piece is cut from what the last one left behind. Five were shot for the
          campaign; the rest of the archive is listed underneath. Nothing restocks — when the
          archive empties, the drop closes.
        </p>
      </div>

      <div className="sh-shop__bar">
        <div className="sh-shop__filters" role="group" aria-label="Filter the archive by category">
          <button
            type="button"
            className={`sh-filter${filter === 'ALL' ? ' is-on' : ''}`}
            aria-pressed={filter === 'ALL'}
            onClick={() => setFilter('ALL')}
          >
            ALL
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className={`sh-filter${filter === c ? ' is-on' : ''}`}
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
            >
              {CATEGORY_LABEL[c]}
            </button>
          ))}
        </div>
        <span className="num sh-shop__showing">
          SHOWING {two(list.length + rest.length)} / {two(TOTAL)}
        </span>
      </div>

      <div className="sh-shop__grid">
        {list.map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </div>

      {rest.length > 0 ? (
        <div className="sh-index">
          <div className="sh-index__head">
            <p className="label label--oxide">ARCHIVE INDEX</p>
            <span className="num">{two(rest.length)} PIECES / NOT SHOT FOR THE CAMPAIGN</span>
          </div>
          <ul className="sh-index__list">
            {rest.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className="sh-index__row"
                  onClick={() => ui.openDetail(p.id)}
                  aria-label={`View ${p.name} — ${usd(p.price)}`}
                >
                  <span className="num sh-index__cat">{CATEGORY_LABEL[p.category]}</span>
                  <span className="sh-index__name">{p.name}</span>
                  <span className="num sh-index__fit">{p.fit}</span>
                  <span className="num sh-index__price">{usd(p.price)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="sh-shop__after">
        <span className="num">
          {filter === 'ALL' ? 'DROP 01 / 2026' : CATEGORY_LABEL[filter]}
        </span>
        <button type="button" className="sh-rule" onClick={() => ui.setSearch(true)}>
          SEARCH THE ARCHIVE
        </button>
      </div>
    </section>
  )
}

function two(n: number) {
  return n < 10 ? `0${n}` : `${n}`
}
