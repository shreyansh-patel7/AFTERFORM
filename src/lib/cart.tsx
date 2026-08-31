import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { PRODUCTS, byId, type Product } from './products'

export interface Line {
  id: string
  size: string
  qty: number
}

interface Store {
  lines: Line[]
  count: number
  subtotal: number
  open: boolean
  lastAdded: string | null
  setOpen: (v: boolean) => void
  add: (id: string, size: string, qty?: number) => void
  setQty: (id: string, size: string, qty: number) => void
  remove: (id: string, size: string) => void
  clear: () => void
  resolve: (l: Line) => Product | undefined
}

const KEY = 'afterform.cart.v1'
const Ctx = createContext<Store | null>(null)

function read(): Line[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (l: unknown): l is Line =>
          !!l &&
          typeof (l as Line).id === 'string' &&
          typeof (l as Line).size === 'string' &&
          Number.isFinite((l as Line).qty),
      )
      .filter((l) => PRODUCTS.some((p) => p.id === l.id))
      .map((l) => ({ id: l.id, size: l.size, qty: Math.min(9, Math.max(1, Math.round(l.qty))) }))
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>(() => (typeof window === 'undefined' ? [] : read()))
  const [open, setOpen] = useState(false)
  const [lastAdded, setLastAdded] = useState<string | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines))
    } catch {
      /* storage unavailable — cart still works for the session */
    }
  }, [lines])

  const add = useCallback((id: string, size: string, qty = 1) => {
    setLines((prev) => {
      const hit = prev.find((l) => l.id === id && l.size === size)
      if (hit) {
        return prev.map((l) =>
          l === hit ? { ...l, qty: Math.min(9, l.qty + qty) } : l,
        )
      }
      return [...prev, { id, size, qty: Math.min(9, qty) }]
    })
    setLastAdded(id + size + Date.now())
  }, [])

  const setQty = useCallback((id: string, size: string, qty: number) => {
    setLines((prev) =>
      qty <= 0
        ? prev.filter((l) => !(l.id === id && l.size === size))
        : prev.map((l) => (l.id === id && l.size === size ? { ...l, qty: Math.min(9, qty) } : l)),
    )
  }, [])

  const remove = useCallback((id: string, size: string) => {
    setLines((prev) => prev.filter((l) => !(l.id === id && l.size === size)))
  }, [])

  const value = useMemo<Store>(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0)
    const subtotal = lines.reduce((n, l) => n + (byId(l.id)?.price ?? 0) * l.qty, 0)
    return {
      lines,
      count,
      subtotal,
      open,
      lastAdded,
      setOpen,
      add,
      setQty,
      remove,
      clear: () => setLines([]),
      resolve: (l: Line) => byId(l.id),
    }
  }, [lines, open, lastAdded, add, setQty, remove])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useCart must be used inside CartProvider')
  return c
}
