import { Link } from "react-router-dom"
import { site } from "../data/site.ts"
import { PageHeader } from "../components/ui/PageHeader.tsx"
import { Seo } from "../components/ui/Seo.tsx"

export default function About() {
  return (
    <>
      <Seo
        title="About"
        description="Harish Art Store and Harish Collection, a custom gift studio in Jaipur."
        path="/about"
      />
      <PageHeader
        eyebrow="Jaipur"
        title="A studio for gifts that feel considered."
        body="Harish Art Store is the name on the door. Harish Collection is the name on the work. Both stay until the studio picks one."
      />
      <div className="mx-auto max-w-6xl px-5 pb-20 text-lg text-muted">
        <p className="max-w-2xl">
          The longer story of the maker is still with the client, so this page doesn't invent one. The shop is at {site.address}. Custom frames, hampers, and the rest of the list are made to order, then confirmed on WhatsApp before anything is printed.
        </p>
        <p className="mt-6 max-w-2xl text-base">
          Studio team:{" "}
          <Link to="/admin" className="text-ink underline underline-offset-4">
            manage homepage and gallery photos
          </Link>
          .
        </p>
      </div>
    </>
  )
}
