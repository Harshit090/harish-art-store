import type { CartLine } from "./cart.ts"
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

export function cartWhatsAppText(lines: CartLine[]) {
  const rows = lines.map((line) => {
    const variant = line.variantLabel ? ` (${line.variantLabel})` : ""
    return `• ${line.name}${variant} × ${line.qty}`
  })
  return ["Hello Harish Collection, I'd like to order:", ...rows, "", "Please confirm availability and total."].join("\n")
}
