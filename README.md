# Harish Art Store

React storefront for Harish Collection. The static build is for Cloudflare Pages. API routes live in `functions/`.

```bash
npm install
npm test
npm run dev
npm run build
npx wrangler pages dev dist
```

**Going live:** follow **[SETUP_WALKTHROUGH.md](./SETUP_WALKTHROUGH.md)** step by step (first-time Cloudflare + GitHub). Reference: **[DEPLOY.md](./DEPLOY.md)**.

Copy `.env.example` into `.env` for `VITE_` keys, and into `.dev.vars` for Wrangler. Razorpay, Resend, and Turnstile stay empty until the studio has keys.

## Studio workflow

1. Open `/admin` (footer: **Manage photos**) and sign in with `ADMIN_PASSWORD` from `.dev.vars` (local default in `.env.example`).
2. **Photos** — replace home and gallery section images.
3. **Products** — **Import notebook list** seeds the shop from `src/data/products.ts` on first use, then edit names, prices, publish flags, and photos. **Save catalogue** writes to KV (production) or `.media/catalog.json` (local dev).
4. Set **Buy with → Razorpay** and a **Price (₹)** on prints you want to sell online. Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in Cloudflare before taking live payments.

Marvel and DC pages list licensed notebook items and do not show character artwork.
