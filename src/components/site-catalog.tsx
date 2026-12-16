import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import type { CatalogProduct } from "../data/types.ts"

type State = {
  products: CatalogProduct[]
  loading: boolean
  error: string
  refresh: () => void
  productById: (id: string) => CatalogProduct | undefined
}

const Catalog = createContext<State>({
  products: [],
  loading: true,
  error: "",
  refresh: () => {},
  productById: () => undefined,
})

export function SiteCatalog({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<CatalogProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [tick, setTick] = useState(0)

  const refresh = useCallback(() => setTick((n) => n + 1), [])

  useEffect(() => {
    let gone = false
    setLoading(true)
    fetch("/api/products")
      .then(async (res) => {
        const text = await res.text()
        if (!res.ok) throw new Error("Could not load the catalogue.")
        try {
          return JSON.parse(text) as unknown
        } catch {
          throw new Error("Could not load the catalogue. Use npm run preview:prod or npm run pages for a local shop.")
        }
      })
      .then((data: unknown) => {
        if (gone) return
        if (!data || typeof data !== "object" || !("products" in data) || !Array.isArray((data as { products: unknown }).products)) {
          setProducts([])
          setError("")
          return
        }
        setProducts((data as { products: CatalogProduct[] }).products)
        setError("")
      })
      .catch((err: unknown) => {
        if (!gone) {
          setProducts([])
          setError(err instanceof Error ? err.message : "Could not load the catalogue.")
        }
      })
      .finally(() => {
        if (!gone) setLoading(false)
      })
    return () => {
      gone = true
    }
  }, [tick])

  const productById = useCallback((id: string) => products.find((item) => item.id === id), [products])

  const value = useMemo(
    () => ({ products, loading, error, refresh, productById }),
    [products, loading, error, refresh, productById],
  )

  return <Catalog.Provider value={value}>{children}</Catalog.Provider>
}

export function useSiteCatalog() {
  return useContext(Catalog)
}