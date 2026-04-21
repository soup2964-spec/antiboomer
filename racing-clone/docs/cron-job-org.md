# Outreach dispatch via [cron-job.org](https://cron-job.org) (Vercel Hobby)

Vercel **Hobby** only allows **once-per-day** [Vercel Cron](https://vercel.com/docs/cron-jobs/usage-and-pricing) schedules. Automated outreach runs on **your** schedule by calling:

`GET /api/internal/outreach-dispatch`

Use a free external scheduler (this guide uses **cron-job.org**) with a **secret header**. The app accepts either:

- `x-outreach-dispatch-secret: <value>` → must match **`OUTREACH_DISPATCH_SECRET`** in Vercel, or  
- `Authorization: Bearer <value>` → must match **`CRON_SECRET`** in Vercel.

Set **at least one** of those env vars in production and **redeploy**.

## Before you start

1. **Vercel** → your project → **Settings** → **Environment Variables**  
   - Add **`OUTREACH_DISPATCH_SECRET`** (long random string; store it safely), **or** set **`CRON_SECRET`** and use the Bearer header below.  
2. **Redeploy** the project so the variable is available to serverless functions.  
3. Confirm `vercel.json` does **not** schedule `/api/internal/outreach-dispatch` (outreach is driven only by this external job + manual “send now” in the app).

## cron-job.org setup

1. Create a free account at [cron-job.org](https://cron-job.org).  
2. **Create cronjob** → **Title:** e.g. `Sponsorfi outreach dispatch`.  
3. **URL** (use your real production host, HTTPS):

   - Preferred: `https://sponsorfi.io/api/internal/outreach-dispatch`  
   - Or: `https://<your-project>.vercel.app/api/internal/outreach-dispatch`

4. **Schedule**  
   - Every **30 minutes**, or use cron expression: `*/30 * * * *` (times are **UTC** on most UIs—confirm in cron-job.org’s timezone setting).

5. **Request method:** **GET** (the route implements `GET` for cron).

6. **HTTP headers** (required — do **not** put the secret in the query string):

   **Option A — recommended**

   | Header name | Value |
   |-------------|--------|
   | `x-outreach-dispatch-secret` | Same string as `OUTREACH_DISPATCH_SECRET` in Vercel |

   **Option B**

   | Header name | Value |
   |-------------|--------|
   | `Authorization` | `Bearer <CRON_SECRET>` (literal word `Bearer`, space, then your `CRON_SECRET` value) |

7. Save and **enable** the job.

8. Use **Run now** (or wait for the next slot) and check **Execution history**. You want **HTTP 200** and a JSON body with `"ok": true`.

## Behavior

- Each successful run uses the default **internal** limit of **one send per active live campaign** per execution (unless you change the code or use `POST` with a body—see `app/api/internal/outreach-dispatch/route.ts`).  
- Campaigns must be **live** (`outreachLive`) in the app.  
- Daily caps and suppression rules still apply (`sendCampaignNow` + quota tables).

## Troubleshooting

| Symptom | What to check |
|--------|----------------|
| **401** | Missing/wrong header; secret not set in Vercel or deployment stale (redeploy after env change). |
| **503** | `SUPABASE_SERVICE_ROLE_KEY` or other server config missing. |
| **200** but `sent: 0` / **`campaignsProcessed: 0`** | No **active** campaign with **Go live** (`outreachLive`), daily cap, no unsent verified-safe leads, or all recipients already sent/suppressed. If you expect work: confirm the campaign is toggled live in the app, lists have verified-safe leads, and production is deployed with dispatch loading campaign `payload` (required to read `outreachLive`). |
| Timeout | cron-job.org may cut long requests; keep dispatch under their limit; check Vercel function logs. |

## Peer warmup pool (`/api/internal/warmup-peer-process`)

Same authentication as outreach dispatch: header `x-outreach-dispatch-secret` matching `OUTREACH_DISPATCH_SECRET`, or `Authorization: Bearer` matching `CRON_SECRET`.

Schedule this URL on **cron-job.org** (e.g. every **30–60 minutes** UTC) so the partner mailbox can process opens, stars, replies, and spam-folder rescues. Requires:

- Supabase migration `010_warmup_peer_network.sql`
- Env: `WARMUP_PEER_EMAIL`, `WARMUP_PEER_EMAIL_PASSWORD`, and optional IMAP/SMTP overrides (see `.env.example`)

## References

- Route: `app/api/internal/outreach-dispatch/route.ts`  
- Peer warmup: `app/api/internal/warmup-peer-process/route.ts`  
- Env template: `.env.example` (`OUTREACH_DISPATCH_SECRET`, `CRON_SECRET`)
