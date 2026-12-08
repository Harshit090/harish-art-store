import { site } from "../data/site.ts"

export function enquiryText(enquiry: {
  phone: string
  occasion: string
  interests: string[]
  budget: string
  timeline: string
  variant: string
}) {
  return [
    "Hello Harish Collection,",
    `I'm looking for: ${enquiry.occasion}`,
    enquiry.interests.length ? `Interested in: ${enquiry.interests.join(", ")}` : "",
    enquiry.variant ? `Option: ${enquiry.variant}` : "",
    enquiry.budget ? `Budget: ${enquiry.budget}` : "",
    enquiry.timeline ? `Needed by: ${enquiry.timeline}` : "",
    `My number: +91 ${enquiry.phone}`,
  ]
    .filter((line) => line.length > 0)
    .join("\n")
}

export function whatsappHref(text: string) {
  return `https://wa.me/${site.whatsappE164}?text=${encodeURIComponent(text)}`
}
