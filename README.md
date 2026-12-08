# Harish Art Store

React storefront for Harish Collection. The static build is for Cloudflare Pages. API routes live in `functions/`.

```bash
npm install
npm test
npm run dev
npm run build
npx wrangler pages dev dist
```

Copy `.env.example` into `.env` for `VITE_` keys, and into `.dev.vars` for Wrangler. Razorpay, Resend, and Turnstile stay empty until the studio has keys. Photos are placeholders. Marvel and DC pages list the notebook items and do not show character artwork.
