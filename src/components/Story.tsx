import { useReveal } from '../lib/hooks'

/* ============================================================
   Story — the manifesto. Short on purpose.
   ============================================================ */

const PILLARS: Array<{ word: string; gloss: string }> = [
  { word: 'IDENTITY', gloss: 'A piece finishes forming once somebody chooses it.' },
  { word: 'MOVEMENT', gloss: 'Drafted for the walk, not the hanger.' },
  { word: 'FORM', gloss: 'Structure held until the body argues with it.' },
  { word: 'MEMORY', gloss: 'Every fade is a record of where it has been.' },
]

export function Story() {
  const lede = useReveal<HTMLDivElement>()
  const quote = useReveal<HTMLDivElement>()
  const pillars = useReveal<HTMLDivElement>()
  const close = useReveal<HTMLDivElement>()

  return (
    <section className="sh-story shell" id="story">
      <header className="section-head">
        <p className="label label--oxide">04 / STORY</p>
        <span className="num">MUMBAI — EST. 2026</span>
      </header>

      <div
        className={`sh-story__lede sh-rise${lede.shown ? ' is-in' : ''}`}
        ref={lede.ref}
      >
        <h2 className="display d-lg sh-story__title">
          WHAT IS
          <br />
          LEFT OVER
        </h2>
        <div className="sh-story__copy">
          <p className="body-copy">
            AFTERFORM begins after the fact. After the cut, after the season, after the garment
            has already been worn by somebody else.
          </p>
          <p className="body-copy">
            We work from remains — deadstock, offcuts, bodies sourced already faded. The city
            supplies the rest.
          </p>
          <p className="body-copy">
            Nothing is corrected. A seam that runs off-centre stays off-centre; it is the only
            proof the piece was made by a person.
          </p>
        </div>
      </div>

      <div className={`sh-story__quote sh-rise${quote.shown ? ' is-in' : ''}`} ref={quote.ref}>
        <p className="serif-note">
          Clothing does not give you an identity. It waits, quietly, until you have one.
        </p>
        <span className="num">AFTERFORM — DROP 01 STATEMENT</span>
      </div>

      <div className={`sh-story__pillars sh-rise${pillars.shown ? ' is-in' : ''}`} ref={pillars.ref}>
        {PILLARS.map((p, i) => (
          <article className="sh-pillar" key={p.word}>
            <span className="num sh-pillar__idx">{`0${i + 1}`}</span>
            <h3 className="display d-md sh-pillar__word">{p.word}</h3>
            <p className="sh-pillar__gloss">{p.gloss}</p>
          </article>
        ))}
      </div>

      <div className={`sh-story__close sh-rise${close.shown ? ' is-in' : ''}`} ref={close.ref}>
        <p className="body-copy">
          Wear it until it stops being ours. That is the whole instruction.
        </p>
        <span className="num">WEAR WHAT REMAINS.</span>
      </div>
    </section>
  )
}
