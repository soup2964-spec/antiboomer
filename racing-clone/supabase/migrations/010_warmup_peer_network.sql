-- Opt-in peer warmup: user mailboxes send to a shared partner inbox; worker opens, flags, replies, rescues spam.

create table if not exists public.user_warmup_peer (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null,
  connection_id uuid not null references public.email_connections (id) on delete cascade,
  enabled boolean not null default true,
  last_ping_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (clerk_user_id, connection_id)
);

create index if not exists user_warmup_peer_user_idx on public.user_warmup_peer (clerk_user_id);

comment on table public.user_warmup_peer is
  'When enabled, cron may send a small ping from this connection to the warmup partner and process partner-side signals.';

create table if not exists public.warmup_peer_message_state (
  message_id text not null,
  clerk_user_id text not null,
  connection_id uuid not null references public.email_connections (id) on delete cascade,
  spam_rescued boolean not null default false,
  replied boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (message_id)
);

create index if not exists warmup_peer_message_state_user_idx on public.warmup_peer_message_state (clerk_user_id);

comment on table public.warmup_peer_message_state is
  'Idempotent state per RFC Message-ID for partner mailbox automation (open/flag/reply/spam rescue).';

alter table public.user_warmup_peer enable row level security;
alter table public.warmup_peer_message_state enable row level security;
revoke all on public.user_warmup_peer from anon, authenticated;
revoke all on public.warmup_peer_message_state from anon, authenticated;
