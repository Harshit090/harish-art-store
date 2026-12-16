import { asGalleryItem } from "../lib/catalog-helpers.ts"
import { useSiteCatalog } from "../components/site-catalog.tsx"
import { site } from "../data/site.ts"
import { howItWorks, occasionStory } from "../data/stories.ts"
import { testimonials } from "../data/home.ts"
import { imageSlots } from "../data/slots.ts"
import { ContactFlow } from "../components/contact/ContactFlow.tsx"
import { HorizontalRail } from "../components/gallery/HorizontalRail.tsx"
import { ScrollStory } from "../components/gallery/ScrollStory.tsx"
import { ContactInfo } from "../components/home/ContactInfo.tsx"
import { GiftCategories } from "../components/home/GiftCategories.tsx"
import { HomeSections } from "../components/home/HomeSections.tsx"
import { Hero } from "../components/home/Hero.tsx"
import { OccasionTiles } from "../components/home/OccasionTiles.tsx"
import { Placeholder } from "../components/ui/Placeholder.tsx"
import { Seo } from "../components/ui/Seo.tsx"

const description =
  "Custom photo frames, keychains, perfumes, and occasion gifts from Harish Collection in Jaipur."

export default function Home() {
  const { products } = useSiteCatalog()
  const rail = products.slice(0, 8).map(asGalleryItem)
  return (
    <>
      <Seo
        title={site.name}
        description={description}
        path="/"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: site.collection,
          telephone: `+91${site.phone}`,
          email: site.email,
          address: {
            "@type": "PostalAddress",
            streetAddress: site.address,
            addressLocality: "Jaipur",
            addressCountry: "IN",
          },
        }}
      />
      <HomeSections />
      <Hero />
      <GiftCategories />
      <ScrollStory scenes={occasionStory} label="Occasion" />
      <OccasionTiles />
      <div className="bg-bg">
        <div className="mx-auto max-w-6xl px-5 pb-6 pt-16">
          <p className="text-xs uppercase tracking-[0.22em] text-copper">How it works</p>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl">From a message to the door.</h2>
        </div>
        <ScrollStory scenes={howItWorks} label="Step" />
      </div>
      <div className="bg-band px-5 pt-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-serif text-4xl sm:text-5xl">Made to order.</h2>
          <p className="mt-3 max-w-xl text-muted">A few of the gifts from the studio notes. Prices are confirmed on WhatsApp until the ready-made list is set.</p>
        </div>
      </div>
      <HorizontalRail items={rail} />
      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="font-serif text-4xl sm:text-5xl">Notes from people</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {testimonials.map((note) => (
            <blockquote key={note.id} className="rounded-card bg-band p-6">
              <p className="font-serif text-2xl">{note.quote}</p>
              <footer className="mt-4 text-sm text-muted">{note.name}</footer>
            </blockquote>
          ))}
        </div>
      </section>
      <section className="bg-band px-5 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-serif text-4xl sm:text-5xl">Instagram</h2>
          <p className="mt-3 max-w-xl text-muted">A curated grid will live here once the studio confirms the handle. Until then, WhatsApp is the way to reach us.</p>
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
            {imageSlots
              .filter((slot) => slot.group === "Instagram")
              .map((slot) => (
                <Placeholder key={slot.id} slot={slot.id} label={slot.label} tone="tan" className="aspect-square" />
              ))}
          </div>
        </div>
      </section>
      <ContactInfo />
      <section id="contact" className="scroll-mt-below-header bg-emerald-700 px-5 py-20 text-bg">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl">Tell us what you have in mind.</h2>
          <div className="mt-10">
            <ContactFlow tone="inverse" />
          </div>
        </div>
      </section>
    </>
  )
}
