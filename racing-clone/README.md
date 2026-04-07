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

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Environment variables (production)

**Pushing to GitHub does not upload `.env.local`** (it is ignored). Your hosting provider must define server secrets.

For **Find Sponsors** (`/api/find-sponsors/search`) to work in production:

1. In **Vercel** (or your host): **Project → Settings → Environment Variables**
2. Add **`KIE_API_KEY`** with your key from [kie.ai](https://kie.ai/api-key) (same name as in `.env.example`).
3. Enable it for **Production** (and **Preview** if you need search on preview URLs).
4. **Redeploy** the latest deployment so the variable is applied.

Also set **Clerk**, **Supabase**, and any other vars from `.env.example` the same way. Never commit real keys in the repo.

### Find Sponsors + KIE (why results looked “random”)

- The API calls **`https://api.kie.ai/gemini-3.1-pro/v1/chat/completions`** using your **`KIE_API_KEY`**. Usage is tied to that key’s KIE account (not Google AI Studio).
- **Web search is enabled by default** so Gemini can verify real businesses. If you previously had no `KIE_USE_WEB_SEARCH=1` in `.env.local`, older builds ran **without** `googleSearch`, which often produces plausible but **hallucinated** names and domains.
- After a successful search, the response headers include **`X-Find-Sponsors-Kie-WebSearch: on|off`** (check DevTools → Network → the `find-sponsors/search` request). In dev, the server also logs `[find-sponsors] KIE OK` with `webSearch` and `leadCount`.
- KIE’s dashboard may show **API usage** or **chat completions** for **Gemini 3.1 Pro** (or the product name they use for that path)—not always a literal “task” queue. If you see no activity, confirm the key in Vercel / `.env.local` matches the account you’re viewing, and that the request succeeded (no 401/403/5xx in the Network tab).
