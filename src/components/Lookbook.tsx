import { useRef } from 'react'
import { Plate } from '../art/Shot'
import { PLATE } from '../lib/media'
import { useUi } from '../lib/ui'
import { gsap, motionScale, prefersReduced, useGsap } from '../lib/motion'
import { need, usd } from '../lib/products'

/* ============================================================
   Lookbook — a campaign spread. The frames drift at different
   speeds so the page reads as depth rather than a grid.

   Every frame here is the campaign photograph, cropped: the hero
   is the whole figure, the three look frames are editorial 3:4 cuts,
   and the two detail buttons are 5:4 cuts sitting on the piece
   they open. Nothing on this page is drawn.
   ============================================================ */

const TEE = need('graphic-tee')
const SHOE = need('flame-sneaker')

/** selector → travel in percent of the element's own height */
const DRIFT: Array<[string, number]> = [
  ['.sh-look__hero', -5],
  ['.sh-look__f--a', -16],
  ['.sh-look__f--b', 12],
  ['.sh-look__f--c', -20],
  ['.sh-look__c--a', 14],
  ['.sh-look__c--b', -12],
  ['.sh-look__type--a', -26],
  ['.sh-look__type--b', 18],
]

export function Lookbook() {
  const root = useRef<HTMLElement | null>(null)
  const ui = useUi()

  useGsap(() => {
    const el = root.current
    if (!el) return
    if (prefersReduced()) return
    const m = motionScale()
    if (m === 0) return
    const q = gsap.utils.selector(el)

    const ctx = gsap.context(() => {
      DRIFT.forEach(([sel, travel]) => {
        gsap.to(q(sel), {
          yPercent: travel * m,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        })
      })
    }, el)

    return () => ctx.revert()
  }, [])

  return (
    <section className="sh-look shell" id="lookbook" ref={root}>
      <header className="section-head">
        <p className="label label--oxide">03 / LOOKBOOK</p>
        <span className="num">LOOK 01 — 04</span>
      </header>

      <h2 className="display d-lg sh-look__title">WORN IN FULL</h2>

      <div className="sh-look__stage">
        <p className="sh-look__type sh-look__type--a" aria-hidden="true">
          FORMED FOR
        </p>
        <p className="sh-look__type sh-look__type--b" aria-hidden="true">
          MOVEMENT
        </p>

        <div className="sh-look__grid">
          <figure className="sh-look__hero">
            <div className="sh-look__hero-art">
              <Plate
                crop={PLATE.full}
                fit="slice"
                label="Look 01 — AFTERFORM Drop 01 worn in full"
              />
            </div>
            <figcaption className="sh-look__cap">
              <span className="num">LOOK 01 / FULL FORM</span>
              <span className="num">OBJECT / 001</span>
            </figcaption>
          </figure>

          <figure className="sh-look__f sh-look__f--a">
            <div className="sh-look__f-art">
              <Plate crop={PLATE.torso} tone="char" label="Look 02 — the tee worn, shot square" />
            </div>
            <figcaption className="num">LOOK 02 / STRUCTURE</figcaption>
          </figure>

          <button
            type="button"
            className="sh-look__crop sh-look__c--a"
            onClick={() => ui.openDetail(TEE.id)}
            aria-label={`View ${TEE.name} — ${usd(TEE.price)}`}
          >
            <span className="sh-look__crop-art">
              <Plate crop={PLATE.chest} label={`${TEE.name} worn — chest`} />
            </span>
            <span className="sh-look__crop-cap">
              <span className="num">DETAIL / CHEST STRIKE</span>
              <span className="num">{usd(TEE.price)}</span>
            </span>
          </button>

          <figure className="sh-look__f sh-look__f--b">
            <div className="sh-look__f-art">
              <Plate crop={PLATE.stance} tone="char" label="Look 03 — the full stance, off frame" />
            </div>
            <figcaption className="num">LOOK 03 / OFF FRAME</figcaption>
          </figure>

          <figure className="sh-look__f sh-look__f--c">
            <div className="sh-look__f-art">
              <Plate crop={PLATE.legs} tone="char" label="Look 04 — the bottom and the sneaker" />
            </div>
            <figcaption className="num">LOOK 04 / MUMBAI</figcaption>
          </figure>

          <button
            type="button"
            className="sh-look__crop sh-look__c--b"
            onClick={() => ui.openDetail(SHOE.id)}
            aria-label={`View ${SHOE.name} — ${usd(SHOE.price)}`}
          >
            <span className="sh-look__crop-art">
              <Plate crop={PLATE.feet} label={`${SHOE.name} worn — quarter`} />
            </span>
            <span className="sh-look__crop-cap">
              <span className="num">DETAIL / QUARTER FLAME</span>
              <span className="num">{usd(SHOE.price)}</span>
            </span>
          </button>

          <div className="sh-look__note">
            <p className="serif-note">
              Shot at the end of the day, when the clothes had already been moved in.
            </p>
            <div className="sh-look__note-row">
              <span className="num">MUMBAI</span>
              <span className="num">DROP 01 / 2026</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
