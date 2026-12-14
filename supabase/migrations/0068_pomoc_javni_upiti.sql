-- Vikendly 0068: "Pomoć za Barič" – requests for a place can be shown on /pomoc-baric, so people
-- who can host see who needs help ("Traže smeštaj"). Needs 0065. Safe to run twice.
--
-- Only what the team approves is public: a first name, how many people, where, and a short text
-- the team writes. Full name, phone, message and notes stay private (admins only).
-- Also: the team can add a request they took by phone (admin → Pomoć Barič → "Dodajte upit").

alter table public.aid_requests add column if not exists area        text not null default '';
alter table public.aid_requests add column if not exists wants_public boolean not null default false;
alter table public.aid_requests add column if not exists is_public   boolean not null default false;
alter table public.aid_requests add column if not exists public_name text not null default '';
alter table public.aid_requests add column if not exists public_text text not null default '';

alter table public.aid_requests drop constraint if exists aid_requests_area_check;
alter table public.aid_requests add constraint aid_requests_area_check check (char_length(area) <= 200);
alter table public.aid_requests drop constraint if exists aid_requests_public_name_check;
alter table public.aid_requests add constraint aid_requests_public_name_check check (char_length(public_name) <= 60);
alter table public.aid_requests drop constraint if exists aid_requests_public_text_check;
alter table public.aid_requests add constraint aid_requests_public_text_check check (char_length(public_text) <= 600);

-- The site form may ask to be shown, but only the team switches it on
drop policy if exists "Anyone can ask for an aid place" on public.aid_requests;
create policy "Anyone can ask for an aid place" on public.aid_requests
  for insert to anon, authenticated
  with check (status = 'new' and note = '' and is_public = false and public_name = '' and public_text = '');

-- The team adds requests taken by phone
drop policy if exists "Admins add aid requests" on public.aid_requests;
create policy "Admins add aid requests" on public.aid_requests
  for insert to authenticated with check ((select public.is_admin()));

-- Public: approved requests that still need a place
drop policy if exists "Anyone can read public aid requests" on public.aid_requests;
create policy "Anyone can read public aid requests" on public.aid_requests
  for select to anon, authenticated using (is_public and status in ('new', 'contacted'));

revoke select on public.aid_requests from anon;
grant select (id, people, area, public_name, public_text, is_public, status, created_at) on public.aid_requests to anon;
