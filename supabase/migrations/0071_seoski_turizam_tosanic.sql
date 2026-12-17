-- Vikendly 0071: DRAFT of "Seoski turizam Tošanić" in Tripkova near Zlatibor – added 17 Dec 2026, NOT published.
-- From the owner (WhatsApp, 14 Dec 2026): rural tourist household, 20+ years in tourism, three new houses rented
-- only on Airbnb so far (150+ reviews): one small house with a French bed, kitchen, bathroom and terrace; two
-- identical wooden houses on two floors with a big terrace – ground floor sofa bed, kitchen and bathroom, upstairs
-- one room with two single beds and one with a French bed (Airbnb: 5 guests). A restaurant guests can use, 30 seats
-- inside and 40 on the terraces, which they want to rent for parties and gatherings; mangal, barbecue, fire pit in
-- the yard, children's playground, farm animals; they cook for guests, houses fully equipped for self-catering;
-- pets welcome. Tripkova is 11 km from Zlatibor, good road. Instagram @seoskiturizamtosanic.
-- PRICES ARE NOT KNOWN YET (all 0): the owner has to send prices for each house and for the restaurant party.
-- Map pin: centre of the village of Tripkova (approximate) – replace with the exact pin from the owner.
-- Photos: owner's own, sent on WhatsApp for the listing, public/images/houses/tosanic-tripkova/01.jpg … 20.jpg
-- (01 = cover); no photos of the small house yet. No owner phone (the code is public on GitHub): add it in admin.
-- Run once in Supabase → SQL Editor. Safe to run twice.

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'seoski-turizam-tosanic') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, day_capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'seoski-turizam-tosanic', 'Seoski turizam Tošanić', 'zlatibor', 12, 70, 5, 3,
    0, 0, 1,
    E'Seoski turizam Tošanić je porodično domaćinstvo u selu Tripkova, 11 km od Zlatibora, do kog vodi dobar asfaltni put. Domaćini se turizmom bave više od 20 godina, a pre tri godine sagradili su tri nove kuće za goste.\n\nMala kuća ima francuski ležaj, kuhinju, kupatilo i terasu – za dvoje. Dve iste drvene kuće na sprat imaju veliku terasu; u prizemlju su dnevna soba sa garniturom na rasklapanje, kuhinja i kupatilo, a na spratu dve sobe, jedna sa dva odvojena kreveta i jedna sa francuskim ležajem. Kuće su potpuno opremljene za samostalno kuvanje.\n\nGostima je na raspolaganju i restoran sa 30 mesta unutra i 40 na terasama, pa je imanje pogodno za proslave, druženja i manje skupove. U dvorištu su mangal, roštilj, ognjište za loženje vatre i igralište za decu, a tu su i domaće životinje. Domaćini po dogovoru spremaju i domaću hranu.\n\nKućni ljubimci su dobrodošli.',
    E'Seoski turizam Tošanić is a family-run rural household in the village of Tripkova, 11 km from Zlatibor along a good tarmac road. The hosts have welcomed guests for more than 20 years, and three years ago they built three new guest houses.\n\nThe small house has a French bed, a kitchen, a bathroom and a terrace – for two. The two identical wooden houses are on two floors with a big terrace: downstairs a living room with a sofa bed, a kitchen and a bathroom; upstairs two bedrooms, one with two single beds and one with a French bed. The houses are fully equipped for self-catering.\n\nGuests can also use the restaurant, with 30 seats inside and 40 on the terraces, which makes the place good for celebrations, get-togethers and small events. In the yard there is a mangal grill, a barbecue, a fire pit and a children''s playground, and there are farm animals. The hosts can also cook home-made food on request.\n\nPets are welcome.',
    true, true, false,
    '14:00', '10:00', 'Tripkova, Čajetina', 43.8162675, 19.7220849, false,
    E'Kućni ljubimci su dobrodošli.\nDomaća hrana po dogovoru sa domaćinima.',
    E'Pets are welcome.\nHome-made food by arrangement with the hosts.',
    E'Zlatibor – 11 km',
    E'Zlatibor – 11 km'
  )
  returning id into v_id;

  insert into public.house_units (
    house_id, sort_order, name, capacity, day_capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
    party_prices, price_tiers, party_only
  ) values
  (v_id, 0, 'Mala kuća', 2, null, 0, 0, false, true, false, '14:00', '10:00', '[]'::jsonb, '[]'::jsonb, false),
  (v_id, 1, 'Drvena kuća 1', 5, null, 0, 0, false, true, false, '14:00', '10:00', '[]'::jsonb, '[]'::jsonb, false),
  (v_id, 2, 'Drvena kuća 2', 5, null, 0, 0, false, true, false, '14:00', '10:00', '[]'::jsonb, '[]'::jsonb, false),
  (v_id, 3, 'Restoran za proslave', 0, 70, 0, 0, true, true, false, '14:00', '10:00',
    '[{"max_guests": 70, "weekday_price": 0, "weekend_price": 0}]'::jsonb, '[]'::jsonb, true);

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['party', 'family']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'wifi', 'tv', 'hot_water', 'hair_dryer', 'workspace', 'kitchen', 'fridge', 'stove', 'cookware', 'washer',
    'large_dining', 'terrace', 'garden', 'bbq', 'fire_pit', 'playground', 'farm_animals', 'homemade_food',
    'mountain_view', 'parking'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/tosanic-tripkova/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 20) as n;
end
$$;
