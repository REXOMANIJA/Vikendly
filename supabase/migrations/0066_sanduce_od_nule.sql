-- Vikendly 0066: Sanduče starts clean, and one application per owner.
-- Run in Supabase → SQL Editor. Safe to run twice.
--
-- 1. owner_applications.archived_at: every owner application that exists now (site + Meta) is
--    archived – it stays in admin → Prijave vlasnika, but no longer shows in Sanduče.
--    Offers from "Pomoć za Barič" (source 'pomoc') stay in Sanduče.
-- 2. Same person applies again on the site within 7 days of their last application: no second
--    application. The old one gets repeated_at/repeat_count, and the card gets a note
--    "Ponovo se prijavio/la" (with the new text if it differs). No second phone notification.

-- ───────────── 1. Archive what is there now ─────────────
alter table public.owner_applications add column if not exists archived_at timestamptz;
alter table public.owner_applications add column if not exists repeated_at timestamptz;
alter table public.owner_applications add column if not exists repeat_count int not null default 0;

-- Only the first run archives (a second run finds a row already archived and does nothing)
do $$
begin
  if not exists (select 1 from public.owner_applications where archived_at is not null) then
    update public.owner_applications set archived_at = now() where source <> 'pomoc';
    -- "Pozovi ponovo" reminders for owners from the old list (people who never sent a booking request)
    update public.contacts c set next_call_at = null
     where c.next_call_at is not null
       and not exists (select 1 from public.booking_requests b where b.contact_id = c.id)
       and not exists (select 1 from public.owner_applications a where a.contact_id = c.id and a.archived_at is null);
  end if;
end $$;

-- ───────────── 2. A second application within 7 days ─────────────
-- Runs after link_contact (triggers run in name order), so new.contact_id is already set.
create or replace function public.merge_repeat_application() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_old  public.owner_applications%rowtype;
  v_text text;
begin
  if new.contact_id is null or coalesce(new.source, 'site') <> 'site' then return new; end if;

  select * into v_old from public.owner_applications
   where contact_id = new.contact_id and archived_at is null and source = 'site'
     and greatest(created_at, coalesce(repeated_at, created_at)) > now() - interval '7 days'
   order by created_at desc limit 1;
  if not found then return new; end if;

  update public.owner_applications
     set repeated_at = now(), repeat_count = repeat_count + 1
   where id = v_old.id;

  v_text := 'Ponovo se prijavio/la preko sajta.';
  if new.location is distinct from v_old.location then v_text := v_text || E'\nMesto: ' || new.location; end if;
  if new.description is distinct from v_old.description and new.description <> '—' then
    v_text := v_text || E'\nPoruka: ' || left(new.description, 1500);
  end if;
  insert into public.contact_notes (contact_id, body, author) values (new.contact_id, left(v_text, 2000), null);

  return null; -- the new row is not saved
end $$;
revoke execute on function public.merge_repeat_application() from public, anon, authenticated;

drop trigger if exists merge_repeat on public.owner_applications;
create trigger merge_repeat before insert on public.owner_applications
  for each row execute function public.merge_repeat_application();

-- No second phone notification for a repeat (redefined from 0041; only the count changed)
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
         + 2 * (select count(*) from public.owner_applications where contact_id = v_id and repeated_at > now() - interval '1 minute')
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
