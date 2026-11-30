-- Vikendly 0027: "Šta kuća ima" – options guests care about that five houses were missing
-- (found in each house's description, rules and photos, 30 Nov 2026).
-- Run once in Supabase → SQL Editor. Safe to run twice: existing options are left alone,
-- a house that doesn't exist is skipped.
--
-- Not added on purpose (ask the owner first): Floris "Drva uključena" (wood is visible, but is it
-- included in the price?), 3 Mount View WiFi.

insert into public.house_amenities (house_id, amenity_id)
select h.id, x.amenity_id
from (values
  -- Kutak u Vraniću: brick bread oven and speakers in Letnjikovac, lawn with fruit trees,
  -- lamps along the paths, Letnjikovac for up to 70 people
  ('kutak-u-vranicu', 'bread_oven'),
  ('kutak-u-vranicu', 'sound_system'),
  ('kutak-u-vranicu', 'covered_area'),
  ('kutak-u-vranicu', 'garden'),
  ('kutak-u-vranicu', 'orchard'),
  ('kutak-u-vranicu', 'outdoor_lighting'),
  ('kutak-u-vranicu', 'large_dining'),

  -- Naša kuća Grocka: from the description (pool in summer, cauldron, table football, table
  -- tennis, toys, massage chair) and photos (play frame with slide, trampoline, loungers,
  -- dishwasher)
  ('nasa-kuca-grocka', 'pool'),
  ('nasa-kuca-grocka', 'cauldron'),
  ('nasa-kuca-grocka', 'foosball'),
  ('nasa-kuca-grocka', 'ping_pong'),
  ('nasa-kuca-grocka', 'toys'),
  ('nasa-kuca-grocka', 'massage_chair'),
  ('nasa-kuca-grocka', 'playground'),
  ('nasa-kuca-grocka', 'trampoline'),
  ('nasa-kuca-grocka', 'sun_loungers'),
  ('nasa-kuca-grocka', 'garden'),
  ('nasa-kuca-grocka', 'dishwasher'),

  -- Apartmani Ostojić: stream next to the yard, mountain view, small grill, balcony,
  -- hair dryer and towels (description), lawn with a wooden table
  ('apartmani-ostojic', 'kitchenette'),
  ('apartmani-ostojic', 'river_access'),
  ('apartmani-ostojic', 'mountain_view'),
  ('apartmani-ostojic', 'bbq'),
  ('apartmani-ostojic', 'balcony'),
  ('apartmani-ostojic', 'hair_dryer'),
  ('apartmani-ostojic', 'towels'),
  ('apartmani-ostojic', 'garden'),
  ('apartmani-ostojic', 'outdoor_furniture'),

  -- Floris: brick barbecue (also in the description), asphalt road to the house, wooden fence
  -- around the yard, ski slope 10 minutes by car, forest, benches and tables, yard lamp
  ('floris', 'bbq'),
  ('floris', 'asphalt_road'),
  ('floris', 'fenced_yard'),
  ('floris', 'near_ski'),
  ('floris', 'forest_view'),
  ('floris', 'outdoor_furniture'),
  ('floris', 'outdoor_lighting')
) as x(slug, amenity_id)
join public.houses h on h.slug = x.slug
where exists (select 1 from public.amenities a where a.id = x.amenity_id)
on conflict (house_id, amenity_id) do nothing;

-- Apartmani Ostojić has a kitchenette (hot plate, small fridge, kettle), not a full kitchen
delete from public.house_amenities ha
using public.houses h
where ha.house_id = h.id and h.slug = 'apartmani-ostojic' and ha.amenity_id = 'kitchen';
