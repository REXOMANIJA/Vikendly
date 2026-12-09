-- 0035: real travel times for "Šta je u blizini" and the guide pages.
-- The admin measures them with OpenRouteService (roads and paths from OpenStreetMap) whenever a
-- house, place or destination is saved, or with "Izračunaj vremena puta" in admin → Mesta, and
-- stores them here. The site reads them; a pair that isn't here yet keeps the straight-line
-- estimate (lib/places.ts), so nothing breaks before this is run.
--
-- One row per trip from a pin (house, destination centre or place) to a place's pin. The key holds
-- both pins rounded to 5 decimals ("lat,lng>lat,lng"), so a moved pin simply becomes a new trip.
-- Null minutes = no route found that way (e.g. a peak with no road): the site estimates instead.
-- Safe to run twice.

create table if not exists public.travel_times (
  key          text primary key,
  car_minutes  real,
  car_km       real,
  walk_minutes real,
  walk_km      real,
  computed_at  timestamptz not null default now()
);

alter table public.travel_times drop constraint if exists travel_times_key_check;
alter table public.travel_times add constraint travel_times_key_check check (char_length(key) <= 80);

alter table public.travel_times enable row level security;

-- Visitors (anon) may not call is_admin(), so their read rule must not mention it
drop policy if exists "Anyone can read travel times" on public.travel_times;
create policy "Anyone can read travel times" on public.travel_times
  for select using (true);
drop policy if exists "Admins can add travel times" on public.travel_times;
create policy "Admins can add travel times" on public.travel_times
  for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "Admins can edit travel times" on public.travel_times;
create policy "Admins can edit travel times" on public.travel_times
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admins can delete travel times" on public.travel_times;
create policy "Admins can delete travel times" on public.travel_times
  for delete to authenticated using ((select public.is_admin()));

grant select on public.travel_times to anon, authenticated;
grant insert, update, delete on public.travel_times to authenticated;
