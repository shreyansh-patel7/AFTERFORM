import { useCart } from '../lib/cart'
import { useUi } from '../lib/ui'
import { prefersReduced, scrollToId } from '../lib/motion'
import { PRODUCTS } from '../lib/products'

/* ============================================================
   Footer — the wordmark, cropped, and the last real controls
   on the page.
   ============================================================ */

const SECTIONS: Array<{ id: string; label: string }> = [
  { id: 'shop', label: 'SHOP' },
  { id: 'collection', label: 'COLLECTION' },
  { id: 'lookbook', label: 'LOOKBOOK' },
  { id: 'story', label: 'STORY' },
]

export function Footer() {
  const ui = useUi()
  const cart = useCart()

  return (
    <footer className="sh-foot">
      <div className="sh-foot__mark shell">
        <span className="display sh-foot__word">AFTERFORM</span>
      </div>

      <div className="sh-foot__body shell">
        <div className="sh-foot__lede">
          <p className="display d-md sh-foot__tag">WEAR WHAT REMAINS.</p>
          <span className="num">DROP 01 — THE REMAINS — {PRODUCTS.length} OBJECTS</span>
        </div>

        <nav className="sh-foot__col" aria-label="Sections">
          <p className="label sh-foot__head">INDEX</p>
          <ul className="sh-foot__list">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <button type="button" className="sh-foot__link" onClick={() => scrollToId(s.id)}>
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sh-foot__col">
          <p className="label sh-foot__head">UTILITY</p>
          <ul className="sh-foot__list">
            <li>
              <button
                type="button"
                className="sh-foot__link"
                onClick={() => ui.setSearch(true)}
              >
                SEARCH
              </button>
            </li>
            <li>
              <button
                type="button"
                className="sh-foot__link"
                onClick={() => cart.setOpen(true)}
              >
                CART
                <span className="sh-foot__count">
                  {String(cart.count).padStart(2, '0')}
                </span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className="sh-foot__link"
                onClick={() =>
                  window.scrollTo({ top: 0, behavior: prefersReduced() ? 'auto' : 'smooth' })
                }
              >
                BACK TO TOP
              </button>
            </li>
          </ul>
        </div>

        <div className="sh-foot__col sh-foot__col--wide">
          <p className="label sh-foot__head">DISCLAIMER</p>
          <p className="sh-foot__fine">
            AFTERFORM is a fictional brand built as a trial project. Nothing here is for sale —
            no orders are processed, no payments are taken and no personal details are stored.
            The bag and checkout exist to show the flow only.
          </p>
        </div>
      </div>

      <div className="sh-foot__rule shell">
        <span className="num">DROP 01 / 2026</span>
        <span className="num">© 2026 AFTERFORM</span>
        <span className="num sh-foot__build">TRIAL BUILD</span>
      </div>
    </footer>
  )
}
