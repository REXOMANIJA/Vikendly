-- Vikendly 0037: new house "Vila Avramović" in Kumanica (Ivanjica), at the foot of Golija – added 10 Dec 2026,
-- NOT published.
-- Details from the owner (WhatsApp, 7 Dec 2026): 7 rooms in 3 houses about 10 m apart, 23 people in all,
-- outdoor pool 12 × 4 m in the yard, village area at the foot of Golija at 900 m, open all year, same price
-- every day, prices per room for the night only, food on request at extra cost.
--   4 four-bed rooms (double bed + 2 singles) €50, 1 three-bed room (double + single) €40,
--   2 double rooms (double bed) €30.
-- From their site vilaavramovic.com: every room has its own bathroom, central heating and a TV; restaurant
-- with 24 seats; half board with the night €35 per person; children under 3 free, 3–7 −50 %, 7–12 −30 %;
-- last 2.5 km is a gravel road, fine for cars all year; hiking trail above 1,500 m, zip line, adventure park.
-- Photos: from their site (owner's own), in public/images/houses/vila-avramovic/01.jpg … 21.jpg (01 = cover).
-- Photos with people were left out.
-- Map pin: centre of the village Kumanica (OpenStreetMap) – the team should move it to the house in admin.
-- Also adds the destination "Golija" (a house photo as its picture until the team adds a better one).
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice: skipped if the slug already exists.

insert into public.destinations (id, slug, name, country, sort_order, image_url)
select 'golija', 'golija', 'Golija', 'SR', 13, '/images/houses/vila-avramovic/03.jpg'
where not exists (select 1 from public.destinations where id = 'golija');

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'vila-avramovic') then
    return;
  end if;

  -- House fields follow the units (as admin's save does): 23 people, cheapest room €30
  insert into public.houses (
    slug, name, destination_id, capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'vila-avramovic', 'Vila Avramović', 'golija', 23, 7, 7,
    30, 30, 1,
    'Vila Avramović je planinski kutak u selu Kumanica kod Ivanjice, u podnožju Golije, na 900 metara nadmorske visine, u Parku prirode Golija. Sa imanja se pruža pogled na Mučanj, Javor i Goliju. Smeštaj čine tri kuće udaljene desetak metara jedna od druge, sa ukupno sedam soba za do 23 osobe: četiri četvorokrevetne (francuski ležaj i dva singl kreveta), jedna trokrevetna (francuski ležaj i singl) i dve dvokrevetne sa francuskim ležajem. Svaka soba ima svoje kupatilo, centralno grejanje i televizor. U dvorištu je otvoreni bazen dimenzija 12 × 4 metra sa ležaljkama i pogledom na planine, a tu su i bilijar i vidikovac sa klupama u šumi. Domaćini uz doplatu spremaju domaću hranu od lokalnih namirnica, u restoranu sa 24 mesta. Radi cele godine i cene su iste svakog dana. Može se rezervisati jedna soba ili celo imanje – idealno za porodice, društvo i grupe.',
    'Vila Avramović is a mountain retreat in the village of Kumanica near Ivanjica, at the foot of Golija, 900 metres above sea level, in the Golija Nature Park. The property looks out over the Mučanj, Javor and Golija mountains. It is made up of three houses about ten metres apart, with seven rooms for up to 23 people in all: four four-bed rooms (a double bed and two singles), one three-bed room (a double and a single) and two double rooms with a double bed. Every room has its own bathroom, central heating and a TV. The yard has a 12 × 4 metre outdoor pool with sun loungers and a mountain view, as well as a pool table and a viewpoint with benches in the forest. At extra cost the hosts cook homemade food from local produce, served in their 24-seat restaurant. Open all year, with the same prices every day. You can book a single room or the whole property – ideal for families, friends and groups.',
    false, false, false,
    '14:00', '10:00', 'Kumanica, Ivanjica', 43.4713345, 20.2312987, false,
    E'Cena je po sobi za noćenje, ista svakog dana.\nHrana uz doplatu: polupansion sa noćenjem 35 € po osobi.\nDeca do 3 godine besplatno, od 3 do 7 godina 50 % popusta, od 7 do 12 godina 30 % popusta.\nPoslednjih 2,5 km do kuće je makadam, prohodan za automobile tokom cele godine.',
    E'The price is per room per night, the same every day.\nFood at extra cost: half board with the night €35 per person.\nChildren under 3 stay free, ages 3–7 get 50 % off, ages 7–12 get 30 % off.\nThe last 2.5 km to the house is a gravel road, fine for cars all year round.',
    E'Park prirode Golija – kuća je u njegovom podnožju\nPešačka staza do vidikovaca iznad 1.500 m\nZip line i avanturistički park\nIvanjica',
    E'Golija Nature Park – the house is at its foot\nHiking trail to viewpoints above 1,500 m\nZip line and adventure park\nIvanjica'
  )
  returning id into v_id;

  insert into public.house_units (
    house_id, sort_order, name, capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time
  )
  select v_id, (ordinality - 1)::int, u.name, u.capacity, u.price, u.price,
    false, false, false, '14:00', '10:00'
  from unnest(
    array['Četvorokrevetna soba 1', 'Četvorokrevetna soba 2', 'Četvorokrevetna soba 3', 'Četvorokrevetna soba 4',
          'Trokrevetna soba', 'Dvokrevetna soba 1', 'Dvokrevetna soba 2'],
    array[4, 4, 4, 4, 3, 2, 2],
    array[50, 50, 50, 50, 40, 30, 30]::numeric[]
  ) with ordinality as u(name, capacity, price, ordinality);

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['mountain', 'pool', 'family']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'wifi', 'tv', 'hot_water', 'towels', 'bed_linen', 'central_heating', 'kitchenette', 'fridge',
    'large_dining', 'pool', 'sun_loungers', 'terrace', 'garden', 'gazebo', 'outdoor_furniture',
    'billiards', 'hiking_trails', 'mountain_view', 'forest_view', 'secluded', 'parking',
    'homemade_food'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/vila-avramovic/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 21) as n;
end
$$;
