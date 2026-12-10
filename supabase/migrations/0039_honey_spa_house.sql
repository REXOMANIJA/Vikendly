-- Vikendly 0039: new house "Honey Spa House" in Stari Slankamen, on the Danube – added 10 Dec 2026, NOT published.
-- Details from the owner (message, 10 Dec 2026): up to 6 people, at least 2 nights, per night €250 for up to 6,
-- €220 for up to 4, €190 for up to 2; no parties; small pets at extra cost; sauna and outdoor hot tub,
-- barbecue, fire pit; arrival from 14 h, departure by 11 h.
-- From their site honeyspahouse.com: between Slankamen and Surduk, about 50 m from the Danube, about 1 h from
-- Belgrade and Novi Sad; ground floor living room, dining area, kitchen, small WC; upstairs 2 bedrooms with
-- double beds, extra beds and a sofa bed, with a way out to the big terrace; covered terrace downstairs;
-- Wi-Fi, TV, sun loungers, private yard, parking; water activities and bikes on request; daytime up to 15 people.
-- Photos: from honeyspahouse.com (owner's own), in public/images/houses/honey-spa-house/01.jpg … 20.jpg
-- (01 = cover), none with people.
-- Map pin: centre of Stari Slankamen (OpenStreetMap) – the team should move it to the house in admin.
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice: skipped if the slug already exists.

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'honey-spa-house') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, day_capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'honey-spa-house', 'Honey Spa House', 'fruska-gora', 6, 15, 2, 1,
    250, 250, 2,
    'Honey Spa House je moderna, topla kuća za odmor na obali Dunava, između Slankamena i Surduka, pedesetak metara od reke i oko sat vremena vožnje od Beograda i Novog Sada. Plac je okružen zelenilom, pa je boravak potpuno privatan i miran tokom cele godine. U prizemlju su dnevni boravak, trpezarija, opremljena kuhinja i mali WC, a ispred njih natkrivena terasa sa pečenjarom i velikim stolom. Na spratu su dve spavaće sobe sa francuskim ležajevima, uz dodatne ležajeve i garnituru na razvlačenje, za do šest osoba, sa izlazom na veliku terasu. Na terasi su spoljna hidromasažna kada i ležaljke sa pogledom na Dunav, a u kući sauna. U uređenom dvorištu su roštilj i ognjište, a tu je i parking. Wi-Fi i TV su obezbeđeni. Na upit se mogu dogovoriti aktivnosti na vodi i vožnja bicikla. U blizini su vinarije i restorani. Idealno za parove, porodice i manja društva koja žele spa vikend u prirodi.',
    'Honey Spa House is a modern, warm holiday house on the bank of the Danube, between Slankamen and Surduk, about fifty metres from the river and around an hour''s drive from Belgrade and Novi Sad. The plot is surrounded by greenery, so the stay is completely private and quiet all year round. The ground floor has a living room, a dining area, a fully equipped kitchen and a small WC, with a covered terrace in front of them with a wood-fired oven and a big table. Upstairs there are two bedrooms with double beds, plus extra beds and a sofa bed, for up to six people, opening onto the big terrace. On the terrace there is an outdoor hot tub and sun loungers looking out over the Danube, and the house has a sauna. The landscaped garden has a barbecue and a fire pit, and there is parking. Wi-Fi and TV are provided. Water activities and bike rides can be arranged on request. Wineries and restaurants are nearby. Ideal for couples, families and small groups who want a spa weekend in nature.',
    false, true, false,
    '14:00', '11:00', 'Oduševačka 84, Stari Slankamen', 45.1414778, 20.2585993, false,
    E'Najmanje 2 noći.\nDolazak od 14 h, odlazak do 11 h.\nŽurke nisu dozvoljene.\nManji kućni ljubimci su dozvoljeni uz doplatu.\nTokom dana kuća prima do 15 osoba.',
    E'Minimum stay 2 nights.\nArrival from 2 pm, departure by 11 am.\nNo parties.\nSmall pets are welcome at extra cost.\nDuring the day the house takes up to 15 people.',
    E'Dunav – oko 50 m\nSlankamen i Surduk\nVinarije i restorani u okolini\nBeograd i Novi Sad – oko 1 h vožnje',
    E'The Danube – about 50 m\nSlankamen and Surduk\nWineries and restaurants nearby\nBelgrade and Novi Sad – about 1 h by car'
  )
  returning id into v_id;

  -- Smaller groups pay less: up to 2 people €190, up to 4 €220 (the house price €250 is for up to 6)
  insert into public.house_price_tiers (house_id, max_guests, weekday_price, weekend_price)
  values (v_id, 2, 190, 190), (v_id, 4, 220, 220);

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['family']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'wifi', 'tv', 'ac', 'hot_water', 'towels', 'bed_linen', 'kitchen', 'fridge', 'dining_table',
    'sauna', 'hot_tub', 'sun_loungers', 'terrace', 'balcony', 'covered_area', 'garden',
    'outdoor_furniture', 'bbq', 'fire_pit', 'bread_oven', 'bikes', 'river_view', 'river_access',
    'secluded', 'parking'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/honey-spa-house/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 20) as n;
end
$$;
