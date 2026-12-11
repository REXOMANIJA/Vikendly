-- Vikendly 0051: new party venue "Vila Ruža vetrova" in Berkasovo near Šid (Fruška Gora) – added 11 Dec 2026,
-- NOT published (the owner wants to see it before it goes live).
-- Only for celebrations and gatherings: nobody sleeps there (one party-only space, the whole property).
-- Details from the owner (Messenger, 10–11 Dec 2026): estate of 7,800 m² on the slopes of Fruška Gora, whole
-- property only for one group; salt-water pool 12 × 4 m with a hot-tub part, basketball court, beach volleyball,
-- big covered summer houses, outdoor kitchen and barbecue, bar, projector, orchard, viewpoint over the Srem plain,
-- big lawns for games. Food, drinks, music and games can be arranged. A mechanical rodeo bull is on its way.
-- Price: €500 for 12 hours (e.g. 09–21 h), any number of people; Vikendly price €590 (agreed with the owner
-- in the chat: our price goes on top of theirs). "Any number" is saved as up to 200 people.
-- Not on the site yet: the 4-hour children's birthday package (€300 + food) from their Instagram – waiting
-- for the owner's answer.
-- Photos: owner's own, from Instagram @vilaruzavetrova, in public/images/houses/ruza-vetrova/01.jpg … 11.jpg
-- (01 = cover), none with guests.
-- Map pin: the owner's Google Maps pin "Ruža Vetrova · Berkasovo".
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice: skipped if the slug already exists.

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'ruza-vetrova-berkasovo') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, day_capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'ruza-vetrova-berkasovo', 'Vila Ruža vetrova', 'fruska-gora', 0, 200, null, null,
    590, 590, 1,
    'Vila „Ruža vetrova“ je imanje od 7.800 m² na obroncima Fruške gore, u Berkasovu kod Šida, napravljeno za proslave i druženja. Celo imanje je tokom proslave samo vaše, bez drugih gostiju, pa je privatnost potpuna. Centralno mesto je bazen sa slanom vodom, dimenzija 12 × 4 m, sa đakuzi delom, a oko njega su ležaljke i barski stolovi. Prostrani natkriveni letnjikovci primaju veliko društvo za stolovima, uz šank za posluženje pića, spoljašnju kuhinju i roštilj. Za zabavu su tu teren za košarku, teren za odbojku na pesku, projektor i velike zelene površine za igre i takmičenja, a uskoro i mehanički rodeo bik. Sa vidikovca se pruža lep pogled na sremsku ravnicu, a uz imanje je i voćnjak. Hrana, piće, muzika i dodatni sadržaji mogu se organizovati po dogovoru. Cena je ista bez obzira na broj gostiju, pa je imanje odlično za rođendane, punoletstva, krštenja, venčanja, team building i okupljanja kolega iz firme – što vas je više, to je povoljnije po osobi. Do imanja se za manje od sat vremena stiže iz Novog Sada, Rume, Sremske Mitrovice, Šapca, Stare Pazove i Beograda.',
    'Vila "Ruža vetrova" is a 7,800 m² estate on the slopes of Fruška Gora, in Berkasovo near Šid, made for celebrations and get-togethers. During your party the whole property is yours alone, with no other guests, so you have complete privacy. At its centre is a 12 × 4 m salt-water pool with a hot-tub section, surrounded by sun loungers and bar tables. Spacious covered summer houses seat a big group at tables, with a bar for drinks, an outdoor kitchen and a barbecue. For fun there is a basketball court, a beach volleyball court, a projector and large lawns for games and competitions, and a mechanical rodeo bull is coming soon. A viewpoint looks out over the Srem plain, and the estate has its own orchard. Food, drinks, music and extra entertainment can be arranged on request. The price is the same whatever the number of guests, so the estate is ideal for birthdays, 18th birthdays, christenings, weddings, team building and company gatherings – the more of you there are, the less it costs per person. It is less than an hour''s drive from Novi Sad, Ruma, Sremska Mitrovica, Šabac, Stara Pazova and Belgrade.',
    true, false, false,
    '09:00', '21:00', 'Berkasovo, Šid', 45.1732726, 19.2609024, false,
    E'Samo za proslave i druženja, bez noćenja.\nProslava traje 12 sati, npr. od 9 do 21 h (drugi termin po dogovoru).\nCena je ista za bilo koji broj gostiju (do 200 osoba).\nCelo imanje je samo za vaše društvo.\nHrana, piće i muzika po dogovoru.',
    E'Only for celebrations and get-togethers, no overnight stays.\nA party lasts 12 hours, e.g. from 9 am to 9 pm (other times on request).\nThe price is the same for any number of guests (up to 200 people).\nThe whole estate is just for your group.\nFood, drinks and music on request.',
    E'Berkasovo, na obroncima Fruške gore\nŠid – oko 10 min vožnje\nNovi Sad, Ruma, Sremska Mitrovica i Šabac – manje od 1 h vožnje\nBeograd – oko 1 h vožnje',
    E'Berkasovo, on the slopes of Fruška Gora\nŠid – about 10 min by car\nNovi Sad, Ruma, Sremska Mitrovica and Šabac – under 1 h by car\nBelgrade – about 1 h by car'
  )
  returning id into v_id;

  -- The whole estate as one party-only space: any number of people up to 200, €590 any day
  insert into public.house_units (
    house_id, sort_order, name, capacity, day_capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
    party_prices, price_tiers, party_only
  ) values (
    v_id, 0, 'Celo imanje', 0, 200, 0, 0,
    true, false, false, '09:00', '21:00',
    '[{"max_guests": 200, "weekday_price": 590, "weekend_price": 590}]'::jsonb, '[]'::jsonb, true
  );

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['party', 'pool']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'pool', 'hot_tub', 'sun_loungers', 'terrace', 'garden', 'gazebo', 'covered_area', 'outdoor_furniture',
    'bbq', 'summer_kitchen', 'large_dining', 'projector', 'sports_court', 'basketball_hoop', 'orchard'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/ruza-vetrova/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 11) as n;
end
$$;
