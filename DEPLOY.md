# Deploy Harish Art Store (plain steps)

This site is meant to live on **Cloudflare Pages**. When you **push to the `main` branch on GitHub**, GitHub Actions runs tests, builds the site, and uploads the new version automatically.

You only do the **one-time Cloudflare + GitHub setup** below. After that, your routine is: work locally → commit → push → wait a few minutes → the live site updates.

---

## What the pipeline does

| When | What happens |
|------|----------------|
| You open a pull request or push any branch | **CI** runs: install → tests → build (nothing goes live unless it’s `main`). |
| You push to **`main`** | **CI** runs, then **Deploy** uploads `dist` and the `functions` folder to Cloudflare Pages. |

Workflow files: `.github/workflows/ci.yml` and `.github/workflows/deploy.yml`.

---

## One-time: Cloudflare

1. Sign in at [dash.cloudflare.com](https://dash.cloudflare.com).
2. **Workers & Pages** → **Create** → **Pages** → **Connect to Git** is optional; this repo uses **GitHub Actions** to deploy, so you can also create an **empty** project by running a first deploy from Actions (step 3 below) or create project **harish-art-store** manually.

### Storage (needed for Studio photos + product catalogue)

3. **Workers & Pages** → **KV** → create a namespace (e.g. `harish-media`). Copy its **ID**.
4. **R2** → create a bucket (e.g. `harish-images`).

### Bindings on the Pages project

5. Open your **Pages** project → **Settings** → **Functions** → **Bindings**:
   - **KV namespace** → variable name **`MEDIA`** → pick your KV namespace.
   - **R2 bucket** → variable name **`IMAGES`** → pick your bucket.

Without these, the shop and admin saves will not work in production.

### Secrets and settings (environment variables)

6. Same project → **Settings** → **Environment variables** → add for **Production** (and **Preview** if you use previews later):

| Name | What it’s for |
|------|----------------|
| `ADMIN_PASSWORD` | Studio login at `/admin` |
| `LEAD_EMAIL` | Owner inbox for contact enquiries and admin password-reset emails |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Online payments (when ready) |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook (when ready) |
| `RESEND_API_KEY` / `LEAD_FROM` | Email for leads / password reset (optional) |
| `TURNSTILE_SECRET` | Spam check on contact form (optional) |

7. **Build configuration** (if Cloudflare also shows a Git build — you can ignore Git build if you only use Actions):  
   - Build command: `npm run build`  
   - Output directory: `dist`  
   - Root: repository root  

   If you connected Git *and* use Actions, turn off duplicate deploys: either disconnect Git auto-build or disable the Deploy workflow — **use one deploy path**.

### Custom domain (when you have one)

8. Pages project → **Custom domains** → add your domain and follow DNS steps.

---

## One-time: GitHub secrets

GitHub → your repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:

| Secret | How to get it |
|--------|----------------|
| `CLOUDFLARE_API_TOKEN` | Cloudflare → **My Profile** → **API Tokens** → Create token with **Edit Cloudflare Workers** (includes Pages deploy). |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard → any zone/account → right sidebar **Account ID**. |

---

## First go-live checklist

1. Push this repo to `main` (with the workflow files).
2. Watch **Actions** on GitHub; the **Deploy to Cloudflare Pages** job should succeed.
3. Open the `*.pages.dev` URL Cloudflare gives you.
4. Visit **`/admin`** → sign in with `ADMIN_PASSWORD`.
5. **Products** → **Import notebook list** → publish items and add photos → **Save catalogue**.

Until step 5, `/shop` may look empty — that’s normal.

---

## Day-to-day workflow

```text
Edit code locally → npm test (optional) → git commit → git push origin main
→ GitHub tests & deploys → live site updates (usually 2–5 minutes)
```

Work on a branch and open a **pull request** if you want CI to run before merging to `main`.

**Razorpay webhook URL** (when you enable it):  
`https://<your-pages-domain>/api/razorpay-webhook`

---

## Local production-like check

```bash
npm run build
npx wrangler pages dev dist
```

Uses `.dev.vars` and local `.media` for storage when you’re not hitting Cloudflare KV/R2.

---

## Troubleshooting

- **Deploy fails in GitHub:** check `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`; token needs Pages permission.
- **Site loads but admin/shop APIs 500:** bindings `MEDIA` and `IMAGES` missing or wrong on the Pages project.
- **Payments fail:** Razorpay keys not set in Cloudflare env vars.