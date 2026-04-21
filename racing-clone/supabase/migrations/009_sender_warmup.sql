-- Gradual send ramp per connected mailbox (sender reputation) + per-connection daily tally.

alter table public.email_connections
  add column if not exists warmup_enabled boolean not null default false,
  add column if not exists warmup_started_at timestamptz null;

comment on column public.email_connections.warmup_enabled is
  'When true, outreach from this mailbox is capped by a rising daily curve from warmup_started_at.';
comment on column public.email_connections.warmup_started_at is
  'UTC moment the warmup schedule began; reset when user re-enables warmup after disabling.';

create table if not exists public.user_outreach_connection_daily_sends (
  clerk_user_id text not null,
  connection_id uuid not null references public.email_connections (id) on delete cascade,
  send_date date not null,
  sent_count int not null default 0 check (sent_count >= 0),
  primary key (clerk_user_id, connection_id, send_date)
);

create index if not exists user_outreach_conn_daily_user_date_idx
  on public.user_outreach_connection_daily_sends (clerk_user_id, send_date desc);

comment on table public.user_outreach_connection_daily_sends is
  'Per-mailbox daily outreach send counts (UTC date) for warmup enforcement.';

alter table public.user_outreach_connection_daily_sends enable row level security;
revoke all on public.user_outreach_connection_daily_sends from anon, authenticated;
