-- CAN-SPAM: physical mailing address on sender connection; recipient suppressions for opt-out.

alter table public.email_connections
  add column if not exists physical_address text;

comment on column public.email_connections.physical_address is
  'Valid postal address for commercial email compliance (CAN-SPAM); shown in message footer.';

create table if not exists public.email_outreach_suppressions (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null,
  connection_id uuid not null references public.email_connections (id) on delete cascade,
  recipient_email text not null,
  created_at timestamptz not null default now(),
  unique (connection_id, recipient_email)
);

create index if not exists email_outreach_suppressions_clerk_idx
  on public.email_outreach_suppressions (clerk_user_id);

comment on table public.email_outreach_suppressions is
  'Recipients who opted out of email from a given connected sender (connection_id).';

alter table public.email_outreach_suppressions enable row level security;
revoke all on public.email_outreach_suppressions from anon, authenticated;
