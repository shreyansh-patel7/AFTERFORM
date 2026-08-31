import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as KbdEvent,
  type PointerEvent as PtrEvent,
} from 'react'
import Shot from '../art/Shot'
import { isShot, shapeClass } from '../lib/media'
import { useCart } from '../lib/cart'
import { useUi } from '../lib/ui'
import { useFocusTrap } from '../lib/hooks'
import {
  CATEGORY_LABEL,
  byId,
  defaultSize,
  related,
  searchProducts,
  usd,
  type Product,
} from '../lib/products'

/* ============================================================
   AFTERFORM — overlays. One component, four surfaces: the cart
   drawer, the search field, the object view (with its 360
   viewer) and the trial checkout. Mounted once at the end of
   <App>, inside the providers. UiProvider owns the scroll lock
   and the Escape key; nothing here touches either.
   ============================================================ */

/** Angles the arrows and the preset row snap to. */
const PRESETS = [0, 45, 90, 135, 180, 225, 270, 315]

const VIEWS: { label: string; a: number }[] = [
  { label: 'FRONT', a: 0 },
  { label: '3-4', a: 45 },
  { label: 'SIDE', a: 90 },
  { label: 'BACK', a: 180 },
]

const CHIPS = ['TEE', 'BOTTOM', 'SNEAKERS', 'SUNGLASSES', 'CAP', 'AFTERFORM']

const norm = (a: number) => ((a % 360) + 360) % 360
const pad2 = (n: number) => String(n).padStart(2, '0')
const deg = (a: number) => String(Math.round(norm(a)) % 360).padStart(3, '0') + '°'

/** shortest angular distance, so FRONT still reads as FRONT at 358deg */
const near = (a: number, b: number) => {
  const d = Math.abs(norm(a) - norm(b))
  return Math.min(d, 360 - d) < 4
}

const specRows = (p: Product): [string, string][] => [
  ['FIT', p.fit],
  ['MATERIAL', p.material],
  ['CUT', p.cut],
  ['CARE', p.care.join(' / ')],
]

/* ---------------- shared quantity stepper ---------------- */

function Stepper({
  qty,
  onChange,
  label,
  min = 0,
}: {
  qty: number
  onChange: (n: number) => void
  label: string
  min?: number
}) {
  const minus = useRef<HTMLButtonElement | null>(null)
  const plus = useRef<HTMLButtonElement | null>(null)

  /**
   * A button that disables itself under the pointer is blurred by the
   * browser, which drops the keyboard on <body>. Once the DOM has settled,
   * if focus really was lost, hand it to the sibling that is still live —
   * and stay out of the way if the parent has already re-seated it (the
   * drawer sends focus to CLOSE when a row steps down to zero and goes).
   */
  const repair = (el: HTMLButtonElement | null) =>
    window.setTimeout(() => {
      if (document.activeElement !== document.body) return
      if (el && el.isConnected && !el.disabled) el.focus()
    }, 0)

  return (
    <div className="af-step">
      <button
        type="button"
        className="af-step__btn"
        ref={minus}
        onClick={() => {
          onChange(qty - 1)
          repair(plus.current)
        }}
        disabled={qty <= min}
        aria-label={`Decrease quantity of ${label}`}
      >
        &#8722;
      </button>
      <span className="af-step__n">{pad2(qty)}</span>
      <button
        type="button"
        className="af-step__btn"
        ref={plus}
        onClick={() => {
          onChange(qty + 1)
          repair(minus.current)
        }}
        disabled={qty >= 9}
        aria-label={`Increase quantity of ${label}`}
      >
        +
      </button>
    </div>
  )
}

/* ======================= 1 / CART DRAWER ======================= */

function CartDrawer() {
  const cart = useCart()
  const ui = useUi()
  /* the drawer claims aria-modal, so the keyboard has to actually stay in
     it — the trap also hands focus back to the cart button on close */
  const panel = useFocusTrap<HTMLDivElement>(cart.open)
  const closeBtn = useRef<HTMLButtonElement | null>(null)

  /* removing a line unmounts the control that was just used, so the
     keyboard has to be handed somewhere that survives — CLOSE is the one
     control the drawer always has, empty or full */
  const keepFocus = () => closeBtn.current?.focus()

  const look = (id: string) => {
    cart.setOpen(false)
    ui.openDetail(id)
  }

  const toCheckout = () => {
    cart.setOpen(false)
    ui.setCheckout(true)
  }

  return (
    <div className={`af-drawer${cart.open ? ' is-open' : ''}`} aria-hidden={!cart.open}>
      <button
        type="button"
        className="af-drawer__scrim"
        /* mouse-only: the trap keeps Tab inside the panel, so a tab stop
           out here would be a stop the keyboard can never reach. CLOSE
           inside the panel is the keyboard path. */
        tabIndex={-1}
        aria-hidden="true"
        onClick={() => cart.setOpen(false)}
      />

      <div
        className="af-drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-label="Cart"
        tabIndex={-1}
        ref={panel}
      >
        <header className="af-drawer__head">
          <p className="label label--bone">
            CART <span className="af-drawer__count">{pad2(cart.count)}</span>
          </p>
          <button
            type="button"
            className="af-x"
            ref={closeBtn}
            onClick={() => cart.setOpen(false)}
          >
            CLOSE
          </button>
        </header>

        {cart.lines.length === 0 ? (
          <div className="af-drawer__empty">
            <p className="num">00 ITEMS</p>
            <p className="display d-md af-drawer__void">NOTHING REMAINS.</p>
            <p className="body-copy">
              The bag is empty. The archive is not — every piece of Drop 01 is still standing.
            </p>
            <button type="button" className="btn btn--block" onClick={() => cart.setOpen(false)}>
              <span>CONTINUE</span>
            </button>
          </div>
        ) : (
          <ul className="af-list">
            {cart.lines.map((l) => {
              const p = cart.resolve(l)
              if (!p) return null
              return (
                <li className="af-row" key={`${l.id}-${l.size}`}>
                  <button
                    type="button"
                    className="af-row__art"
                    onClick={() => look(l.id)}
                    aria-label={`View ${p.name}`}
                  >
                    <Shot product={p} angle={18} tone="char" className="af-row__svg" />
                  </button>

                  <div className="af-row__info">
                    <button type="button" className="af-row__name" onClick={() => look(l.id)}>
                      {p.name}
                    </button>
                    <p className="num af-row__meta">
                      {l.size} / {usd(p.price)} EACH
                    </p>
                    <div className="af-row__ctl">
                      <Stepper
                        qty={l.qty}
                        label={p.name}
                        onChange={(n) => {
                          cart.setQty(l.id, l.size, n)
                          /* zero removes the line, and with it the stepper */
                          if (n <= 0) keepFocus()
                        }}
                      />
                      <button
                        type="button"
                        className="af-remove"
                        onClick={() => {
                          cart.remove(l.id, l.size)
                          keepFocus()
                        }}
                      >
                        REMOVE
                      </button>
                    </div>
                  </div>

                  <p className="af-row__sum">{usd(p.price * l.qty)}</p>
                </li>
              )
            })}
          </ul>
        )}

        {cart.lines.length > 0 && (
          <footer className="af-drawer__foot">
            <div className="af-drawer__sum">
              <span className="label">SUBTOTAL</span>
              <span className="af-drawer__total">{usd(cart.subtotal)}</span>
            </div>
            <p className="num af-drawer__note">SHIPPING CALCULATED AT CHECKOUT</p>
            <button type="button" className="btn btn--solid btn--block" onClick={toCheckout}>
              <span>CHECKOUT</span>
            </button>
            <button
              type="button"
              className="af-quiet"
              onClick={() => {
                cart.clear()
                keepFocus()
              }}
            >
              EMPTY THE BAG
            </button>
          </footer>
        )}
      </div>
    </div>
  )
}

/* ======================= 2 / SEARCH ======================= */

function SearchOverlay() {
  const ui = useUi()
  const [term, setTerm] = useState('')
  const input = useRef<HTMLInputElement | null>(null)
  const box = useFocusTrap<HTMLDivElement>(ui.search)
  const hits = useMemo(() => searchProducts(term), [term])
  const asked = term.trim().length > 0

  /* the trap takes the caret to [data-autofocus] on open; this only has to
     clear the last query on the way out */
  useEffect(() => {
    if (!ui.search) setTerm('')
  }, [ui.search])

  return (
    <div
      className={`af-search${ui.search ? ' is-open' : ''}`}
      aria-hidden={!ui.search}
      role="dialog"
      aria-modal="true"
      aria-label="Search"
      ref={box}
    >
      <div className="af-search__top">
        <p className="label">SEARCH / DROP 01</p>
        <button type="button" className="af-x" onClick={() => ui.setSearch(false)}>
          CLOSE
        </button>
      </div>
      <div className="af-search__inner">
        <div className="af-search__field">
          <label className="vh" htmlFor="af-search-input">
            Search the archive
          </label>
          <input
            id="af-search-input"
            ref={input}
            data-autofocus=""
            className="af-search__input"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="TYPE A NAME"
            autoComplete="off"
            spellCheck={false}
            tabIndex={ui.search ? 0 : -1}
          />
        </div>

        <div className="af-search__chips">
          {CHIPS.map((c) => (
            <button
              key={c}
              type="button"
              className="af-chip"
              tabIndex={ui.search ? 0 : -1}
              onClick={() => {
                setTerm(c)
                input.current?.focus()
              }}
            >
              {c}
            </button>
          ))}
        </div>

        {asked && hits.length > 0 && (
          <div className="af-search__found">
            <p className="num af-search__count">
              {pad2(hits.length)} {hits.length === 1 ? 'RESULT' : 'RESULTS'}
            </p>
            <ul className="af-search__results">
              {hits.map((p) => (
                <li key={p.id}>
                  <button type="button" className="af-hit" onClick={() => ui.openDetail(p.id)}>
                    <span className="af-hit__art">
                      <Shot product={p} angle={16} tone="char" className="af-hit__svg" />
                    </span>
                    <span className="af-hit__name">{p.name}</span>
                    <span className="af-hit__cat">{CATEGORY_LABEL[p.category]}</span>
                    <span className="af-hit__price">{usd(p.price)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {asked && hits.length === 0 && (
          <p className="display d-md af-search__none">NOTHING REMAINS.</p>
        )}
      </div>
    </div>
  )
}

/* =============== 3a / the 360 viewer =============== */

function Viewer({ product }: { product: Product }) {
  const [angle, setAngle] = useState(0)
  const [live, setLive] = useState(false)
  const drag = useRef<{ x: number; a: number } | null>(null)
  const cur = useRef(0)
  const raf = useRef(0)

  /* the tween reads the angle from a ref so it never re-subscribes */
  useEffect(() => {
    cur.current = angle
  }, [angle])

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const tweenTo = useCallback((target: number) => {
    cancelAnimationFrame(raf.current)
    const from = norm(cur.current)
    let delta = norm(target) - from
    if (delta > 180) delta -= 360
    if (delta < -180) delta += 360
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || delta === 0) {
      setAngle(norm(target))
      return
    }
    const t0 = performance.now()
    const dur = 240 + Math.abs(delta) * 2
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / dur)
      const e = 1 - Math.pow(1 - t, 3)
      setAngle(norm(from + delta * e))
      if (t < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }, [])

  /** snap to the next / previous preset angle */
  const step = useCallback(
    (dir: number) => {
      const c = norm(cur.current)
      if (dir > 0) {
        const hit = PRESETS.find((p) => p > c + 0.01)
        tweenTo(hit === undefined ? 360 : hit)
      } else {
        const hit = PRESETS.slice().reverse().find((p) => p < c - 0.01)
        tweenTo(hit === undefined ? -45 : hit)
      }
    },
    [tweenTo],
  )

  const onDown = (e: PtrEvent<HTMLDivElement>) => {
    cancelAnimationFrame(raf.current)
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, a: norm(cur.current) }
    setLive(true)
  }

  /* pull left, the object turns towards you */
  const onMove = (e: PtrEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    setAngle(norm(d.a - (e.clientX - d.x) * 0.6))
  }

  const onUp = (e: PtrEvent<HTMLDivElement>) => {
    if (!drag.current) return
    drag.current = null
    setLive(false)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const onKey = (e: KbdEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      step(-1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      step(1)
    }
  }

  /* Nine archive pieces were never shot, so there is no turn to drive.
     The field stands on its own and the rotation controls step aside
     rather than pretending to move something. Every hook above has
     already run, so this early return is safe. */
  if (!isShot(product.id)) {
    return (
      <div className="af-viewer">
        <div className="af-viewer__stage af-viewer__stage--still">
          <Shot product={product} tone="plate" className="af-viewer__svg" />
        </div>
        <p className="num af-viewer__hint">NOT SHOT FOR THE CAMPAIGN</p>
      </div>
    )
  }

  return (
    <div className="af-viewer">
      <div
        className={`af-viewer__stage${live ? ' is-live' : ''}`}
        role="slider"
        tabIndex={0}
        aria-label="Rotate product"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(norm(angle))}
        aria-valuetext={deg(angle)}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
      >
        <Shot product={product} angle={angle} tone="plate" className="af-viewer__svg" />
      </div>

      <div className="af-viewer__bar">
        <button
          type="button"
          className="af-viewer__arrow"
          onClick={() => step(-1)}
          aria-label="Rotate to previous angle"
        >
          <span aria-hidden="true">&#8592;</span>
        </button>
        <span className="af-viewer__angle">{deg(angle)}</span>
        <button
          type="button"
          className="af-viewer__arrow"
          onClick={() => step(1)}
          aria-label="Rotate to next angle"
        >
          <span aria-hidden="true">&#8594;</span>
        </button>
      </div>

      <div className="af-viewer__presets">
        {VIEWS.map((v) => (
          <button
            key={v.label}
            type="button"
            className={`af-preset${near(angle, v.a) ? ' is-on' : ''}`}
            onClick={() => tweenTo(v.a)}
          >
            <span className="af-preset__dot" aria-hidden="true" />
            {v.label}
          </button>
        ))}
      </div>

      <p className="num af-viewer__hint">DRAG TO ROTATE</p>
    </div>
  )
}

/* =============== 3b / product detail =============== */

function DetailBody({ product }: { product: Product }) {
  const cart = useCart()
  const ui = useUi()
  const [size, setSize] = useState(defaultSize(product))
  const [qty, setQty] = useState(1)
  const single = product.sizes.length < 2
  const kin = related(product, 3)

  /* the detail surface is opaque and sits above the drawer, so the detail
     has to step aside — otherwise the bag opens behind it and the add
     reads as if nothing happened */
  const add = () => {
    cart.add(product.id, size, qty)
    ui.closeDetail()
    cart.setOpen(true)
  }

  return (
    <div className="af-detail__inner">
      <div className="af-detail__left">
        <Viewer product={product} />
      </div>

      <div className="af-detail__info">
        <p className="label af-detail__eyebrow">
          {CATEGORY_LABEL[product.category]} / {product.drop}
        </p>
        <h2 className="display d-md af-detail__name">{product.name}</h2>
        <p className="af-detail__price">{usd(product.price)}</p>
        <p className="body-copy af-detail__blurb">{product.blurb}</p>

        <dl className="af-spec">
          {specRows(product).map(([k, v]) => (
            <div className="af-spec__row" key={k}>
              <dt className="label af-spec__k">{k}</dt>
              <dd className="af-spec__v">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="af-field">
          <p className="label af-field__label">SIZE</p>
          {single ? (
            <p className="af-size af-size--static">{product.sizes[0]}</p>
          ) : (
            <div className="af-sizes">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`af-size${s === size ? ' is-on' : ''}`}
                  aria-pressed={s === size}
                  onClick={() => setSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="af-field">
          <p className="label af-field__label">QUANTITY</p>
          <Stepper
            qty={qty}
            min={1}
            label={product.name}
            onChange={(n) => setQty(Math.max(1, Math.min(9, n)))}
          />
        </div>

        <div className="af-detail__actions">
          <button type="button" className="btn btn--solid af-detail__add" onClick={add}>
            <span>ADD TO CART / {usd(product.price * qty)}</span>
          </button>
          <button type="button" className="btn" onClick={() => ui.closeDetail()}>
            <span>BACK</span>
          </button>
        </div>

        <p className="num af-detail__note">{product.note}</p>
      </div>

      <section className="af-related" aria-label="Related pieces">
        <div className="af-related__head">
          <p className="label">RELATED</p>
          <p className="num">{pad2(kin.length)}</p>
        </div>
        <ul className="af-related__grid">
          {kin.map((o) => (
            <li key={o.id}>
              <button
                type="button"
                className="af-related__card"
                onClick={() => ui.openDetail(o.id)}
              >
                <span className={shapeClass('af-related__art', o.id)}>
                  <Shot product={o} angle={22} tone="plate" className="af-related__svg" />
                </span>
                <span className="af-related__name">{o.name}</span>
                <span className="af-related__price">{usd(o.price)}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function ProductDetail() {
  const ui = useUi()
  const live = ui.detail ? byId(ui.detail) : undefined
  /* keep the last object mounted so the close transition has something
     to fade out — the panel is inert once `is-open` is dropped. */
  const [shown, setShown] = useState<Product | undefined>(undefined)
  const open = live !== undefined
  /* the id is part of the key: choosing a RELATED piece swaps the body
     without closing the panel, and the button that was clicked stops
     existing — so the caret has to be re-seated on the new object */
  const panel = useFocusTrap<HTMLDivElement>(open, shown?.id)

  useEffect(() => {
    if (live) setShown(live)
  }, [live])

  /* the panel is the scroll container; a new object has to start at its
     own top rather than at the RELATED strip of the previous one */
  useEffect(() => {
    if (open && panel.current) panel.current.scrollTop = 0
  }, [open, shown?.id, panel])

  return (
    <div
      className={`af-detail${open ? ' is-open' : ''}`}
      aria-hidden={!open}
      role="dialog"
      aria-modal="true"
      aria-label={shown ? shown.name : 'Product'}
      tabIndex={-1}
      ref={panel}
    >
      <div className="af-detail__top">
        <p className="label">ARCHIVE / OBJECT</p>
        <button type="button" className="af-x" onClick={() => ui.closeDetail()}>
          CLOSE
        </button>
      </div>
      {shown ? <DetailBody key={shown.id} product={shown} /> : null}
    </div>
  )
}

/* ======================= 4 / TRIAL CHECKOUT ======================= */

function Checkout() {
  const cart = useCart()
  const ui = useUi()
  const panel = useFocusTrap<HTMLDivElement>(ui.checkout)
  const empty = cart.lines.length === 0
  const launch = Math.round(cart.subtotal * 0.9)

  const backToBag = () => {
    ui.setCheckout(false)
    cart.setOpen(true)
  }

  return (
    <div
      className={`af-checkout${ui.checkout ? ' is-open' : ''}`}
      aria-hidden={!ui.checkout}
      role="dialog"
      aria-modal="true"
      aria-label="Checkout"
      tabIndex={-1}
      ref={panel}
    >
      <div className="af-checkout__inner">
        <p className="label af-checkout__eyebrow">CHECKOUT / 00</p>
        <h2 className="display d-lg af-checkout__display">
          EASY THERE. WE&apos;RE STILL DRESSING THE FUTURE.
        </h2>
        <div className="af-checkout__copy">
          <p className="body-copy">
            This is a trial version of AFTERFORM. Real checkout isn&apos;t live yet.
          </p>
          <p className="body-copy">
            But if you made it this far, you clearly have taste. When AFTERFORM goes live,
            you&apos;ll get 10% OFF.
          </p>
        </div>

        <div className="af-code">
          <p className="label label--bone af-code__label">10% EARLY ACCESS DISCOUNT 💸</p>
          <p className="af-code__value">AF-EARLY-10</p>
          <p className="num af-code__note">KEEP IT. IT WILL STILL WORK ON DAY ONE.</p>
        </div>

        {empty ? (
          <p className="num af-checkout__none">
            THE BAG IS EMPTY / NOTHING RESERVED YET
          </p>
        ) : (
          <div className="af-recap">
            <p className="label af-recap__head">THE BAG</p>
            <ul className="af-recap__list">
              {cart.lines.map((l) => {
                const p = cart.resolve(l)
                if (!p) return null
                return (
                  <li className="af-recap__row" key={`${l.id}-${l.size}`}>
                    <span className="af-recap__name">{p.name}</span>
                    <span className="af-recap__meta">
                      {l.size} / &#215;{l.qty}
                    </span>
                    <span className="af-recap__cash">{usd(p.price * l.qty)}</span>
                  </li>
                )
              })}
            </ul>
            <div className="af-recap__totals">
              <div className="af-total">
                <span className="label">BAG TOTAL</span>
                <span className="af-total__v">{usd(cart.subtotal)}</span>
              </div>
              <div className="af-total af-total--launch">
                <span className="label label--oxide">AT LAUNCH</span>
                <span className="af-total__v">{usd(launch)}</span>
              </div>
            </div>
          </div>
        )}

        <div className="af-checkout__actions">
          <button type="button" className="btn" onClick={() => ui.setCheckout(false)}>
            <span>KEEP LOOKING</span>
          </button>
          <button type="button" className="btn btn--solid" onClick={backToBag}>
            <span>BACK TO BAG</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export function Overlays() {
  return (
    <>
      <CartDrawer />
      <SearchOverlay />
      <ProductDetail />
      <Checkout />
    </>
  )
}
