import { useSearchParams } from "react-router-dom"
import { ContactFlow } from "../components/contact/ContactFlow.tsx"
import { PageHeader } from "../components/ui/PageHeader.tsx"
import { Seo } from "../components/ui/Seo.tsx"
import { useSiteCatalog } from "../components/site-catalog.tsx"
import { interestsFor, isEnquiryOccasion } from "../lib/enquiry.ts"

export default function Contact() {
  const { products } = useSiteCatalog()
  const [params] = useSearchParams()
  const occasion = params.get("occasion") ?? ""
  const interest = params.get("interest") ?? ""
  const validOccasion = isEnquiryOccasion(occasion) ? occasion : undefined
  const interests = validOccasion && interestsFor(validOccasion, products).includes(interest) ? [interest] : []
  return (
    <>
      <Seo title="Get in touch" description="Choose a gift, leave your number, and continue on WhatsApp." path="/contact" />
      <PageHeader eyebrow="Get in touch" title="Tell us what you have in mind." body="Three taps, then your number. No message to write." />
      <div className="mx-auto max-w-6xl px-5 pb-20">
        <ContactFlow preset={validOccasion ? { occasion: validOccasion, interests } : undefined} />
      </div>
    </>
  )
}
