# Vercel must build `racing-clone/`

The Next.js app and `package.json` live under **`racing-clone/`**, not the repository root.

## Option A (recommended)

In the Vercel project: **Settings → General → Root Directory** → set to **`racing-clone`**, then use the default **Install** / **Build** commands (Vercel will use `racing-clone/vercel.json`).

## Option B (this repo’s root `vercel.json`)

If the project root in Vercel is the **repo root** (no subfolder), the root `vercel.json` runs install/build inside `racing-clone` so the app actually deploys.

**Do not** combine Option A with Option B: if Root Directory is already `racing-clone`, do not add duplicate `cd racing-clone` in project-level overrides. In that case, remove or ignore the root `vercel.json` and rely on the `racing-clone/vercel.json` only.

## After deploy (commit `74b39d1` + follow-ups)

1. **Supabase**: run pending migrations in order (include `009_sender_warmup.sql`, `010_warmup_peer_network.sql`) on the **production** database.
2. **Env**: copy from `racing-clone/.env.example` any new variables (Bright Data, `OUTREACH_DISPATCH_SECRET` / `CRON_SECRET`, peer warmup, etc.) into Vercel → **Environment Variables** → **Production** → **Redeploy**.
3. **Peer warmup cron**: use [cron-job.org](https://cron-job.org) for frequent hits to `/api/internal/warmup-peer-process` (see `racing-clone/docs/cron-job-org.md`). Vercel Hobby only allows a few daily crons; external cron is still recommended for 30–60 min intervals.
