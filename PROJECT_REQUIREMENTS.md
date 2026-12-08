# Harish Art Store — Website Project Requirements

> Hand-off document for Cursor. Read this whole file before writing code. Build in the phases at the bottom, one at a time, and confirm each phase works before starting the next.

---

## 1. Project summary

An elegant, modern art gallery and custom-gifting storefront for **Harish Art Store**. It showcases artworks and customizable products, takes payments through **Razorpay**, and replaces the usual contact form with a **3-step, no-typing contact flow** that ends in WhatsApp.

**Client reference (starting point):** https://harishartstore.my.canva.site/
The client built this Canva page as their first version. Screenshots of it are in `/reference` (see section 2A for a full breakdown). Keep its structure, tone, and content, but rebuild it properly in **React** and elevate it with the flowing gallery, the 3-step contact flow, and Razorpay.

**Hosting target: Cloudflare Pages (+ Pages Functions).** Every technical decision below must work on Cloudflare's edge (Workers runtime), not Node servers. No Git setup for now, but keep the project deploy-ready from day one.

---

## 2. Design direction

| Item | Spec |
|---|---|
| Mood | Big, editorial, gallery-like, elegant but modern. Lots of whitespace, large imagery, confident typography. |
| Primary palette | **Off-white** background and **dark emerald green** as the brand colour. |
| Suggested tokens | `--bg: #F7F4EC` (off-white), `--ink: #0F2A22`, `--emerald-900: #052E22`, `--emerald-700: #0B4D3A`, `--emerald-500: #1E7F5C`, `--accent-gold: #B8975A` (use sparingly), `--muted: #6B7A73`. Define as CSS variables / Tailwind theme and never hardcode colours elsewhere. |
| Typography | Serif display font for headings (e.g. Cormorant Garamond or Playfair Display) plus a clean sans for body (e.g. Inter or DM Sans). Self-host or use Google Fonts with `font-display: swap`. |
| Layout | Full-bleed hero, oversized section titles, generous spacing, asymmetric image grids. Dark emerald sections alternate with off-white ones. |
| Responsive | Mobile-first. Most of the traffic will be on phones in India. Test 360px, 768px, 1280px, 1920px. |
| Accessibility | Semantic HTML, alt text on all art, visible focus states, AA contrast, `prefers-reduced-motion` respected. |

---

## 2A. Reference site breakdown (from the client's Canva screenshots)

Save the screenshots in `/reference/` and treat them as the visual baseline. The page order is:

1. **Header:** wordmark "Harish Art Store" with a small copper-coloured full stop. Nav links: *Our gifts*, *Occasions*, *Get in touch*. Off-white background, thin bottom border.
2. **Hero (two columns):**
   - Eyebrow (copper, uppercase, wide letter-spacing): `THOUGHTFUL GIFTS, MADE MEMORABLE`
   - H1: **"A little something for every big feeling."**
   - Body: "Discover customised photo frames, keychains, perfumes, personalized gifts, home and lifestyle gifts, occasion gifts, wallpapers, and posters at Harish Collection."
   - Dark green button: **Explore our gifts**
   - Right: rounded-corner photo of the store interior, with a tan offset block peeking out behind its bottom-left corner.
3. **"Gifts worth giving."** (eyebrow `FIND THEIR KIND OF WONDERFUL`) on a slightly darker beige band. Three image cards:
   - **Personalized gifts:** customised photo frames, keychains, perfumes.
   - **Home Decorative Items:** wallpapers, posters, home and lifestyle finds.
   - **Occasion gifts:** keepsakes, posters, wallpapers for milestones.
4. **"Every occasion deserves a little magic."** (eyebrow `FOR ALL THE REASONS TO CELEBRATE`): a 2x2 grid of softly tinted tiles with arrows: **Birthdays, Weddings, Festivals, Celebrations**.
5. **"Find Harish Collection."** (eyebrow `VISIT OR CONTACT US`): three info cards for address, contact number, email.
6. **Dark green enquiry section, "Tell us what you have in mind."** with a form (name, phone, email, occasion dropdown, message). **This is replaced by the 3-step no-typing flow in section 7.** Keep the section's look and headline.
7. **Footer:** "Harish Collection · Thoughtful gifts for every moment", with an "Ask about a gift" link. (The "Terms & Support", "Privacy Policy" and "Designed with Canva" bar is Canva's own; replace with real policy links.)

### Real business details (taken from the screenshots, use as site data)
- **Brand:** Harish Art Store (header) / Harish Collection (body and footer). Keep both for now and confirm with the client (open question 10).
- **Address:** C-43 Sudershanpura Industrial Area Main Road, 22 Godam, Jaipur.
- **Phone:** 8955262381 (WhatsApp link format: `https://wa.me/918955262381`, to be confirmed as the WhatsApp number).
- **Email:** Hr.kumar231996@gmail.com
- Put all of these in `src/data/site.ts` only. Add a Google Maps embed or link to the address.

### Approximate colour and type tokens (sampled by eye; verify against the screenshots)
| Token | Value |
|---|---|
| Page background (off-white) | `#F7F5F0` |
| Alternate band (warm beige) | `#EDE8E1` |
| Brand green (sections, buttons) | `#2E4A3F` |
| Footer green (darker) | `#243A31` |
| Tan accent (offset block, tile) | `#E6DAC7` |
| Sage tint (Weddings tile) | `#E8ECE5` |
| Copper (eyebrows, full stop) | `#A0693A` |

Where these conflict with the tokens in section 2, **use these for the base brand colours** (they match what the client already approved) and keep `--emerald-500` only for highlights and hover states if a richer green is wanted.

**Fonts:** the headings look like **Fraunces** (soft serif) and the body like **DM Sans**. Use those two from Google Fonts unless the client says otherwise. This overrides the font suggestion in section 2.

### Images
The screenshots are not usable as assets. The client must download the original images (store interior, gift boxes, home decor, wedding couple) from the Canva site or send their originals, and these go in `src/assets/images/`. Until then use clearly named placeholders. Check that the gift-box and wedding photos are properly licensed (they look like stock or a photographer's work).

### Occasion tiles vs. the notebook
The site has four tiles (Birthdays, Weddings, Festivals, Celebrations), but the notebook has Wedding, Birthday, Festival and **Special Edition**. Use these five: Birthdays, Weddings, Festivals, Celebrations, Special Editions. Celebrations becomes the catch-all (anniversaries, baby showers, corporate gifts) unless the client says otherwise.

---

## 3. Signature feature: scroll-driven "flowing" gallery

This is what makes the site stand out. Treat it as a core feature, not decoration.

- **Smooth scrolling** via Lenis (or equivalent). Disable it on `prefers-reduced-motion`.
- **Scroll-linked image flow** with GSAP + ScrollTrigger (or Framer Motion `useScroll`). Artwork images drift, scale, and parallax as the user scrolls, so they feel like they are flowing through the page rather than sitting in a grid.
- **Multiple styles for different pieces.** Do not use one effect everywhere. Build a small set of reusable gallery "modes" and assign them per section or per collection:
  1. **Parallax drift:** images move at different speeds on the Y axis.
  2. **Pinned sequence:** a section pins while images crossfade or scale in one after another (storytelling for a featured collection).
  3. **Horizontal rail:** vertical scroll drives a horizontal strip of artworks.
  4. **Reveal masks:** images unveil through clip-path or curtain reveals as they enter.
  5. **Stacked cards:** artworks stack and peel away on scroll.
  6. **Hover-follow / tilt:** subtle cursor-tracked tilt on desktop only.
- Each mode is its own component with a consistent props API (`items`, `speed`, `variant`), so the client can assign modes to collections later.
- **Performance rules:** animate only `transform` and `opacity`, use `will-change` sparingly, lazy-load images, use responsive `srcset` and AVIF/WebP. Target Lighthouse mobile performance ≥ 85. Degrade to simple fade-ins on low-end devices and reduced-motion.
- **Lightbox:** clicking an artwork opens a full-screen viewer with zoom, next/prev, and a "Enquire / Buy" action.

---

### 3A. Scroll-story reference: baptistebouault.com/en

Reference: https://baptistebouault.com/en/ (a personal portfolio, dark and technical). **Take the scroll style, not the look or the subject.** Ours is warm, off-white and emerald, softer and more playful, with no technical tone. Cursor could only be given the page text and structure, not the animation code, so open the site in a browser and watch how it moves before building.

**What to take from it**
1. **Scene-based pinned storytelling.** One full-screen stage stays fixed while the user scrolls. Each "scene" is one large, art-directed image with a short headline and a line of copy. Scrolling moves from scene to scene.
2. **A step counter on each scene**, like "Layer 1 of 4" on the reference. Ours: "Occasion 1 of 4" or "Step 1 of 4".
3. **Image transitions that feel continuous:** crossfade plus a slow zoom or pan, so the scenes feel like one world seen from different angles, not separate slides.
4. **A "pulled apart" or zoom-out moment** near the end of the story, where the viewer sees everything at once before moving on.
5. **Numbered, image-led index** of the main items (01, 02, 03...) where each row or card has its own illustrative image, title, and one-line description.
6. **Quiet, minimal chrome:** small header, lots of space, a "Skip to content" link, and a small friendly touch such as copy-to-clipboard on the email with a brief "Copied" confirmation.

**How to use it on this site**
- **Home page story ("Gifts for every moment"):** pinned scenes for **Weddings → Birthdays → Festivals → Special Editions**. Each scene shows one hero image, a headline, two short lines, and a "See these gifts" link to that occasion page. The step counter reads "Occasion 1 of 4".
- **"How it works" story:** four scenes: **1. Tell us your idea (WhatsApp) → 2. We design it → 3. We print and frame it → 4. Delivered to you.** Same stage, different imagery.
- **Zoom-out finale:** one wide shot of everything together (a wall of frames, or a flat-lay of products) leading into the numbered gift index and then the contact flow.
- **Product index:** the Personalized gifts, Home Decorative Items, Occasion gifts cards (section 2A) become numbered image rows with a hover reveal.

**Build spec for the `ScrollStory` component**
- Props: `scenes: { id, image, alt, eyebrow, title, body, cta? }[]`, `variant`, `heightPerScene` (default about 100vh of scroll per scene).
- Pinned stage with GSAP ScrollTrigger (`pin: true`, `scrub`), scene index derived from scroll progress, exposed through a CSS variable so the progress bar and counter update smoothly.
- Each scene transitions with opacity and a small scale and translate on the image, and a staggered text reveal. Animate only `transform` and `opacity`.
- Preload the next scene's image. Use `100svh` (not `100vh`) so mobile browser bars do not cause jumps.
- **Mobile:** keep the pin but shorten the scroll distance per scene, or fall back to stacked full-width sections if the pin feels janky. Test on a real mid-range Android phone.
- **`prefers-reduced-motion`:** no pin and no zoom, just stacked scenes with simple fades.
- **Accessibility:** every scene's text exists in the DOM in reading order, images have real alt text, keyboard users can scroll through it normally, and each scene's link is focusable.
- **Images needed:** 4 to 5 large images per story, same aspect ratio (16:9 desktop, with a 4:5 crop for mobile), WebP/AVIF at 1600px wide plus smaller `srcset` sizes. Until the client provides them, use placeholder images clearly marked in `src/data`.

---

## 4. Site map and sections

1. **Home**
   - Hero: large statement headline, featured artwork, primary CTAs ("Explore the Gallery", "Make it Yours").
   - Featured collections strip (flowing-gallery modes).
   - Occasion tiles: Wedding, Birthday, Festival, Special Edition.
   - Best-selling and customizable products.
   - "How customization works" in 3 simple steps.
   - Social section (see below).
   - Testimonials (placeholder).
   - Contact CTA band.
2. **Gallery:** all artworks, filter by category, immersive scroll layout, lightbox.
3. **Shop / Products:** grid with category filters, product detail page with variants and "Buy now" via Razorpay and "Customize on WhatsApp".
4. **Occasions:** one page per occasion (see section 5).
5. **Special Editions:** Marvel and DC pages (see licensing flag below).
6. **About:** the story of the artist and store.
7. **Contact:** the 3-step flow (section 7).
8. **Policies:** Shipping, Returns/Refunds, Privacy, Terms (Razorpay requires these for account activation).

### Social section
- Instagram feed grid (start with a static curated set of images linking to the profile; live feed can come later).
- WhatsApp, Instagram, Facebook, YouTube icon links (client to confirm which exist).
- A floating WhatsApp button on every page.

---

## 5. Content from the client's handwritten notes

Taken from the four photos of the client's notebook. Use these as the starting catalogue and category structure. Spelling has been cleaned up.

### Wedding
1. Detailed photo frame
2. Customized frames
3. Wall art
4. Perfumes
5. Customized pillow
6. Acrylic customized photo frame
7. Customized mug
8. Acrylic customized photo

### Birthday
1. Detailed photo frames
2. Gift items
3. Customized mug
4. Customized mouse pad
5. Wall art
6. Painted T-shirts
7. Customized bottles
8. Customized acrylic frames

### Festival
1. Detailed photo frames
2. Customized gift box
3. Luxury gift hampers
4. Customized acrylic frame
5. Customized clock
6. *Customized ... (incomplete in the note, see open questions)*
7. Light photo frame
8. Customized pen
9. Key chains
10. Calendar
11. Diary
12. Customized bottles
13. *(blank in the note)*

### Special Edition
**1. Marvel Edition**
- Printed T-shirts
- Hoodie
- Accessories: keychain, mouse pad, wallpaper, water bottle, mug, frame

**2. DC Edition**
- T-shirts
- Hoodie
- Accessories: keychain, mouse pad, wallpaper, water bottle, mug, frame

*(A fragment at the top of the last photo reads "T-shirt -", which looks like the start of another list. See open questions.)*

### Cross-cutting product categories (derive from the above)
Photo frames (detailed / acrylic / light-up), Wall art, Drinkware (mug, bottles), Apparel (T-shirts, hoodies), Desk and stationery (mouse pad, pen, diary, calendar, clock), Gifting (gift box, hampers, perfumes, pillows, key chains), Digital (wallpapers).

A product can belong to several occasions and categories, so model this as **tags**, not a single parent.

---

## 6. Razorpay integration

Razorpay's server SDK targets Node and may not run on the Workers runtime. **Do not use `razorpay` npm package server-side.** Call the REST API directly with `fetch`.

### Flow
1. Customer clicks **Buy now** → frontend calls `POST /api/create-order` with `{ productId, variantId, quantity }`.
2. **Pages Function** looks up the price **server-side** (never trust a price sent from the browser), calls `POST https://api.razorpay.com/v1/orders` using HTTP Basic auth (`KEY_ID:KEY_SECRET`), amount in paise, `currency: "INR"`, and returns `{ orderId, amount, keyId }`.
3. Frontend loads `https://checkout.razorpay.com/v1/checkout.js` and opens Checkout with the `order_id`.
4. On success, frontend sends `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature` to `POST /api/verify-payment`.
5. Function verifies the signature with **HMAC-SHA256 via Web Crypto** (`crypto.subtle`) over `order_id|payment_id` using the key secret, and compares in constant time.
6. Also implement `POST /api/razorpay-webhook` (event `payment.captured` / `order.paid`), verifying `X-Razorpay-Signature` against the raw body with the webhook secret. The webhook is the source of truth, since users can close the tab before step 4.
7. On confirmed payment: show a confirmation page, and notify the owner (email or WhatsApp message, see section 9).

### Rules
- Secrets live in Cloudflare environment variables (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`). Never in client code or committed files. Provide `.env.example` and `.dev.vars` (git-ignored) for local use.
- Start in **Razorpay test mode**; a single env flag switches to live.
- Collect shipping address at checkout (Razorpay Checkout `prefill` plus a small address step before payment, or Razorpay Magic Checkout later).
- Customized items: allow a note and file reference to be handled later via WhatsApp. For v1, customized products use "Customize on WhatsApp" instead of direct payment, while ready-made items use Razorpay. Make this a per-product flag: `purchaseMode: "razorpay" | "whatsapp"`.
- Handle failures and retries cleanly (payment failed, dismissed modal, duplicate clicks).

---

## 7. Contact page: 3 steps, no form filling

Goal: the visitor never types a message. They tap choices, give **only a phone number**, and the conversation continues on WhatsApp.

**Step 1: What are you looking for?** Big tappable cards: Wedding / Birthday / Festival / Special Edition / Wall Art / Something else.

**Step 2: Pick what interests you.** Multi-select chips based on Step 1 (e.g. Wedding → Photo frame, Acrylic photo, Pillow, Mug, Perfumes…). Optional budget range chips and "needed by" chips (This week / This month / Flexible), all tap-only.

**Step 3: Your number.** The **only input field** on the page: a phone number with India (+91) default and validation (10-digit mobile). A single button: **"Continue on WhatsApp"**.

On submit:
1. `POST /api/lead` sends `{ phone, occasion, interests[], budget, timeline, sourcePage, timestamp }` to a Pages Function.
2. The function stores and forwards the lead (section 9), so the owner can call back or message even if the visitor never sends the WhatsApp message.
3. Open `https://wa.me/<BUSINESS_NUMBER>?text=<prefilled message summarising their picks>` so the chat is already pre-filled and the owner sees the context.

UX requirements: progress indicator (1/3, 2/3, 3/3), back button, animated transitions between steps, keyboard accessible, works with one thumb on mobile. Add basic spam protection (Cloudflare Turnstile, invisible) and rate-limit the endpoint. Include a short consent line ("We'll message you on WhatsApp about this enquiry"). Remember step selections if the user navigates back.

The same flow component should be reusable as a modal opened from product pages ("Customize this"), pre-selecting that product.

---

## 8. Recommended tech stack (Cloudflare-first)

| Layer | Choice | Why |
|---|---|---|
| Framework | **React 18 + TypeScript on Vite**, with **React Router** | The client asked for React. Vite builds to a static `dist` folder that Cloudflare Pages serves directly, and avoids the extra setup Next.js needs on Cloudflare. |
| SEO / meta | `react-helmet-async` for per-page titles and meta; optionally `vite-react-ssg` to prerender routes to static HTML later | A plain SPA is weaker for SEO and link previews, so keep the prerender option open from the start (routes defined in one file). |
| Styling | Tailwind CSS with the design tokens above | Fast, consistent. |
| Animation | GSAP + ScrollTrigger, Lenis | Best-in-class scroll control. |
| Backend | **Cloudflare Pages Functions** (`/functions/api/*`) | Same deploy as the site, runs on Workers runtime. |
| Data (v1) | Typed JSON/TS files in `/src/data` for products, artworks, categories | No database needed at launch. |
| Data (later) | Cloudflare **D1** for orders and leads, **R2** for images, **KV** for rate limits | Upgrade path without rewrites; wrap data access in a small repository layer. |
| Images | Pre-optimized AVIF/WebP with `srcset`; Cloudflare Images or R2 later | Art site, so image performance is everything. |
| Config | `wrangler.toml` / `wrangler.jsonc`, `.dev.vars`, `.env.example` | Local dev with `wrangler pages dev`. |

**Cloudflare constraints to respect from day one**
- Functions run on the Workers runtime: no `fs`, no long-running Node-only libs. Use `fetch`, Web Crypto, and standard APIs.
- Keep Functions small; return JSON with proper status codes and CORS only for same-origin.
- Add `_headers` (security headers, caching for static assets) and `_redirects`, including the SPA fallback `/*  /index.html  200` so React Router deep links work.
- Output directory must be the static build folder (e.g. `dist`); build command `npm run build`.
- No secrets in the repo. Use `wrangler pages secret` / dashboard variables.

---

## 9. Lead and order notifications (v1, keep simple)

Pick one and abstract it behind a `notify()` helper so it can be swapped:
- **Email** to the owner via a Workers-compatible provider (Resend or MailChannels-style HTTP API), and/or
- Append to a **Google Sheet** through an Apps Script web hook, or
- **D1** table (`leads`, `orders`) with a simple password-protected `/admin` list view later.

Ask the client which they prefer (see open questions). Default to email plus D1.

---

## 10. Suggested folder structure

```
/
├─ PROJECT_REQUIREMENTS.md
├─ reference/                       # client's Canva screenshots (do not ship)
├─ .cursor/rules/project.mdc        # coding rules, see section 12
├─ index.html
├─ vite.config.ts
├─ tailwind.config.ts
├─ wrangler.toml
├─ .env.example
├─ .dev.vars                        # git-ignored
├─ public/                          # _headers, _redirects, favicon, og images
├─ functions/
│  └─ api/
│     ├─ create-order.ts
│     ├─ verify-payment.ts
│     ├─ razorpay-webhook.ts
│     └─ lead.ts
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx
│  ├─ routes.tsx                    # single route table
│  ├─ components/
│  │  ├─ layout/                    # Header, Footer, WhatsAppButton
│  │  ├─ home/                      # Hero, GiftCategories, OccasionTiles, ContactInfo
│  │  ├─ gallery/                   # ParallaxDrift, PinnedSequence, HorizontalRail, RevealMask, StackedCards, Lightbox
│  │  ├─ contact/                   # ContactFlow (3 steps)
│  │  ├─ shop/                      # ProductCard, ProductDetail, CheckoutButton
│  │  └─ ui/
│  ├─ pages/                        # Home, Gallery, Shop, Product, Occasion, SpecialEdition, About, Contact, Policies
│  ├─ hooks/                        # useLenis, useReducedMotion, useRazorpay
│  ├─ data/                         # products.ts, artworks.ts, occasions.ts, site.ts
│  ├─ lib/                          # razorpay.ts, whatsapp.ts, validation.ts
│  ├─ assets/images/
│  └─ styles/
```

---

## 11. Non-functional requirements

- **SEO:** unique titles/descriptions, Open Graph images, sitemap, robots.txt, structured data (`Product`, `LocalBusiness`).
- **Analytics:** Cloudflare Web Analytics (privacy-friendly) to start.
- **Security:** validate all inputs server-side, no price trust from client, Turnstile on lead endpoint, security headers, no secrets client-side.
- **Performance budget:** LCP < 2.5s on mid-range mobile, CLS < 0.1, JS kept minimal on non-interactive pages.
- **Browsers:** latest Chrome, Safari (iOS), Edge, Firefox.
- **Placeholders:** until the client supplies art, use clearly-labelled placeholder images and copy that are easy to find and replace (`src/data/*`).

---

## 12. Rules for Cursor (copy into `.cursor/rules/project.mdc`)

- React 18 function components and hooks only, TypeScript strict. No `any` unless commented.
- Routing through React Router with all routes in `src/routes.tsx`. Page-level code lives in `src/pages`, reusable pieces in `src/components`.
- Clean up every GSAP/ScrollTrigger/Lenis instance in `useEffect` cleanup (use `gsap.context()`), so animations do not leak when routes change.
- Lazy-load heavy routes and gallery components with `React.lazy`.
- Everything server-side runs on the **Cloudflare Workers runtime**. Do not import Node-only modules in `/functions`.
- Never commit secrets. Read them from `env` in Functions.
- Colours, fonts, and spacing only through design tokens.
- Each gallery effect is an isolated, reusable component. Respect `prefers-reduced-motion`.
- All product and artwork content lives in `/src/data`, not hardcoded in components.
- Keep components small and typed. Add brief comments only where logic is non-obvious.
- After each phase, run the build and fix errors before continuing.

---

## 13. Build phases

**Phase 0: Scaffold.** Create a new project folder, initialise Vite + React + TypeScript, add Tailwind, React Router, Wrangler config, `.env.example`, `.dev.vars`, `_headers`, `_redirects` (SPA fallback). Put the screenshots in `/reference`. Confirm `npm run build` and `wrangler pages dev` both work.

**Phase 1: Design system and layout.** Tokens from section 2A, Fraunces + DM Sans, header/footer, floating WhatsApp button, base page shells. Rebuild the reference Home page (hero, gift cards, occasion tiles, contact info) as the first visual milestone, and compare it to `/reference`.

**Phase 2: Data model and content.** Typed schemas and seed data from section 5 (occasions, categories, products with tags and `purchaseMode`). Placeholder art.

**Phase 3: Core pages.** Home, Gallery, Shop, Product detail, Occasion pages, Special Edition pages, About, Policies.

**Phase 4: Flowing gallery and scroll stories.** Lenis, the `ScrollStory` component from section 3A (Home occasions story first, then the "How it works" story), the six gallery modes, lightbox, assign modes to sections, performance pass.

**Phase 5: Contact flow.** 3-step component, `/api/lead`, WhatsApp deep link, Turnstile, modal reuse on product pages.

**Phase 6: Razorpay.** `create-order`, `verify-payment`, webhook, checkout UI, confirmation page. Test mode end to end.

**Phase 7: Notifications.** `notify()` for leads and orders.

**Phase 8: Polish and QA.** SEO, accessibility, Lighthouse, cross-device test, production build check for Cloudflare Pages.

---

## 14. Acceptance criteria

- [ ] Site builds with one command and runs locally with `wrangler pages dev`, including Functions.
- [ ] Off-white and emerald palette applied consistently; looks elegant on mobile and desktop.
- [ ] At least four distinct scroll-flow gallery styles are visible across the site.
- [ ] The Home page has a pinned scroll story (section 3A) that moves through the four occasions with a step counter, and it works smoothly on a mid-range phone and degrades to a simple stacked version with reduced motion.
- [ ] Contact flow completes in exactly 3 steps, the only typed input is the phone number, and WhatsApp opens with a prefilled summary.
- [ ] Leads reach the owner even if the visitor does not send the WhatsApp message.
- [ ] A Razorpay **test-mode** purchase works end to end with server-side price lookup and verified signature and webhook.
- [ ] No secrets in the codebase; no Node-only code in `/functions`.
- [ ] All content from section 5 appears in the catalogue and occasion pages.
- [ ] Lighthouse mobile: Performance ≥ 85, Accessibility ≥ 90, SEO ≥ 90.

---

## 15. Open questions for the client (answer before or during build)

1. **Marvel and DC:** these are licensed, trademarked properties. Selling printed products with their characters can cause takedowns or legal trouble, including on Razorpay and Instagram. Does the client have licensing, or should the "Special Edition" be reframed (e.g. superhero-*inspired* original art)?
2. Festival item 6 ("Customized …") and item 13 are incomplete in the notes. What are they? What is the "T-shirt -" fragment at the top of the last photo?
3. Business WhatsApp number, Instagram handle, and other social links.
4. Which products are ready-made (pay online) vs. fully custom (discuss on WhatsApp)? Prices and shipping charges and areas?
5. Does the client have Razorpay activated (business KYC, policy pages)? Test keys are enough for development.
6. Where should leads and orders go: email, Google Sheet, or an admin page?
7. Is the artwork original paintings, prints, or both? Are originals sold singly (one-of-a-kind, needing a "sold" state)?
8. Domain name, logo, and brand fonts if any.
9. Real photos of art and products, or should placeholders be used for now? The four photos on the Canva site need to be sent as original files, and confirmed as licensed.
10. Brand name: **Harish Art Store** or **Harish Collection**? The Canva site uses both.
11. Is 8955262381 also the WhatsApp number? Is the Gmail address the one to receive leads?
