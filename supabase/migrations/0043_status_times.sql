-- 0043: when a request/application was first answered and when it was closed, and by whom
-- (admin → Statistika: "how fast we reply", "days from application to publishing", "who closed what").
-- Safe to run twice. Old rows stay empty: the times are only known from now on.

alter table public.booking_requests
  add column if not exists contacted_at timestamptz,
  add column if not exists closed_at timestamptz,
  add column if not exists closed_by uuid;

alter table public.owner_applications
  add column if not exists contacted_at timestamptz,
  add column if not exists closed_at timestamptz,
  add column if not exists closed_by uuid;

create or replace function public.stamp_status_times() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  closed text[] := case when tg_table_name = 'booking_requests'
    then array['confirmed', 'declined'] else array['published', 'rejected'] end;
begin
  if new.status is distinct from old.status then
    -- First move away from "new" = the first time someone from the team answered
    if old.status = 'new' and new.status <> 'new' and new.contacted_at is null then
      new.contacted_at := now();
    end if;
    if new.status = any (closed) then
      new.closed_at := now();
      new.closed_by := auth.uid();
    elsif old.status = any (closed) then
      new.closed_at := null;
      new.closed_by := null;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists stamp_status_times on public.booking_requests;
create trigger stamp_status_times before update of status on public.booking_requests
  for each row execute function public.stamp_status_times();

drop trigger if exists stamp_status_times on public.owner_applications;
create trigger stamp_status_times before update of status on public.owner_applications
  for each row execute function public.stamp_status_times();
