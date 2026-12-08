import { lazy, Suspense } from "react"
import { Route, Routes } from "react-router-dom"
import { Layout } from "./components/layout/Layout.tsx"

const Home = lazy(() => import("./pages/Home.tsx"))
const Gallery = lazy(() => import("./pages/Gallery.tsx"))
const Shop = lazy(() => import("./pages/Shop.tsx"))
const Product = lazy(() => import("./pages/Product.tsx"))
const Occasion = lazy(() => import("./pages/Occasion.tsx"))
const SpecialEdition = lazy(() => import("./pages/SpecialEdition.tsx"))
const About = lazy(() => import("./pages/About.tsx"))
const Contact = lazy(() => import("./pages/Contact.tsx"))
const Policy = lazy(() => import("./pages/Policy.tsx"))
const Confirmation = lazy(() => import("./pages/Confirmation.tsx"))
const NotFound = lazy(() => import("./pages/NotFound.tsx"))
const Admin = lazy(() => import("./pages/Admin.tsx"))

export function AppRoutes() {
  return (
    <Suspense fallback={<div className="grid min-h-svh place-items-center font-serif text-2xl text-emerald-700">Harish Collection</div>}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="shop" element={<Shop />} />
          <Route path="shop/:id" element={<Product />} />
          <Route path="occasions/:slug" element={<Occasion />} />
          <Route path="special/:edition" element={<SpecialEdition />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="policies/:slug" element={<Policy />} />
          <Route path="order/confirmation" element={<Confirmation />} />
          <Route path="admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
