-- Run in Supabase SQL Editor (Dashboard → SQL) or via Supabase CLI.
-- Clerk user id is stored as text (e.g. user_xxx). Access only via service role from your API routes.

create table if not exists public.user_onboarding (
  clerk_user_id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_email_lists (
  id text primary key,
  clerk_user_id text not null,
  name text not null,
  leads jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists saved_email_lists_user_created_idx
  on public.saved_email_lists (clerk_user_id, created_at desc);

comment on table public.user_onboarding is 'Onboarding quiz answers keyed by Clerk user id';
comment on table public.saved_email_lists is 'Saved sponsor lead lists; leads JSON matches app LeadRow[]';

alter table public.user_onboarding enable row level security;
alter table public.saved_email_lists enable row level security;

-- No policies for anon/authenticated: only service_role (server) bypasses RLS.
revoke all on public.user_onboarding from anon, authenticated;
revoke all on public.saved_email_lists from anon, authenticated;
