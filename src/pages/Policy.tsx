import { Link, useParams } from "react-router-dom"
import { policyBySlug } from "../data/policies.ts"
import { PageHeader } from "../components/ui/PageHeader.tsx"
import { Seo } from "../components/ui/Seo.tsx"

export default function Policy() {
  const { slug = "" } = useParams()
  const policy = policyBySlug(slug)
  if (!policy) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-20">
        <h1 className="font-serif text-5xl">That page isn't here.</h1>
        <Link to="/" className="mt-6 inline-flex underline">
          Home
        </Link>
      </div>
    )
  }
  return (
    <>
      <Seo title={policy.title} description={policy.paragraphs[0]} path={`/policies/${policy.slug}`} />
      <PageHeader eyebrow="Draft" title={policy.title} />
      <div className="mx-auto grid max-w-3xl gap-4 px-5 pb-20 text-lg">
        {policy.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </>
  )
}
