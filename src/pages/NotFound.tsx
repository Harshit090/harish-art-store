import { Link } from "react-router-dom"
import { Seo } from "../components/ui/Seo.tsx"

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" description="That page isn't on the Harish Collection site." path="/404" />
      <div className="mx-auto max-w-6xl px-5 py-20">
        <h1 className="font-serif text-5xl">That page isn't here.</h1>
        <Link to="/" className="mt-6 inline-flex underline">
          Back home
        </Link>
      </div>
    </>
  )
}
