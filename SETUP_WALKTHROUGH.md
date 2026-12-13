# Step-by-step: Cloudflare + GitHub (first time)

Do these in order. Pause after any step that asks you to sign in in the browser.

---

## Part A — Accounts (about 10 minutes)

### A1. Cloudflare account

1. Open [https://dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up).
2. Sign up (free plan is enough).
3. You can skip “add a website” if it only asks for a domain — we use **Pages**, not a zone, for hosting.

### A2. Log in Wrangler on your Mac (links CLI to your account)

In Cursor’s terminal (project folder):

```bash
cd /Users/harshit/projects/harish-art-store
npx wrangler login
```

A browser window opens → **Allow** access. When the terminal says you’re logged in, continue.

### A3. Create storage (one command each)

Still in the project folder:

```bash
npx wrangler kv namespace create MEDIA
```

The KV command prints an **id** like `a1b2c3d4...`. That id belongs in `wrangler.toml` (already set if you pulled latest).

### A3b. Turn on R2 (one-time in the browser)

R2 is **off** until you enable it:

1. Cloudflare dashboard → **R2 object storage** (left menu, under Storage).
2. Click **Purchase / Enable R2** (free tier includes a monthly allowance; you add a payment method but small studio use often stays within free limits).
3. Complete the prompts.

Then in the terminal:

```bash
npx wrangler r2 bucket create harish-images
```

You should see **Success** (not error `10042`).

*(Bucket name `harish-images` must match `wrangler.toml`.)*

### A4. Commit the KV id if you changed `wrangler.toml`

```bash
git add wrangler.toml
git commit -m "Point wrangler at production KV namespace"
git push origin main
```

---

## Part B — API token for GitHub (about 5 minutes)

### B1. Create a Cloudflare API token

1. Cloudflare dashboard → click your profile (top right) → **My Profile**.
2. **API Tokens** → **Create Token**.
3. Use template **“Edit Cloudflare Workers”** (it includes Pages deploy).
4. **Continue** → pick your account → **Create Token**.
5. **Copy the token** — you only see it once. Store it in a password manager or notes.

### B2. Find your Account ID

1. Dashboard → **Workers & Pages** (left menu).
2. On the right side you see **Account ID**. Copy it.

### B3. Add secrets on GitHub

1. Open [https://github.com/Harshit090/harish-art-store/settings/secrets/actions](https://github.com/Harshit090/harish-art-store/settings/secrets/actions).
2. **New repository secret**:
   - Name: `CLOUDFLARE_API_TOKEN` → paste the token from B1.
3. **New repository secret**:
   - Name: `CLOUDFLARE_ACCOUNT_ID` → paste Account ID from B2.

---

## Part C — First deploy

### C1. Run the deploy workflow

1. Open [https://github.com/Harshit090/harish-art-store/actions](https://github.com/Harshit090/harish-art-store/actions).
2. Click **“Deploy to Cloudflare Pages”** → **Run workflow** → **Run workflow** (on `main`).

   Or push any small commit to `main` — deploy runs automatically.

3. Wait until the job is green (about 2–4 minutes).

### C2. Open the site

1. Cloudflare dashboard → **Workers & Pages** → project **harish-art-store** (created on first deploy).
2. **Visit** the `*.pages.dev` link.

If deploy failed, open the failed job log — usually missing secrets (Part B) or not logged in / wrong KV id (Part A).

### C3. Bind storage on the Pages project

1. **Workers & Pages** → **harish-art-store** → **Settings** → **Functions** → **Bindings**.
2. Add **KV namespace** → variable name **`MEDIA`** → choose the namespace you created.
3. **Save** → retry the latest deployment.

**Lite mode (no R2 / no card yet):** stop after step 2. The live site can run the shop and Studio **catalogue** (import, prices, publish). Photo uploads stay off until you add R2.

**Full mode (when you are ready):** enable R2 in the dashboard, create bucket `harish-images`, add binding **R2 bucket** → variable name **`IMAGES`** → that bucket → save → redeploy.

---

## Part D — Passwords and studio (before sharing the link)

### D1. Environment variables on Cloudflare

1. Pages project **harish-art-store** → **Settings** → **Environment variables**.
2. **Production** → add:

| Variable | Example / note |
|----------|----------------|
| `ADMIN_PASSWORD` | A strong password only the studio knows |
| `LEAD_EMAIL` | `Hr.kumar231996@gmail.com` (already in wrangler.toml for local; set here for live too) |

Add Razorpay / Resend / Turnstile later when you have keys (see `.env.example`).

3. **Save** → redeploy (Retry deployment or push to `main`).

### D2. Load the shop

1. Visit `https://YOUR-SITE.pages.dev/admin`
2. Sign in with `ADMIN_PASSWORD`.
3. **Products** tab → **Import notebook list** → edit → **Save catalogue**.
4. Check **Shop** on the public site.

---

## Part E — Custom domain (optional, later)

Pages project → **Custom domains** → add your domain → follow DNS instructions at your domain registrar.

---

## Day-to-day

```text
Edit app → git push origin main → GitHub deploys → site updates in a few minutes
```

Pull requests run **CI** only (tests + build); they do not change the live site until you merge to `main`.

---

## Quick help

| Problem | Fix |
|---------|-----|
| `wrangler login` fails | Run in your Mac terminal, not a sandbox; allow browser popup. |
| Deploy: “authentication error” | Recheck `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` on GitHub. |
| Site works but `/admin` saves fail | Part C3 bindings + Part D1 `ADMIN_PASSWORD`. |
| Empty shop | Part D2 import products in Studio. |

When Wrangler is logged in on your machine, you can also run:

```bash
npm run build
npx wrangler pages deploy dist --project-name=harish-art-store
```

to deploy by hand (same as GitHub Actions).