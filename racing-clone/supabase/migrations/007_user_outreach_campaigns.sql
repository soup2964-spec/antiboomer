-- Multiple outreach campaigns per user + UTC daily send tally (shared cap across all campaigns).

create table if not exists public.user_outreach_campaigns (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null,
  name text not null default 'Campaign',
  is_active boolean not null default true,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists user_outreach_campaigns_user_idx
  on public.user_outreach_campaigns (clerk_user_id, updated_at desc);

comment on table public.user_outreach_campaigns is 'Multiple outreach campaigns per user (lists, sender, template); server writes via service role';

alter table public.user_outreach_campaigns enable row level security;

revoke all on public.user_outreach_campaigns from anon, authenticated;

-- Total sends per UTC calendar day, all campaigns combined (enforced in application).
create table if not exists public.user_outreach_daily_sends (
  clerk_user_id text not null,
  send_date date not null,
  sent_count integer not null default 0 check (sent_count >= 0),
  primary key (clerk_user_id, send_date)
);

comment on table public.user_outreach_daily_sends is 'Per-user UTC daily outreach send count; cap is MAX_OUTREACH_SENDS_PER_DAY in app';

alter table public.user_outreach_daily_sends enable row level security;

revoke all on public.user_outreach_daily_sends from anon, authenticated;

-- One row per legacy user into the new table (idempotent).
insert into public.user_outreach_campaigns (clerk_user_id, name, is_active, payload, updated_at)
select u.clerk_user_id, 'Campaign', true, u.payload, u.updated_at
from public.user_campaign_outreach u
where not exists (
  select 1 from public.user_outreach_campaigns c where c.clerk_user_id = u.clerk_user_id
);
