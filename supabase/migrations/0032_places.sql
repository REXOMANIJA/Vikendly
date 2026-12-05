-- 0032: "Mesta" – the guide's list of places worth seeing (viewpoints, peaks, rivers, beaches,
-- monasteries, trails…), each a pin on the map. Every house page then shows the places near it
-- automatically ("Šta je u blizini"), worked out from the house pin and the place pin, so the
-- admin no longer writes that list by hand.
--
-- importance: 3 = main attraction (shown to houses up to ~60 min by car),
--             2 = worth seeing (~30 min), 1 = local spot (~15 min). Rules live in lib/places.ts.
-- Safe to run twice.

create table if not exists public.places (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique,                 -- for the future page /mesta/<slug>; fixed after creation
  name_sr        text not null,
  name_en        text not null default '',             -- empty = use the Serbian name
  kind           text not null,
  importance     smallint not null default 2,
  lat            double precision not null,
  lng            double precision not null,
  description_sr text not null default '',
  description_en text not null default '',
  destination_id text references public.destinations(id) on delete set null,
  image_url      text,
  image_credit   text not null default '',             -- author + licence, e.g. "Foto: Ime Prezime, CC BY-SA 4.0"
  link_url       text not null default '',             -- e.g. the trail on Wikiloc, or the official site
  route          jsonb,                                -- trails: the path as lines [[[lng, lat], …], …]
  route_km       numeric(6,1),                         -- trails: length
  route_source   text not null default '',             -- 'osm:<relation id>' or 'gpx'
  is_published   boolean not null default true,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

alter table public.places drop constraint if exists places_kind_check;
alter table public.places add constraint places_kind_check check (kind in (
  'viewpoint', 'peak', 'river', 'beach', 'lake', 'waterfall', 'cave', 'canyon', 'nature',
  'monastery', 'monument', 'fortress', 'village', 'spa', 'trail', 'ski'
));
alter table public.places drop constraint if exists places_importance_check;
alter table public.places add constraint places_importance_check check (importance between 1 and 3);
alter table public.places drop constraint if exists places_location_check;
alter table public.places add constraint places_location_check
  check (lat between -90 and 90 and lng between -180 and 180);
alter table public.places drop constraint if exists places_text_check;
alter table public.places add constraint places_text_check check (
  char_length(name_sr) between 2 and 80 and char_length(name_en) <= 80
  and char_length(description_sr) <= 2000 and char_length(description_en) <= 2000
  and char_length(link_url) <= 500 and char_length(image_credit) <= 200
);

-- In case an earlier copy of this file was run before trails were added
alter table public.places add column if not exists route jsonb;
alter table public.places add column if not exists route_km numeric(6,1);
alter table public.places add column if not exists route_source text not null default '';

create index if not exists places_destination_idx on public.places (destination_id);

alter table public.places enable row level security;

-- Visitors (anon) may not call is_admin(), so their read rule must not mention it
drop policy if exists "Anyone can read published places" on public.places;
create policy "Anyone can read published places" on public.places
  for select using (is_published);
drop policy if exists "Admins can read all places" on public.places;
create policy "Admins can read all places" on public.places
  for select to authenticated using ((select public.is_admin()));
drop policy if exists "Admins can add places" on public.places;
create policy "Admins can add places" on public.places
  for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "Admins can edit places" on public.places;
create policy "Admins can edit places" on public.places
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admins can delete places" on public.places;
create policy "Admins can delete places" on public.places
  for delete to authenticated using ((select public.is_admin()));

grant select on public.places to anon, authenticated;
grant insert, update, delete on public.places to authenticated;

-- ───────────── Destination guide pages (/destinacije/<slug>) ─────────────
-- A short line under the name, the story ("why go, when, for whom") and the centre of the
-- destination: places are listed on its page by travel time from the centre, using the same
-- importance rules as for houses (lib/places.ts).

alter table public.destinations add column if not exists tagline_sr text not null default '';
alter table public.destinations add column if not exists tagline_en text not null default '';
alter table public.destinations add column if not exists story_sr text not null default '';
alter table public.destinations add column if not exists story_en text not null default '';
alter table public.destinations add column if not exists lat double precision;
alter table public.destinations add column if not exists lng double precision;

alter table public.destinations drop constraint if exists destinations_guide_text_check;
alter table public.destinations add constraint destinations_guide_text_check check (
  char_length(tagline_sr) <= 160 and char_length(tagline_en) <= 160
  and char_length(story_sr) <= 8000 and char_length(story_en) <= 8000
);
