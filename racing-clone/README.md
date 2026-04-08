This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

1. Push this repo to GitHub (or connect GitLab/Bitbucket).
2. In [Vercel](https://vercel.com/new): **Add New Project** → import the repo. Framework: **Next.js**; root directory: this app folder if the repo is a monorepo (`racing-clone`).
3. **Environment variables:** add everything in [`.env.example`](./.env.example) that your features need (see checklist below). Use **Production** for the live domain; add **Preview** too if you want full features on PR previews.
4. **Deploy**, then open the production URL. If something fails, check **Deployments → Build Logs** and **Functions** logs.

### Required for core app behavior

| Variable | Notes |
|----------|--------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY` | [Clerk Dashboard](https://dashboard.clerk.com) → API Keys. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API. |
| `SUPABASE_SERVICE_ROLE_KEY` | Same screen; **server only** — never expose to the client. |
| `EMAIL_CONNECTIONS_ENCRYPTION_KEY` | 32 bytes base64; encrypts stored SMTP/IMAP passwords. |
| `OUTREACH_UNSUBSCRIBE_SECRET` | 32 bytes base64; signs unsubscribe links (`GET /api/unsubscribe`). |
| `KIE_API_KEY` | [kie.ai](https://kie.ai/api-key) — powers **Find Sponsors** (`POST /api/find-sponsors/search`). |

### Strongly recommended for production

| Variable | Notes |
|----------|--------|
| `NEXT_PUBLIC_APP_URL` | Canonical public URL, e.g. `https://yourdomain.com`. Used for absolute unsubscribe links. If omitted, `VERCEL_URL` is used (works on Vercel; set this when you attach a custom domain). |
| `NEXT_PUBLIC_SITE_URL` | Marketing/metadata base URL (defaults in `app/config/site.ts` if unset). |
| `OUTREACH_DISPATCH_SECRET` | Protects `POST /api/internal/outreach-dispatch` (cron/worker). Use a long random string. |

### Optional

| Variable | Notes |
|----------|--------|
| `MYEMAILVERIFIER_API_KEY` | Email verification on saved lists (`/api/me/email-lists/verify`; uses `validate_single.php`; bulk upload is separate at client.myemailverifier.com). |
| `STRIPE_*` | Checkout + billing webhooks. Set `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and plan price IDs (`STRIPE_PRICE_AMATEUR_MONTHLY`, `STRIPE_PRICE_AMATEUR_YEARLY`, `STRIPE_PRICE_PRO_MONTHLY`, `STRIPE_PRICE_PRO_YEARLY`). |
| `FIND_SPONSORS_*` | See `.env.example` (timeouts, debug). `FIND_SPONSORS_DEV_SKIP_AUTH` is **ignored on Vercel** (`VERCEL=1`). |

After changing env vars on Vercel, **Redeploy** so serverless functions pick them up.

### Clerk (production)

In the Clerk dashboard:

- **Domains**: add your production hostname (and preview hostnames if you use Clerk on previews).
- **Paths**: this app uses `signInUrl="/signin"` and `signUpUrl="/create-account"` (see `app/layout.tsx`).
- Ensure **allowed redirect URLs** include your Vercel URL(s) and custom domain.

### Smoke test after deploy

1. **Home + auth:** Load `/`, open **Sign in** → complete Clerk flow; confirm `/dashboard` loads.
2. **API + DB:** Open a dashboard screen that reads user data (e.g. connections or lists) — confirms Clerk + Supabase service role.
3. **Find Sponsors:** Run a search from the UI; Network tab → `find-sponsors/search` should be **200** (not 401/503). Response headers may include `X-Find-Sponsors-Kie-Invoked`.
4. **Unsubscribe:** Send a test campaign only after email is configured; click the unsubscribe link in the message and confirm it hits your **`NEXT_PUBLIC_APP_URL`** (or Vercel URL) and completes.

## Environment variables (production)

**Pushing to GitHub does not upload `.env.local`** (it is ignored). Define secrets in the host dashboard (e.g. Vercel → **Settings → Environment Variables**).

For **Find Sponsors** (`/api/find-sponsors/search`) to work in production you need **`KIE_API_KEY`** on the deployment environment, then **redeploy**.

Also set **Clerk**, **Supabase**, and any other vars from `.env.example` the same way. Never commit real keys in the repo.

### Find Sponsors + KIE (why results looked “random”)

- The API calls **`https://api.kie.ai/gemini-3.1-pro/v1/chat/completions`** using your **`KIE_API_KEY`**. Usage is tied to that key’s KIE account (not Google AI Studio).
- **Web search is enabled by default** so Gemini can verify real businesses. If you previously had no `KIE_USE_WEB_SEARCH=1` in `.env.local`, older builds ran **without** `googleSearch`, which often produces plausible but **hallucinated** names and domains.
- After a successful search, the response headers include **`X-Find-Sponsors-Kie-WebSearch: on|off`** (check DevTools → Network → the `find-sponsors/search` request). In dev, the server also logs `[find-sponsors] KIE OK` with `webSearch` and `leadCount`.
- KIE’s dashboard may show **API usage** or **chat completions** for **Gemini 3.1 Pro** (or the product name they use for that path)—not always a literal “task” queue. If you see no activity, confirm the key in Vercel / `.env.local` matches the account you’re viewing, and that the request succeeded (no 401/403/5xx in the Network tab).
