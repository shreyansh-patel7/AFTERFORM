import { useState, type MouseEvent } from 'react'
import Shot from '../art/Shot'
import { shapeClass } from '../lib/media'
import { useCart } from '../lib/cart'
import { useUi } from '../lib/ui'
import { useMedia } from '../lib/hooks'
import { CATEGORY_LABEL, defaultSize, usd, type Product } from '../lib/products'

/* ============================================================
   ProductCard — a plate in the archive, not a shop tile.
   The photograph turns a few degrees on approach; everything
   else stays still.
   ============================================================ */

const two = (n: number) => (n < 10 ? `0${n}` : `${n}`)

export interface ProductCardProps {
  product: Product
  index?: number
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
  const ui = useUi()
  const cart = useCart()
  const { narrow } = useMedia()
  const [live, setLive] = useState(false)

  const size = defaultSize(product)
  const turned = live && !narrow
  const price = usd(product.price)
  /* the frame follows the photograph. Each kit has its own proportion —
     tee 0.80, bottom 0.50, sneaker and sunglasses 2.38, cap 1.43 — and the
     plate is `meet` inside the frame, so a single house aspect letterboxed
     the wide and tall pieces into a fraction of their own card. */
  const art = shapeClass('sh-card__art', product.id)

  const onAdd = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    cart.add(product.id, size)
    cart.setOpen(true)
  }

  return (
    <article
      className={`sh-card${live ? ' is-live' : ''}${turned ? ' is-turned' : ''}`}
      onMouseEnter={() => setLive(true)}
      onMouseLeave={() => setLive(false)}
    >
      <div className="sh-card__frame">
        <span className="sh-card__idx num">{two(index + 1)}</span>
        <span className="sh-card__cat label">{CATEGORY_LABEL[product.category]}</span>

        <div className={art}>
          <Shot product={product} angle={turned ? 32 : 6} tone="plate" />
        </div>

        <span className="sh-card__reveal" aria-hidden="true">
          <span className="sh-card__reveal-in label label--oxide">VIEW PIECE</span>
        </span>
      </div>

      <button
        type="button"
        className="sh-card__hit"
        aria-label={`View ${product.name} — ${price}`}
        onClick={() => ui.openDetail(product.id)}
        onFocus={() => setLive(true)}
        onBlur={() => setLive(false)}
      />

      <div className="sh-card__meta">
        <h3 className="sh-card__name">{product.name}</h3>
        <span className="sh-card__price">{price}</span>
      </div>

      <p className="sh-card__note">{product.note}</p>

      <div className="sh-card__foot">
        <span className="num sh-card__fit">{product.fit}</span>
        <button
          type="button"
          className="sh-card__add"
          aria-label={`Add ${product.name}, size ${size}, to the bag`}
          onClick={onAdd}
        >
          <span>ADD</span>
          <span className="sh-card__size" aria-hidden="true">
            {size}
          </span>
        </button>
      </div>
    </article>
  )
}
