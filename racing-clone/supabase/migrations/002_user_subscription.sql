-- Subscription tier keyed by Clerk user id. Writes from Stripe webhooks (service role) only.

create table if not exists public.user_subscription (
  clerk_user_id text primary key,
  plan_tier text not null default 'free'
    check (plan_tier in ('free', 'amateur', 'pro')),
  stripe_customer_id text,
  stripe_subscription_id text,
  updated_at timestamptz not null default now()
);

comment on table public.user_subscription is 'Billing tier; updated by server (Stripe webhook), read via /api/me/subscription';

alter table public.user_subscription enable row level security;

revoke all on public.user_subscription from anon, authenticated;
