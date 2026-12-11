-- Vikendly 0042: Meta (Facebook/Instagram) lead ads → Sanduče.
-- A lead from a Meta form becomes an owner application with source 'meta', linked to the same
-- person card as a site application (migration 0041). Run in Supabase → SQL Editor. Safe to run twice.

-- ───────────── 1. Where an application came from ─────────────
alter table public.owner_applications add column if not exists source text not null default 'site';
alter table public.owner_applications add column if not exists meta_lead_id text;
alter table public.owner_applications add column if not exists campaign text;   -- form / ad name
alter table public.owner_applications add column if not exists email text;

do $$ begin
  alter table public.owner_applications add constraint owner_applications_source_check check (source in ('site', 'meta'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.owner_applications add constraint owner_applications_campaign_len check (campaign is null or char_length(campaign) <= 300);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.owner_applications add constraint owner_applications_email_len check (email is null or char_length(email) <= 200);
exception when duplicate_object then null; end $$;
create unique index if not exists owner_applications_meta_lead_idx on public.owner_applications (meta_lead_id);

-- The site form may only send site applications
drop policy if exists "Anyone can submit an owner application" on public.owner_applications;
create policy "Anyone can submit an owner application" on public.owner_applications
  for insert to anon, authenticated
  with check (status = 'new' and source = 'site' and meta_lead_id is null);

-- ───────────── 2. Saving a Meta lead (website server only, PUSH_SECRET from 0041) ─────────────
-- Returns {inserted, contact_id}; a lead that is already saved is skipped (Meta may send it twice).
create or replace function public.meta_lead_save(p_secret text, p_lead jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_contact uuid;
begin
  if not public.push_secret_ok(p_secret) then return null; end if;
  insert into public.owner_applications
    (name, phone, email, location, description, locale, status, source, meta_lead_id, campaign, created_at)
  values (
    case when char_length(trim(coalesce(p_lead->>'name', ''))) >= 2 then left(trim(p_lead->>'name'), 120) else 'Meta lid' end,
    case when char_length(trim(coalesce(p_lead->>'phone', ''))) >= 6 then left(trim(p_lead->>'phone'), 40) else '(nema broja)' end,
    nullif(left(lower(trim(coalesce(p_lead->>'email', ''))), 200), ''),
    case when char_length(trim(coalesce(p_lead->>'location', ''))) >= 2 then left(trim(p_lead->>'location'), 200) else 'nije navedeno' end,
    left(coalesce(nullif(trim(p_lead->>'description'), ''), '—'), 2000),
    'sr', 'new', 'meta',
    p_lead->>'meta_lead_id',
    nullif(left(p_lead->>'campaign', 300), ''),
    coalesce((p_lead->>'created_at')::timestamptz, now())
  )
  on conflict (meta_lead_id) do nothing
  returning id, contact_id into v_id, v_contact;
  return jsonb_build_object('inserted', v_id is not null, 'contact_id', v_contact);
end $$;
revoke execute on function public.meta_lead_save(text, jsonb) from public;
grant execute on function public.meta_lead_save(text, jsonb) to anon, authenticated;

-- ───────────── 3. Last check with Meta (shown in admin → Podešavanja) ─────────────
create table if not exists public.meta_sync (
  id          int primary key default 1 check (id = 1),
  checked_at  timestamptz,
  ok          boolean,
  message     text,
  forms       int,
  imported    int,
  since       timestamptz
);
alter table public.meta_sync enable row level security;
drop policy if exists "Admins read Meta status" on public.meta_sync;
create policy "Admins read Meta status" on public.meta_sync for select to authenticated using ((select public.is_admin()));
grant select on public.meta_sync to authenticated;

create or replace function public.meta_sync_save(p_secret text, p_ok boolean, p_message text, p_forms int, p_imported int, p_since timestamptz)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.push_secret_ok(p_secret) then return; end if;
  insert into public.meta_sync (id, checked_at, ok, message, forms, imported, since)
  values (1, now(), p_ok, left(p_message, 500), p_forms, p_imported, p_since)
  on conflict (id) do update set
    checked_at = now(), ok = excluded.ok, message = excluded.message, forms = excluded.forms,
    imported = excluded.imported,
    -- "since" only moves forward after a successful check
    since = case when excluded.ok then excluded.since else public.meta_sync.since end;
end $$;
revoke execute on function public.meta_sync_save(text, boolean, text, int, int, timestamptz) from public;
grant execute on function public.meta_sync_save(text, boolean, text, int, int, timestamptz) to anon, authenticated;

-- Where to continue from, and when Meta was last asked (to never ask more than every 2 minutes)
create or replace function public.meta_sync_state(p_secret text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('since', since, 'checked_at', checked_at)
  from public.meta_sync where id = 1 and public.push_secret_ok(p_secret);
$$;
revoke execute on function public.meta_sync_state(text) from public;
grant execute on function public.meta_sync_state(text) to anon, authenticated;
