import { lazy, Suspense } from "react"
import { Route, Routes } from "react-router-dom"
import { AdminStudioShell } from "./components/admin/AdminStudioShell.tsx"
import { ImageEditLayout } from "./components/admin/ImageEditContext.tsx"
import { BrowseSite } from "./components/layout/BrowseSite.tsx"
import { Layout } from "./components/layout/Layout.tsx"

const Home = lazy(() => import("./pages/Home.tsx"))
const Gallery = lazy(() => import("./pages/Gallery.tsx"))
const Product = lazy(() => import("./pages/Product.tsx"))
const Occasion = lazy(() => import("./pages/Occasion.tsx"))
const SpecialEdition = lazy(() => import("./pages/SpecialEdition.tsx"))
const About = lazy(() => import("./pages/About.tsx"))
const Contact = lazy(() => import("./pages/Contact.tsx"))
const Policy = lazy(() => import("./pages/Policy.tsx"))
const Confirmation = lazy(() => import("./pages/Confirmation.tsx"))
const NotFound = lazy(() => import("./pages/NotFound.tsx"))
const Admin = lazy(() => import("./pages/Admin.tsx"))
const AdminStudioHub = lazy(() => import("./pages/AdminStudioHub.tsx"))
const AdminStudioProducts = lazy(() => import("./pages/AdminStudioProducts.tsx"))

export function AppRoutes() {
  return (
    <Suspense fallback={<div className="grid min-h-svh place-items-center font-serif text-2xl text-emerald-700">Harish Collection</div>}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<BrowseSite />} />
          <Route path="gallery" element={<BrowseSite />} />
          <Route path="shop" element={<BrowseSite />} />
          <Route path="shop/:id" element={<Product />} />
          <Route path="occasions/:slug" element={<Occasion />} />
          <Route path="special/:edition" element={<SpecialEdition />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="policies/:slug" element={<Policy />} />
          <Route path="order/confirmation" element={<Confirmation />} />
          <Route path="admin" element={<Admin />} />
          <Route path="admin/studio" element={<AdminStudioShell />}>
            <Route index element={<AdminStudioHub />} />
            <Route element={<ImageEditLayout />}>
              <Route path="home" element={<Home />} />
              <Route path="gallery" element={<Gallery />} />
            </Route>
            <Route path="products" element={<AdminStudioProducts />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  )
}