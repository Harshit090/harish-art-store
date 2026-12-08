import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { HelmetProvider } from "react-helmet-async"
import { BrowserRouter } from "react-router-dom"
import App from "./App.tsx"
import "./styles/index.css"
import "lenis/dist/lenis.css"

const token = import.meta.env.VITE_CF_ANALYTICS_TOKEN
if (token) {
  const beacon = document.createElement("script")
  beacon.src = "https://static.cloudflareinsights.com/beacon.min.js"
  beacon.defer = true
  beacon.dataset.cfBeacon = JSON.stringify({ token })
  document.body.appendChild(beacon)
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>,
)
