-- Vikendly 0047: STD Marković – kuće za uživanje (Lukavac, Valjevo) priced per person.
-- Run once in Supabase → SQL Editor, AFTER 0046 (price per person). Safe to run twice.
--
-- From the owner (11 Dec 2026): the house sleeps 6, suits small celebrations up to 20 people,
-- €30 per person a day; "kuća 2" (burići: summer place with kitchen, bathroom and two wooden
-- cabins) sleeps 4, €20 per person. Vikendly adds 15%, rounded: €35 and €23 per person per night.
-- Only the people who sleep there are charged (no day pricing); the 20 is shown as the daytime
-- limit. No minimum number of people (not given by the owner).

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'house_units' and column_name = 'per_person'
  ) then
    raise exception 'Run migration 0046 (price per person) first.';
  end if;

  -- The house (6 beds)
  update public.house_units set
    per_person = true, min_guests = null, day_pricing = false, price_tiers = '[]'::jsonb,
    weekday_price = 35, weekend_price = 35,
    capacity = 6, day_capacity = 20, parties_allowed = true
  where id = 'e74fb3e0-ff56-4697-933c-33ac952977d5';

  -- Burići (4 beds)
  update public.house_units set
    per_person = true, min_guests = null, day_pricing = false, price_tiers = '[]'::jsonb,
    weekday_price = 23, weekend_price = 23,
    capacity = 4, parties_allowed = true
  where id = '0ad07900-260c-44e5-89fe-da06c26ff93a';

  -- The listing's own numbers follow from its units (as admin saves them): lowest price per
  -- person, up to 20 people during the day, parties allowed
  update public.houses set
    per_person = false, min_guests = null,
    capacity = 10, day_capacity = 20, weekday_price = 23, weekend_price = 23, parties_allowed = true
  where id = 'cdb26e7b-be09-4512-a523-6df03716a3b3';
end
$$;

-- Check: two rows, per_person = true, prices 35 and 23
select name, capacity, day_capacity, per_person, weekday_price, weekend_price
from public.house_units
where house_id = 'cdb26e7b-be09-4512-a523-6df03716a3b3'
order by sort_order;
