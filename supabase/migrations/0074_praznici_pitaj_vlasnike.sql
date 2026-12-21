-- 0074: Admin → Praznici → "Pitajte vlasnike"
-- Remembers, per holiday and house, whether the team asked the owner and what they answered
-- (asked / free / busy), the price they gave and a short note. Admins only; the public site
-- never reads it (it shows ticked houses from holiday_houses and prices from house_special_prices).
-- Safe to run twice.

create table if not exists public.holiday_owner_answers (
  holiday_id  uuid not null references public.holidays (id) on delete cascade,
  house_id    uuid not null references public.houses (id) on delete cascade,
  status      text not null default 'asked' check (status in ('asked', 'free', 'busy')),
  note        text not null default '' check (char_length(note) <= 300),
  asked_at    timestamptz,
  updated_at  timestamptz not null default now(),
  primary key (holiday_id, house_id)
);

alter table public.holiday_owner_answers enable row level security;
drop policy if exists "Admins manage holiday owner answers" on public.holiday_owner_answers;
create policy "Admins manage holiday owner answers" on public.holiday_owner_answers
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
grant select, insert, update, delete on public.holiday_owner_answers to authenticated;
revoke all on public.holiday_owner_answers from anon;
