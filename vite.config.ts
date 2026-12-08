import { writeFileSync } from "node:fs"
import react from "@vitejs/plugin-react"
import type { Plugin } from "vite"
import { defineConfig } from "vite"
import { handleMedia } from "./server/media-dev.ts"
import { products } from "./src/data/products.ts"
import { site } from "./src/data/site.ts"

function mediaDev(): Plugin {
  return {
    name: "media-dev",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        handleMedia(req, res)
          .then((handled) => {
            if (!handled) next()
          })
          .catch(() => {
            if (res.headersSent) return
            res.statusCode = 500
            res.setHeader("content-type", "application/json; charset=utf-8")
            res.end(JSON.stringify({ error: "Could not save the image." }))
          })
      })
    },
  }
}

const paths = [
  "/",
  "/gallery",
  "/shop",
  "/about",
  "/contact",
  "/occasions/weddings",
  "/occasions/birthdays",
  "/occasions/festivals",
  "/occasions/celebrations",
  "/occasions/special-editions",
  "/special/marvel",
  "/special/dc",
  "/policies/shipping",
  "/policies/returns",
  "/policies/privacy",
  "/policies/terms",
  ...products.filter((product) => !product.testCheckout).map((product) => `/shop/${product.id}`),
]

const urls = paths.map((path) => `<url><loc>${site.url}${path}</loc></url>`).join("")
writeFileSync(
  new URL("./public/sitemap.xml", import.meta.url),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`,
)

export default defineConfig({
  plugins: [mediaDev(), react()],
})
