-- Vikendly 0054: new house "Luna kuća" in Devojački Bunar (Deliblatska peščara) and the new destination
-- "Deliblatska peščara" – added 11 Dec 2026, NOT published.
-- From the owner (WhatsApp, 11 Dec 2026): Luna kuća, Devojački Bunar – Deliblatska peščara; at most two people;
-- no pets; €75 a night for two; at least 2 nights; complete privacy. Photos and videos: Instagram @luna_kuca.
-- From their Booking.com page (rated 9.9 from 51 reviews): the whole A-frame house is yours, 59 m², one bedroom
-- with a double bed, one bathroom, kitchen, air conditioning, Wi-Fi, terrace, garden, private outdoor plunge
-- pool, outdoor fireplace, free private parking; no children; arrival 14–18 h; a shop and a restaurant nearby;
-- only one other house close by.
-- Photos: owner's own, from their Booking.com page, in public/images/houses/luna-kuca/01.jpg … (01 = cover).
-- Map pin: the pin from their Booking.com page.
-- Destination "Deliblatska peščara": photo by Milena Arsenic (CC BY-SA 4.0, Wikimedia Commons,
-- public/images/destinations/deliblatska-pescara.jpg), tagline and story; no guide places yet (to-do).
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice.

insert into public.destinations (id, slug, name, country, sort_order, image_url)
select 'deliblatska-pescara', 'deliblatska-pescara', 'Deliblatska peščara', 'SR', 15,
  '/images/destinations/deliblatska-pescara.jpg'
where not exists (select 1 from public.destinations where id = 'deliblatska-pescara');

update public.destinations set
  lat = coalesce(lat, 44.9300),
  lng = coalesce(lng, 21.0500),
  tagline_sr = 'Najveća peščara Evrope, sat vremena od Beograda',
  tagline_en = 'Europe''s largest sand steppe, an hour from Belgrade',
  story_sr = 'Deliblatska peščara je u južnom Banatu, između Vršca, Alibunara i Dunava, i najveća je peskovita oblast u Evropi. Nastala je posle ledenog doba, kada je vetar nanosio pesak u talasaste dine, koje su danas prekrivene stepom, šumama bagrema, bora i hrasta i livadama punim cveća. Cela oblast je specijalni rezervat prirode.

Ovo je mirno mesto, retko naseljeno, sa prašnjavim putevima, starim bunarima i salašima. Ovde žive retke ptice grabljivice, srne i jeleni, a u proleće stepu prekriju božuri i perunika. Peščarom vode pešačke i biciklističke staze, a na njenom južnom rubu su Dunav, Dubovac i Labudovo okno, mesto za posmatranje ptica i kupanje leti.

Devojački Bunar je izletište usred peščare, sa šumom, tišinom i čistim vazduhom. Od Beograda je udaljen oko sat vremena vožnje, pa je savršen za kratak beg iz grada.',
  story_en = 'Deliblato Sands lie in southern Banat, between Vršac, Alibunar and the Danube, and are the largest area of sand in Europe. They formed after the Ice Age, when the wind piled the sand into rolling dunes that are now covered in steppe, forests of acacia, pine and oak, and meadows full of flowers. The whole area is a special nature reserve.

It is a quiet, thinly populated place, with dusty tracks, old wells and farmsteads. Rare birds of prey, roe deer and red deer live here, and in spring the steppe is covered in peonies and irises. Walking and cycling trails cross the sands, and on their southern edge are the Danube, Dubovac and Labudovo okno, a place for birdwatching and summer swimming.

Devojački Bunar is a retreat in the middle of the sands, with forest, silence and clean air. It is about an hour''s drive from Belgrade, which makes it perfect for a short escape from the city.'
where id = 'deliblatska-pescara' and story_sr = '';

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'luna-kuca') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'luna-kuca', 'Luna kuća', 'deliblatska-pescara', 2, 1, 1,
    75, 75, 2,
    'Luna kuća je romantična drvena A-kuća na Devojačkom Bunaru, usred Deliblatske peščare, oko sat vremena vožnje od Beograda. Napravljena je za dvoje: cela kuća je samo vaša, a u blizini je samo još jedna kuća, pa je privatnost potpuna. Na 59 m² su spavaća soba sa bračnim krevetom pod drvenim krovom, dnevni boravak, opremljena kuhinja sa trpezarijom i moderno kupatilo. Unutrašnjost je obložena drvetom i toplo osvetljena, a kuća ima klimu i Wi-Fi. Ispred kuće su terasa i dvorište sa privatnim bazenčićem za osvežavanje leti, ognjištem za večeri uz vatru, ležaljkama i ljuljaškom među drvećem. Noću fasada zasija svetlima, a nebo nad peščarom je puno zvezda. U blizini su prodavnica i restoran, a okolo šume i staze za šetnju i vožnju bicikla. Gosti na Booking-u ocenjuju je sa 9,9 i hvale čistoću, mir i ljubazne domaćine. Idealno za romantičan vikend, godišnjicu ili beg od grada u dvoje.',
    'Luna kuća is a romantic wooden A-frame house at Devojački Bunar, in the middle of Deliblato Sands, about an hour''s drive from Belgrade. It is made for two: the whole house is yours, with only one other house nearby, so your privacy is complete. Its 59 m² hold a bedroom with a double bed under the wooden roof, a living area, an equipped kitchen with a dining table and a modern bathroom. The inside is lined with wood and warmly lit, and the house has air conditioning and Wi-Fi. In front are a terrace and a garden with a private plunge pool to cool off in summer, a fire pit for evenings by the fire, sun loungers and a swing among the trees. At night the facade glows with lights and the sky over the sands is full of stars. A shop and a restaurant are close by, with forests and trails for walking and cycling all around. Guests on Booking rate it 9.9 and praise its cleanliness, peace and friendly hosts. Ideal for a romantic weekend, an anniversary or a getaway for two.',
    false, false, false,
    '14:00', '11:00', 'Devojački Bunar', 44.992389605938, 20.957447816265, false,
    E'Kuća je za najviše 2 osobe, bez dece.\nNajmanje 2 noći.\nDolazak od 14 do 18 h – javite domaćinu kada stižete.\nKućni ljubimci nisu dozvoljeni.',
    E'The house is for at most 2 people, no children.\nMinimum stay 2 nights.\nArrival from 2 pm to 6 pm – let the host know when you are coming.\nNo pets.',
    E'Devojački Bunar, usred Deliblatske peščare\nProdavnica i restoran u blizini\nAlibunar – oko 12 km\nBeograd – oko 1 h vožnje',
    E'Devojački Bunar, in the middle of Deliblato Sands\nShop and restaurant nearby\nAlibunar – about 12 km\nBelgrade – about 1 h by car'
  )
  returning id into v_id;

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['pool']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'wifi', 'tv', 'ac', 'heating', 'hot_water', 'kitchen', 'fridge', 'kettle', 'dining_table', 'pool', 'sun_loungers',
    'terrace', 'garden', 'outdoor_furniture', 'hammock', 'fire_pit', 'forest_view', 'secluded', 'parking'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/luna-kuca/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 22) as n;
end
$$;
