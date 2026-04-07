-- Encrypted app-password credentials for IMAP/SMTP (server-side only via service role).

create table if not exists public.email_connections (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null,
  email text not null,
  provider text not null
    check (provider in ('google', 'microsoft', 'imap')),
  imap_host text not null,
  imap_port int not null,
  imap_secure boolean not null default true,
  smtp_host text not null,
  smtp_port int not null,
  smtp_secure boolean not null default true,
  password_ciphertext text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (clerk_user_id, email)
);

create index if not exists email_connections_user_updated_idx
  on public.email_connections (clerk_user_id, updated_at desc);

comment on table public.email_connections is 'IMAP/SMTP mailbox credentials (AES-GCM ciphertext); used for future automated sends';

alter table public.email_connections enable row level security;

revoke all on public.email_connections from anon, authenticated;
