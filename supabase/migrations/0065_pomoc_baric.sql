-- Vikendly 0065: "Pomoć za Barič" – free places to stay for families left without a home.
-- Run in Supabase → SQL Editor. Safe to run twice.
--
-- 1. aid_places: free places the team publishes (a house, a floor, an apartment…), shown on
--    /pomoc-baric. The host's name and phone are private (admins only).
-- 2. aid_requests: "I need a place" requests from the same page, no dates, no price.
-- 3. owner_applications.source 'pomoc': people offering a place from that page land in Sanduče.

-- ───────────── 1. Free places ─────────────
create table if not exists public.aid_places (
  id             uuid primary key default gen_random_uuid(),
  title          text not null check (char_length(title) between 2 and 100),
  town           text not null default '' check (char_length(town) <= 100),
  -- How many people can stay
  capacity       int not null default 1 check (capacity between 1 and 100),
  description_sr text not null default '' check (char_length(description_sr) <= 2000),
  description_en text not null default '' check (char_length(description_en) <= 2000),
  image_url      text check (image_url is null or char_length(image_url) <= 500),
  -- Private: who offers it (never readable with the public key)
  host_name      text not null default '' check (char_length(host_name) <= 120),
  host_phone     text not null default '' check (char_length(host_phone) <= 40),
  -- Shown on the site; switched off once the place is taken
  is_active      boolean not null default true,
  sort_order     int not null default 0,
  created_at     timestamptz not null default now()
);

alter table public.aid_places enable row level security;
drop policy if exists "Anyone can read active aid places" on public.aid_places;
create policy "Anyone can read active aid places" on public.aid_places
  for select to anon using (is_active);
drop policy if exists "Admins manage aid places" on public.aid_places;
create policy "Admins manage aid places" on public.aid_places
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- Public key: every column except the host's name and phone
revoke all on public.aid_places from anon;
grant select (id, title, town, capacity, description_sr, description_en, image_url, is_active, sort_order, created_at)
  on public.aid_places to anon;
grant select, insert, update, delete on public.aid_places to authenticated;

-- ───────────── 2. Requests for a place ─────────────
create table if not exists public.aid_requests (
  id          uuid primary key default gen_random_uuid(),
  -- The place they asked for (empty = any place)
  place_id    uuid references public.aid_places (id) on delete set null,
  place_title text not null default '' check (char_length(place_title) <= 100),
  name        text not null check (char_length(name) between 2 and 120),
  phone       text not null check (char_length(phone) between 6 and 40),
  people      int not null check (people between 1 and 50),
  message     text check (message is null or char_length(message) <= 2000),
  locale      text not null default 'sr' check (locale in ('sr', 'en')),
  -- new → contacted (we called) → placed (they have a place) / closed
  status      text not null default 'new' check (status in ('new', 'contacted', 'placed', 'closed')),
  note        text not null default '' check (char_length(note) <= 2000),
  created_at  timestamptz not null default now()
);
create index if not exists aid_requests_created_idx on public.aid_requests (created_at desc);

alter table public.aid_requests enable row level security;
drop policy if exists "Anyone can ask for an aid place" on public.aid_requests;
create policy "Anyone can ask for an aid place" on public.aid_requests
  for insert to anon, authenticated with check (status = 'new' and note = '');
drop policy if exists "Admins read aid requests" on public.aid_requests;
create policy "Admins read aid requests" on public.aid_requests
  for select to authenticated using ((select public.is_admin()));
drop policy if exists "Admins update aid requests" on public.aid_requests;
create policy "Admins update aid requests" on public.aid_requests
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admins delete aid requests" on public.aid_requests;
create policy "Admins delete aid requests" on public.aid_requests
  for delete to authenticated using ((select public.is_admin()));

grant insert on public.aid_requests to anon, authenticated;
grant select, update, delete on public.aid_requests to authenticated;

-- Same flood guard as booking requests (0009)
drop trigger if exists aid_requests_flood_guard on public.aid_requests;
create trigger aid_requests_flood_guard
  before insert on public.aid_requests
  for each row execute function public.refuse_floods('40');

-- ───────────── 3. Offers from the page → owner applications (Sanduče) ─────────────
alter table public.owner_applications drop constraint if exists owner_applications_source_check;
alter table public.owner_applications add constraint owner_applications_source_check
  check (source in ('site', 'meta', 'pomoc'));

drop policy if exists "Anyone can submit an owner application" on public.owner_applications;
create policy "Anyone can submit an owner application" on public.owner_applications
  for insert to anon, authenticated
  with check (status = 'new' and source in ('site', 'pomoc') and meta_lead_id is null);
