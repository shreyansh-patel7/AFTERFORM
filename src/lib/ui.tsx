import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useCart } from './cart'
import type { ShopFilter } from './products'

interface Ui {
  menu: boolean
  setMenu: (v: boolean) => void
  search: boolean
  setSearch: (v: boolean) => void
  detail: string | null
  openDetail: (id: string) => void
  closeDetail: () => void
  checkout: boolean
  setCheckout: (v: boolean) => void
  /** which family the Shop grid is showing — shared so Collection can set it */
  shopFilter: ShopFilter
  setShopFilter: (f: ShopFilter) => void
  anyOverlay: boolean
}

const Ctx = createContext<Ui | null>(null)

export function UiProvider({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false)
  const [search, setSearch] = useState(false)
  const [detail, setDetail] = useState<string | null>(null)
  const [checkout, setCheckout] = useState(false)
  const [shopFilter, setShopFilter] = useState<ShopFilter>('ALL')
  const cart = useCart()

  const anyOverlay = menu || search || detail !== null || checkout || cart.open

  /* One place owns the scroll lock so overlays can never fight over it. */
  useEffect(() => {
    const cls = 'scroll-lock'
    if (anyOverlay) document.documentElement.classList.add(cls)
    else document.documentElement.classList.remove(cls)
    return () => document.documentElement.classList.remove(cls)
  }, [anyOverlay])

  useEffect(() => {
    if (!anyOverlay) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (checkout) setCheckout(false)
      else if (detail) setDetail(null)
      else if (search) setSearch(false)
      else if (cart.open) cart.setOpen(false)
      else if (menu) setMenu(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [anyOverlay, detail, search, menu, checkout, cart])

  const value = useMemo<Ui>(
    () => ({
      menu,
      setMenu,
      search,
      setSearch,
      detail,
      openDetail: (id: string) => {
        setSearch(false)
        setMenu(false)
        setCheckout(false)
        setDetail(id)
      },
      closeDetail: () => setDetail(null),
      checkout,
      setCheckout,
      shopFilter,
      setShopFilter,
      anyOverlay,
    }),
    [menu, search, detail, checkout, shopFilter, anyOverlay],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useUi() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useUi must be used inside UiProvider')
  return c
}
