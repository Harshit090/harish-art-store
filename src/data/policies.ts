export const policies: { slug: string; title: string; paragraphs: string[] }[] = [
  {
    slug: "shipping",
    title: "Shipping",
    paragraphs: [
      "This page is a draft so Razorpay can review the store. Confirm the areas and charges with the studio before going live.",
      "Made-to-order gifts are packed in Jaipur and sent after you approve the preview. Ready-made items, once prices are published, ship after payment.",
      "We'll share the delivery area and any shipping charge on WhatsApp before we take payment.",
    ],
  },
  {
    slug: "returns",
    title: "Returns and refunds",
    paragraphs: [
      "Custom gifts are made for one person, so they can't be returned once printing has started, unless we made a mistake.",
      "If something arrives damaged, message us on WhatsApp within 48 hours with a photo and we'll replace it or refund it.",
      "Ready-made items paid through Razorpay can be refunded before they ship. After that, the damaged-item rule above applies.",
    ],
  },
  {
    slug: "privacy",
    title: "Privacy",
    paragraphs: [
      "Harish Collection, C-43 Sudershanpura Industrial Area Main Road, 22 Godam, Jaipur, collects the phone number you enter so we can reply on WhatsApp about the gift you asked for.",
      "If you pay online, Razorpay processes the payment. We store the order id, the product, and the shipping address you typed so we can pack it.",
      "We don't sell this information. Write to Hr.kumar231996@gmail.com to ask what we hold about you.",
    ],
  },
  {
    slug: "terms",
    title: "Terms",
    paragraphs: [
      "Orders are an offer to buy from Harish Collection in Jaipur. A custom gift is confirmed only after we agree the design and the price on WhatsApp.",
      "Ready-made checkout uses the price stored on our server. A price typed in the browser is ignored.",
      "Marvel and DC names in the special-edition list are trademarks of their owners. Those products are not for sale until the studio confirms it has a licence.",
    ],
  },
]

export function policyBySlug(slug: string) {
  return policies.find((item) => item.slug === slug)
}
