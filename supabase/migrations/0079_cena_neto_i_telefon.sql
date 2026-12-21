-- Vikendly 0079 (21 Dec 2026):
-- 1) A house can be saved in admin without the owner's phone again. The save function always writes the phone
--    to house_owner_contacts, and its check (6–40 characters) refused an empty one: a draft without a phone
--    (e.g. Zov Golije) could not be saved at all. Publishing still requires a phone (lib/house-publish.ts).
-- 2) Zov Golije: when an owner gives a net price ("add your margin"), the site price is net ÷ 0.85, so that our
--    15 % of the site price leaves the owner exactly their price. 0072 used net × 1.15: €60 → €69; correct is
--    €60 ÷ 0.85 = €70.59 → €71.
-- Run once in Supabase → SQL Editor. Safe to run twice.

alter table public.house_owner_contacts drop constraint if exists house_owner_contacts_phone_check;
alter table public.house_owner_contacts add constraint house_owner_contacts_phone_check
  check (phone = '' or char_length(phone) between 6 and 40);

update public.house_units u set weekday_price = 71, weekend_price = 71
from public.houses h
where u.house_id = h.id and h.slug = 'zov-golije' and u.weekday_price = 69 and u.weekend_price = 69;

update public.houses set weekday_price = 71, weekend_price = 71
where slug = 'zov-golije' and weekday_price = 69 and weekend_price = 69;
