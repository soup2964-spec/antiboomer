-- Trial clock for users who never complete Stripe checkout; purge cron uses this + unpaid_user_purge_log.

alter table public.user_subscription
  add column if not exists trial_started_at timestamptz;

comment on column public.user_subscription.trial_started_at is
  'Set when a signed-in user is first recorded as unpaid (free, no Stripe customer). '
  'Purge job deletes accounts where this is older than the grace window and they still have not paid.';

-- Append-only audit of removed accounts (email preserved for your records).
create table if not exists public.unpaid_user_purge_log (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null,
  email text,
  trial_started_at timestamptz,
  purged_at timestamptz not null default now()
);

comment on table public.unpaid_user_purge_log is
  'Users removed after unpaid trial expired; inspect in Supabase Table Editor or export as CSV.';

create index if not exists unpaid_user_purge_log_purged_idx
  on public.unpaid_user_purge_log (purged_at desc);

alter table public.unpaid_user_purge_log enable row level security;
revoke all on public.unpaid_user_purge_log from anon, authenticated;
