-- Track and enforce per-user monthly email verification usage.
-- Hard limit is enforced by API route via reserve_email_verification_quota(...).

create table if not exists public.email_verification_usage (
  clerk_user_id text not null,
  usage_month date not null,
  used_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (clerk_user_id, usage_month)
);

create index if not exists email_verification_usage_month_idx
  on public.email_verification_usage (usage_month);

comment on table public.email_verification_usage is
  'Per-user monthly DeBounce verification usage counters';

alter table public.email_verification_usage enable row level security;
revoke all on public.email_verification_usage from anon, authenticated;

create or replace function public.reserve_email_verification_quota(
  p_clerk_user_id text,
  p_requested integer,
  p_monthly_limit integer default 200
)
returns table (
  allowed boolean,
  used integer,
  remaining integer
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_month date := date_trunc('month', now())::date;
  v_used integer := 0;
begin
  if p_requested is null or p_requested <= 0 then
    return query select true, 0, greatest(p_monthly_limit, 0);
    return;
  end if;

  insert into public.email_verification_usage (clerk_user_id, usage_month, used_count)
  values (p_clerk_user_id, v_month, 0)
  on conflict (clerk_user_id, usage_month) do nothing;

  select u.used_count
  into v_used
  from public.email_verification_usage u
  where u.clerk_user_id = p_clerk_user_id
    and u.usage_month = v_month
  for update;

  if v_used + p_requested <= p_monthly_limit then
    update public.email_verification_usage
    set used_count = v_used + p_requested,
        updated_at = now()
    where clerk_user_id = p_clerk_user_id
      and usage_month = v_month;

    return query
      select
        true as allowed,
        (v_used + p_requested) as used,
        greatest(p_monthly_limit - (v_used + p_requested), 0) as remaining;
    return;
  end if;

  return query
    select
      false as allowed,
      v_used as used,
      greatest(p_monthly_limit - v_used, 0) as remaining;
end;
$$;

revoke all on function public.reserve_email_verification_quota(text, integer, integer)
  from public, anon, authenticated;
