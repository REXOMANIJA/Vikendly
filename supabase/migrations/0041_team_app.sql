-- Vikendly 0041: team app ("Vikendly Tim") – one inbox card per person, who handles it,
-- notes, "call again" reminders, and push notifications on the team's phones.
-- Run in Supabase → SQL Editor. Safe to run more than once.

-- ───────────── 1. Phone numbers compared the same way however they were typed ─────────────
-- "064 123 4567" = "+381 64 1234567" = "00381641234567" → "381641234567"
-- (same rule as phoneKey in lib/contacts.ts)
create or replace function public.phone_key(p text) returns text
language sql immutable set search_path = '' as $$
  select case
    when d is null or length(d) < 6 then null
    when d like '00%' then substr(d, 3)
    when d like '381%' then d
    when d like '0%' then '381' || substr(d, 2)
    when length(d) <= 9 then '381' || d
    else d
  end
  from (select nullif(regexp_replace(coalesce(p, ''), '\D', '', 'g'), '') as d) x;
$$;

-- ───────────── 2. Contacts: one per person (guest or owner) ─────────────

create table if not exists public.contacts (
  id            uuid primary key default gen_random_uuid(),
  phone_key     text unique,
  email_key     text,
  name          text not null,
  phone         text,
  email         text,
  -- Which admin is handling this person (null = nobody yet)
  assigned_to   uuid references auth.users (id) on delete set null,
  -- "Call again at…" reminder, and when the reminder was sent
  next_call_at  timestamptz,
  reminded_at   timestamptz,
  created_at    timestamptz not null default now(),
  last_seen_at  timestamptz not null default now()
);
create index if not exists contacts_email_idx on public.contacts (email_key);
create index if not exists contacts_next_call_idx on public.contacts (next_call_at) where next_call_at is not null;

alter table public.contacts enable row level security;
drop policy if exists "Admins manage contacts" on public.contacts;
create policy "Admins manage contacts" on public.contacts
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
grant select, insert, update, delete on public.contacts to authenticated;

alter table public.booking_requests   add column if not exists contact_id uuid references public.contacts (id) on delete set null;
alter table public.owner_applications add column if not exists contact_id uuid references public.contacts (id) on delete set null;
create index if not exists booking_requests_contact_idx   on public.booking_requests (contact_id);
create index if not exists owner_applications_contact_idx on public.owner_applications (contact_id);

-- Notes the team writes after a call
create table if not exists public.contact_notes (
  id          uuid primary key default gen_random_uuid(),
  contact_id  uuid not null references public.contacts (id) on delete cascade,
  author      uuid default auth.uid() references auth.users (id) on delete set null,
  body        text not null check (char_length(body) between 1 and 2000),
  created_at  timestamptz not null default now()
);
create index if not exists contact_notes_contact_idx on public.contact_notes (contact_id, created_at);
alter table public.contact_notes enable row level security;
drop policy if exists "Admins manage notes" on public.contact_notes;
create policy "Admins manage notes" on public.contact_notes
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
grant select, insert, update, delete on public.contact_notes to authenticated;

-- Finds the person by phone (or e-mail) or adds them; keeps the newest name.
-- Internal: only used by the trigger below and the fill-in at the end.
create or replace function public.contact_for(p_name text, p_phone text, p_email text, p_at timestamptz)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_key   text := public.phone_key(p_phone);
  v_email text := lower(nullif(trim(coalesce(p_email, '')), ''));
  v_id    uuid;
begin
  if v_key is null and v_email is null then return null; end if;
  if v_key is not null then
    select id into v_id from public.contacts where phone_key = v_key;
  end if;
  if v_id is null and v_email is not null then
    select id into v_id from public.contacts where email_key = v_email order by created_at limit 1;
  end if;

  if v_id is null then
    insert into public.contacts (phone_key, email_key, name, phone, email, created_at, last_seen_at)
    values (v_key, v_email, coalesce(nullif(trim(p_name), ''), '?'), p_phone, v_email, p_at, p_at)
    on conflict (phone_key) do update set last_seen_at = greatest(public.contacts.last_seen_at, excluded.last_seen_at)
    returning id into v_id;
  else
    update public.contacts c set
      name         = case when p_at >= c.last_seen_at and nullif(trim(p_name), '') is not null then trim(p_name) else c.name end,
      phone        = coalesce(c.phone, p_phone),
      phone_key    = coalesce(c.phone_key, v_key),
      email        = coalesce(c.email, v_email),
      email_key    = coalesce(c.email_key, v_email),
      created_at   = least(c.created_at, p_at),
      last_seen_at = greatest(c.last_seen_at, p_at)
    where c.id = v_id;
  end if;
  return v_id;
end $$;
revoke execute on function public.contact_for(text, text, text, timestamptz) from public, anon, authenticated;

-- Every new booking request / owner application is linked to its person
create or replace function public.link_contact() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.contact_id := public.contact_for(new.name, new.phone, to_jsonb(new) ->> 'email', now());
  return new;
end $$;
revoke execute on function public.link_contact() from public, anon, authenticated;

drop trigger if exists link_contact on public.booking_requests;
create trigger link_contact before insert on public.booking_requests
  for each row execute function public.link_contact();
drop trigger if exists link_contact on public.owner_applications;
create trigger link_contact before insert on public.owner_applications
  for each row execute function public.link_contact();

-- ───────────── 3. The team: names shown in the app ─────────────

alter table public.admins add column if not exists display_name text
  check (display_name is null or char_length(display_name) between 1 and 40);

drop policy if exists "Admins can set their own name" on public.admins;
create policy "Admins can set their own name" on public.admins
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
grant update (display_name) on public.admins to authenticated;

create or replace function public.admin_team()
returns table (user_id uuid, name text, email text)
language sql stable security definer set search_path = '' as $$
  select a.user_id, coalesce(nullif(trim(a.display_name), ''), split_part(u.email, '@', 1)), u.email::text
  from public.admins a join auth.users u on u.id = a.user_id
  where public.is_admin()
  order by a.created_at;
$$;
revoke execute on function public.admin_team() from public, anon;
grant execute on function public.admin_team() to authenticated;

-- ───────────── 4. Push notifications ─────────────

-- Each phone/computer that turned notifications on
create table if not exists public.push_subscriptions (
  endpoint    text primary key check (char_length(endpoint) < 1000),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  p256dh      text not null,
  auth        text not null,
  device      text,
  created_at  timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
drop policy if exists "Admins manage their own devices" on public.push_subscriptions;
create policy "Admins manage their own devices" on public.push_subscriptions
  for all to authenticated
  using (user_id = (select auth.uid()) and (select public.is_admin()))
  with check (user_id = (select auth.uid()) and (select public.is_admin()));
grant select, insert, update, delete on public.push_subscriptions to authenticated;

-- The website's server proves itself with PUSH_SECRET (Vercel setting); only its hash is stored here.
create table if not exists public.app_secrets (
  name  text primary key,
  hash  text not null
);
alter table public.app_secrets enable row level security;   -- no policies: nobody reads it directly
revoke all on public.app_secrets from anon, authenticated;
insert into public.app_secrets (name, hash)
values ('push', 'cf6bac2e2e0d9b326ba4303297df36bd790d21fffec977f913b270461baa5362')
on conflict (name) do update set hash = excluded.hash;

create or replace function public.push_secret_ok(p_secret text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.app_secrets
    where name = 'push' and hash = encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex')
  );
$$;
revoke execute on function public.push_secret_ok(text) from public, anon, authenticated;

-- For a new request/application: which person it is, whether they already wrote in the last
-- 7 days (then no second notification), and the devices to notify.
create or replace function public.push_prepare(p_secret text, p_phone text, p_email text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_key   text := public.phone_key(p_phone);
  v_email text := lower(nullif(trim(coalesce(p_email, '')), ''));
  v_id    uuid;
  v_recent int := 0;
begin
  if not public.push_secret_ok(p_secret) then return null; end if;
  if v_key is not null then select id into v_id from public.contacts where phone_key = v_key; end if;
  if v_id is null and v_email is not null then
    select id into v_id from public.contacts where email_key = v_email order by created_at limit 1;
  end if;
  if v_id is not null then
    select (select count(*) from public.booking_requests where contact_id = v_id and created_at > now() - interval '7 days')
         + (select count(*) from public.owner_applications where contact_id = v_id and created_at > now() - interval '7 days')
      into v_recent;
  end if;
  return jsonb_build_object(
    'contact_id', v_id,
    'repeat', v_recent > 1,
    'targets', coalesce((select jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth, 'user_id', s.user_id))
                         from public.push_subscriptions s), '[]'::jsonb)
  );
end $$;
revoke execute on function public.push_prepare(text, text, text) from public;
grant execute on function public.push_prepare(text, text, text) to anon, authenticated;

-- A phone that uninstalled the app or turned notifications off: forget it
create or replace function public.push_drop(p_secret text, p_endpoint text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.push_secret_ok(p_secret) then
    delete from public.push_subscriptions where endpoint = p_endpoint;
  end if;
end $$;
revoke execute on function public.push_drop(text, text) from public;
grant execute on function public.push_drop(text, text) to anon, authenticated;

-- "Call again" reminders that are due: returned once each, with the devices to notify
create or replace function public.due_reminders(p_secret text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_due jsonb;
begin
  if not public.push_secret_ok(p_secret) then return null; end if;
  with due as (
    update public.contacts c set reminded_at = now()
    where c.next_call_at <= now() and (c.reminded_at is null or c.reminded_at < c.next_call_at)
    returning c.id, c.name, c.phone, c.assigned_to
  )
  select coalesce(jsonb_agg(jsonb_build_object('contact_id', id, 'name', name, 'phone', phone, 'assigned_to', assigned_to)), '[]'::jsonb)
    into v_due from due;
  return jsonb_build_object(
    'due', v_due,
    'targets', coalesce((select jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth, 'user_id', s.user_id))
                         from public.push_subscriptions s), '[]'::jsonb)
  );
end $$;
revoke execute on function public.due_reminders(text) from public;
grant execute on function public.due_reminders(text) to anon, authenticated;

-- ───────────── 5. Link everyone who already wrote (oldest first) ─────────────
do $$
declare r record;
begin
  for r in
    select 'b' as t, id, name, phone, email, created_at from public.booking_requests where contact_id is null
    union all
    select 'o', id, name, phone, null, created_at from public.owner_applications where contact_id is null
    order by created_at
  loop
    if r.t = 'b' then
      update public.booking_requests set contact_id = public.contact_for(r.name, r.phone, r.email, r.created_at) where id = r.id;
    else
      update public.owner_applications set contact_id = public.contact_for(r.name, r.phone, null, r.created_at) where id = r.id;
    end if;
  end loop;
end $$;

-- ───────────── 6. Check for due reminders every 5 minutes ─────────────
-- Needs the pg_cron and pg_net extensions. If this part fails, turn them on in
-- Supabase → Database → Extensions and run this file again (everything above stays as it is).
do $$
begin
  create extension if not exists pg_cron with schema pg_catalog;
  create extension if not exists pg_net with schema extensions;
  perform cron.schedule('vikendly-reminders', '*/5 * * * *',
    $job$ select net.http_get('https://vikendly.com/api/push/reminders') $job$);
exception when others then
  raise notice 'Podsetnici nisu uključeni: uključite pg_cron i pg_net (Database → Extensions) pa pokrenite fajl ponovo. (%)', sqlerrm;
end $$;
