import { Helmet } from "react-helmet-async"
import { site } from "../../data/site.ts"
import { useBrowsePanelLive } from "../layout/browse-panel.tsx"

export function Seo({
  title,
  description,
  path,
  jsonLd,
}: {
  title: string
  description: string
  path: string
  jsonLd?: unknown
}) {
  const live = useBrowsePanelLive()
  if (!live) return null

  const full = path === "/" ? title : `${title} · ${site.collection}`
  const url = `${site.url}${path}`
  return (
    <Helmet>
      <title>{full}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={full} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:type" content="website" />
      {jsonLd ? <script type="application/ld+json">{JSON.stringify(jsonLd)}</script> : null}
    </Helmet>
  )
}
