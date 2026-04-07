-- Campaign draft (lists, sender, template) keyed by Clerk user id — same pattern as user_onboarding.

create table if not exists public.user_campaign_outreach (
  clerk_user_id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

comment on table public.user_campaign_outreach is 'Per-user campaign outreach state (included lists, sender id, email template)';

alter table public.user_campaign_outreach enable row level security;

revoke all on public.user_campaign_outreach from anon, authenticated;
