import { useEffect, useRef, useState } from 'react'
import { useCart } from '../lib/cart'
import { useUi } from '../lib/ui'
import { useFocusTrap, useMedia } from '../lib/hooks'
import { scrollToId } from '../lib/motion'

const LINKS: { label: string; id: string }[] = [
  { label: 'SHOP', id: 'shop' },
  { label: 'COLLECTION', id: 'collection' },
  { label: 'LOOKBOOK', id: 'lookbook' },
  { label: 'STORY', id: 'story' },
]

export function Nav() {
  const cart = useCart()
  const ui = useUi()
  const [lifted, setLifted] = useState(false)
  const [hidden, setHidden] = useState(false)
  const last = useRef(0)
  const { narrow } = useMedia()
  /* the panel covers the page while it is open, so the keyboard belongs to
     it; closing hands focus back to the burger that opened it */
  const menuBox = useFocusTrap<HTMLDivElement>(ui.menu)

  /* the burger is the only way in and it disappears above 860px — leaving
     the panel open across that line would strand it with no toggle */
  useEffect(() => {
    if (!narrow && ui.menu) ui.setMenu(false)
  }, [narrow, ui])

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      setLifted(y > 40)
      setHidden(y > 520 && y > last.current + 4)
      last.current = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const go = (id: string) => {
    ui.setMenu(false)
    scrollToId(id)
  }

  return (
    <>
      <header className={`nav${lifted ? ' is-lifted' : ''}${hidden && !ui.menu ? ' is-hidden' : ''}`}>
        <button className="nav__mark" onClick={() => scrollToId('top')} aria-label="AFTERFORM — top">
          AFTERFORM
        </button>

        <nav className="nav__links" aria-label="Primary">
          {LINKS.map((l) => (
            <button key={l.id} className="nav__link" onClick={() => go(l.id)}>
              {l.label}
            </button>
          ))}
        </nav>

        <div className="nav__end">
          <button className="nav__link nav__link--util" onClick={() => ui.setSearch(true)}>
            SEARCH
          </button>
          <button className="nav__cart" onClick={() => cart.setOpen(true)}>
            CART<span className="nav__count">{String(cart.count).padStart(2, '0')}</span>
          </button>
          <button
            className={`burger${ui.menu ? ' is-open' : ''}`}
            onClick={() => ui.setMenu(!ui.menu)}
            aria-label={ui.menu ? 'Close menu' : 'Open menu'}
            aria-expanded={ui.menu}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div
        className={`menu${ui.menu ? ' is-open' : ''}`}
        aria-hidden={!ui.menu}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        ref={menuBox}
      >
        <div className="menu__inner">
          <div className="menu__top">
            <p className="label menu__eyebrow">DROP 01 / 2026</p>
            {/* the burger sits outside the panel, so without this the
                keyboard has no way out of an aria-modal surface */}
            <button
              type="button"
              className="label label--bone menu__close"
              onClick={() => ui.setMenu(false)}
            >
              CLOSE
            </button>
          </div>
          {LINKS.map((l, i) => (
            <button
              key={l.id}
              className="menu__link display d-md"
              style={{ transitionDelay: `${0.06 * i + 0.08}s` }}
              onClick={() => go(l.id)}
            >
              {l.label}
            </button>
          ))}
          <div className="menu__foot">
            <button className="label label--bone" onClick={() => { ui.setMenu(false); ui.setSearch(true) }}>
              SEARCH
            </button>
            <button className="label label--bone" onClick={() => { ui.setMenu(false); cart.setOpen(true) }}>
              CART / {String(cart.count).padStart(2, '0')}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
