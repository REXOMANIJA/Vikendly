-- 0044: morning summary at 9:00 (Belgrade) on the team's phones.
-- The 5-minute job (/api/push/reminders, migration 0041) asks morning_summary(); between 9:00 and
-- 12:00 the first call of the day gets the numbers (and marks the day as sent), every other call
-- gets null. So it is sent once a day, also if 9:00 itself was missed. Safe to run twice.

create table if not exists public.morning_sent (
  day     date primary key,
  sent_at timestamptz not null default now()
);
alter table public.morning_sent enable row level security; -- nobody reads it directly

create or replace function public.morning_summary(p_secret text, p_force boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_now   timestamp := now() at time zone 'Europe/Belgrade';
  v_today date := (now() at time zone 'Europe/Belgrade')::date;
  v_end   timestamptz := ((v_today + 1)::timestamp at time zone 'Europe/Belgrade');
begin
  if not public.push_secret_ok(p_secret) then return null; end if;
  if not p_force then
    if v_now::time < '09:00' or v_now::time >= '12:00' then return null; end if;
    insert into public.morning_sent (day) values (v_today) on conflict (day) do nothing;
    if not found then return null; end if; -- already sent today
  end if;

  return jsonb_build_object(
    -- Guests
    'new_bookings', (select count(*) from public.booking_requests where status = 'new'),
    'bookings_waiting', (select count(*) from public.booking_requests
                         where status = 'contacted' and created_at < now() - interval '2 days' and check_in >= v_today),
    'arrivals_today', (select coalesce(jsonb_agg(house_name order by house_name), '[]'::jsonb) from public.booking_requests
                       where status = 'confirmed' and check_in = v_today),
    'arrivals_tomorrow', (select coalesce(jsonb_agg(house_name order by house_name), '[]'::jsonb) from public.booking_requests
                          where status = 'confirmed' and check_in = v_today + 1),
    -- Stays that ended yesterday or today and have no review link yet
    'review_links', (select count(*) from public.booking_requests b
                     where b.status = 'confirmed' and b.check_out between v_today - 1 and v_today
                       and not exists (select 1 from public.reviews r where r.booking_request_id = b.id)),
    'reviews_pending', (select count(*) from public.reviews where status = 'submitted'),
    -- Owners
    'new_owners', (select count(*) from public.owner_applications where status = 'new'),
    'owners_old', (select count(*) from public.owner_applications where status = 'new' and created_at < now() - interval '1 day'),
    -- Calls ("pozovi ponovo") for today, and the ones whose time passed without "Obavljeno"
    'calls', (select coalesce(jsonb_agg(jsonb_build_object('assigned_to', assigned_to, 'overdue', next_call_at < now())), '[]'::jsonb)
              from public.contacts where next_call_at is not null and next_call_at < v_end),
    'targets', coalesce((select jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth, 'user_id', s.user_id))
                         from public.push_subscriptions s), '[]'::jsonb)
  );
end $$;
revoke execute on function public.morning_summary(text, boolean) from public;
grant execute on function public.morning_summary(text, boolean) to anon, authenticated;
