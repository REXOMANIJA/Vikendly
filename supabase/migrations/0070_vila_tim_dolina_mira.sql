-- Vikendly 0070: new house "Vila TiM u Dolini Mira" in Sukovo near Pirot (Jerma river) and the new destination
-- "Pirot i Stara planina" – added 17 Dec 2026, NOT published.
-- From the owner (e-mail with a .docx and a photo archive, 17 Dec 2026): villa on a large fenced estate by the
-- Jerma, 15 km from Pirot, registered as a "seosko turističko domaćinstvo" since April 2026; pool with a paved
-- terrace, children's playground with a slide and swings, small football pitch, summer house with a big dining
-- table and a barbecue; ground floor with living room, dining corner, kitchen, bathroom and a bedroom with a
-- French bed and two single beds; TV, Wi-Fi, parking. Day rentals for up to 40 people; 18th birthdays only with
-- parents present.
-- Owner's prices (they are what the guest pays):
--   * Summer season (1 May – 1 Oct): €100 a night on weekdays, €120 at weekends; for 3+ nights €80 / €100.
--   * Winter season (1 Nov – 1 May): €100 a night for 1–2 nights; for 3+ nights €60 weekdays, €80 weekends.
--     → bed unit at €100 / €120, with a holiday price of €100 for the nights 1 Nov 2026 – 30 Apr 2027;
--       the 3+ night prices are in the rules text (the site has no long-stay discount).
--   * Day rental 13–20 h, up to 40 people: summer €300 Mon–Thu / €400 Fri–Sun; winter €150 / €200.
--   * Evening rental 17–24 h, up to 40 people (summer only): €400 / €500.
--     → three party-only units; "Vikend cena važi i nedeljom" on (the owner's weekend is Friday–Sunday).
-- Not clear yet – ask the owner: how many people can sleep (the text names one bedroom for 4, the photos show
-- another room upstairs with single beds), arrival/departure times, pets, prices for October.
-- Map pin: from the GPS data in the owner's own photos (Sukovo, by the Jerma).
-- Photos: owner's own, public/images/houses/vila-tim-dolina-mira/01.jpg … 28.jpg (01 = cover); no guests' faces.
-- Destination "Pirot i Stara planina": photo public/images/destinations/pirot.jpg (Wikimedia Commons, credit in
-- lib/photo-credits.ts and PHOTO_CREDITS.md), tagline and story; no guide places yet (to-do in LAUNCH_CHECKLIST).
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice.

insert into public.destinations (id, slug, name, country, sort_order, image_url)
select 'pirot', 'pirot', 'Pirot i Stara planina', 'SR', 16, '/images/destinations/pirot.jpg'
where not exists (select 1 from public.destinations where id = 'pirot');

update public.destinations set
  lat = coalesce(lat, 43.1531),
  lng = coalesce(lng, 22.5861),
  tagline_sr = 'Kanjon Jerme, stari manastiri i najviši vrhovi Srbije',
  tagline_en = 'The Jerma gorge, old monasteries and Serbia''s highest peaks',
  story_sr = E'Pirot je stari grad na jugoistoku Srbije, na putu prema Sofiji, poznat po ćilimima, kačkavalju i peglanoj kobasici. Iznad grada stoji srednjovekovna tvrđava Momčilov grad, a staro jezgro sa kućama iz 19. veka čuva duh nekadašnje varoši.\n\nSeverno od grada uzdiže se Stara planina, sa Midžorom, najvišim vrhom Srbije, Babinim zubom, slapovima i pašnjacima na kojima se leti napasaju stada. Zimi je ovde skijalište, a leti planinarske staze, vidikovci i hladne planinske reke.\n\nJužno od Pirota reka Jerma probija se kroz krečnjački kanjon, kod sela Sukovo i Poganovo. Uz nju su manastir Sukovo i manastir Svetog Jovana Bogoslova u Poganovu sa freskama iz 15. veka, kao i mirna sela u kojima se odmor meri šetnjama, kupanjem u reci i domaćom hranom.',
  story_en = E'Pirot is an old town in south-east Serbia, on the road to Sofia, known for its kilim rugs, kashkaval cheese and pressed sausage. Above the town stands the medieval fortress of Momčilov grad, and the old quarter with its 19th-century houses keeps the feel of the former market town.\n\nTo the north rises Stara planina, with Midžor, Serbia''s highest peak, the Babin zub crags, waterfalls and pastures where flocks graze in summer. In winter there is a ski resort; in summer, hiking trails, viewpoints and cold mountain rivers.\n\nSouth of Pirot the Jerma river cuts through a limestone gorge near the villages of Sukovo and Poganovo. Along it are the Sukovo monastery and the monastery of St John the Theologian in Poganovo, with 15th-century frescoes, and quiet villages where a holiday means walks, swims in the river and home-made food.'
where id = 'pirot' and coalesce(story_sr, '') = '';

do $$
declare
  v_id uuid;
  v_unit uuid;
begin
  if exists (select 1 from public.houses where slug = 'vila-tim-dolina-mira') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, day_capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'vila-tim-dolina-mira', 'Vila TiM u Dolini Mira', 'pirot', 4, 40, 1, 1,
    100, 120, 1,
    E'Vila TiM u Dolini Mira je vila na velikom ograđenom imanju u Sukovu, uz reku Jermu, 15 km od Pirota. Od aprila 2026. zvanično je registrovana kao seosko turističko domaćinstvo.\n\nU središtu dvorišta je bazen sa popločanom terasom i baštenskim nameštajem. Tu su i igralište za decu sa toboganom i ljuljaškama, teren za mali fudbal i letnjikovac sa velikim stolom za ručavanje i roštiljem, u hladu, sa pogledom na dolinu.\n\nU prizemlju vile su dnevna soba, trpezarijski kutak, opremljena kuhinja i kupatilo, kao i spavaća soba sa francuskim ležajem i dva kreveta za jednu osobu. Vila ima TV i Wi-Fi, a za goste je obezbeđen parking.\n\nVila je za porodični odmor i boravak sa najbližima, a imanje se iznajmljuje i za proslave tokom dana – rođendane, venčanja i tim bildinge, za do 40 osoba.\n\nOkolina je poznata po kanjonu Jerme, manastirima Sukovo i Poganovo i vidikovcima. Domaćini pomažu oko izleta: obilaska kanjona i manastira, planinarenja i drugih aktivnosti.',
    E'Vila TiM u Dolini Mira is a villa on a large fenced estate in Sukovo, by the Jerma river, 15 km from Pirot. Since April 2026 it has been officially registered as a rural tourist household.\n\nAt the heart of the garden is a pool with a paved terrace and outdoor furniture. There is also a children''s playground with a slide and swings, a small football pitch and a shady summer house with a big dining table and a barbecue, looking out over the valley.\n\nThe ground floor of the villa has a living room, a dining corner, an equipped kitchen and a bathroom, and a bedroom with a French bed and two single beds. There is a TV and Wi-Fi, and parking for guests.\n\nThe villa suits family holidays and stays with your closest friends, and the estate can also be rented for daytime celebrations – birthdays, weddings and team building – for up to 40 people.\n\nThe area is known for the Jerma gorge, the Sukovo and Poganovo monasteries and its viewpoints. The hosts can help with trips: the gorge and monasteries, hiking and other activities.',
    true, false, false,
    '14:00', '10:00', 'Sukovo, Pirot', 43.05525, 22.68290, false,
    E'Leto (1. 5. – 1. 10.): €100 po noći radnim danima, €120 vikendom; za 3 i više noći €80 / €100.\nZima (1. 11. – 1. 5.): €100 po noći za 1–2 noći; za 3 i više noći €60 radnim danima, €80 vikendom.\nProslave tokom dana do 40 osoba: 13–20 h, leti €300 (pon–čet) / €400 (pet–ned), zimi €150 / €200; leti i 17–24 h, €400 / €500.\nProslava 18. rođendana samo uz prisustvo roditelja.\nTokom boravka nisu dozvoljene glasna muzika ni žurke; mir od 14 do 17 h i od 23 do 9 h.\nZabranjena je upotreba grejalica i rešoa.\nŠtetu na inventaru gost nadoknađuje.',
    E'Summer (1 May – 1 Oct): €100 a night on weekdays, €120 at weekends; for 3 or more nights €80 / €100.\nWinter (1 Nov – 1 May): €100 a night for 1–2 nights; for 3 or more nights €60 on weekdays, €80 at weekends.\nDaytime celebrations for up to 40 people: 1–8 pm, in summer €300 (Mon–Thu) / €400 (Fri–Sun), in winter €150 / €200; in summer also 5 pm – midnight, €400 / €500.\n18th birthday parties only with parents present.\nNo loud music or parties during a stay; quiet hours 2–5 pm and 11 pm – 9 am.\nNo electric heaters or hot plates.\nGuests pay for any damage.',
    E'Kanjon reke Jerme\nManastir Sukovo\nManastir Poganovo\nPirot – oko 15 km\nStara planina',
    E'Jerma river gorge\nSukovo monastery\nPoganovo monastery\nPirot – about 15 km\nStara planina mountain'
  )
  returning id into v_id;

  update public.houses set sunday_weekend = true where id = v_id;

  -- The villa with beds; winter nights €100 as a holiday price
  insert into public.house_units (
    house_id, sort_order, name, capacity, day_capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
    party_prices, price_tiers, party_only
  ) values (
    v_id, 0, 'Vila sa noćenjem', 4, null, 100, 120,
    false, false, false, '14:00', '10:00',
    '[]'::jsonb, '[]'::jsonb, false
  )
  returning id into v_unit;

  insert into public.house_special_prices (house_id, unit_id, label, first_night, last_night, price)
  values (v_id, v_unit, 'Zimska sezona', '2026-11-01', '2027-04-30', 100);

  -- Celebrations without an overnight stay, up to 40 people
  insert into public.house_units (
    house_id, sort_order, name, capacity, day_capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
    party_prices, price_tiers, party_only
  ) values
  (
    v_id, 1, 'Dnevni najam 13–20 h (maj–oktobar)', 0, 40, 0, 0,
    true, false, false, '13:00', '20:00',
    '[{"max_guests": 40, "weekday_price": 300, "weekend_price": 400}]'::jsonb, '[]'::jsonb, true
  ),
  (
    v_id, 2, 'Večernji najam 17–24 h (maj–oktobar)', 0, 40, 0, 0,
    true, false, false, '17:00', '23:59',
    '[{"max_guests": 40, "weekday_price": 400, "weekend_price": 500}]'::jsonb, '[]'::jsonb, true
  ),
  (
    v_id, 3, 'Dnevni najam 13–20 h (novembar–april)', 0, 40, 0, 0,
    true, false, false, '13:00', '20:00',
    '[{"max_guests": 40, "weekday_price": 150, "weekend_price": 200}]'::jsonb, '[]'::jsonb, true
  );

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['party', 'pool', 'family']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'wifi', 'tv', 'hot_water', 'kitchen', 'fridge', 'stove', 'oven', 'dining_table', 'large_dining',
    'pool', 'terrace', 'garden', 'fenced_yard', 'gazebo', 'covered_area', 'outdoor_furniture', 'outdoor_lighting',
    'bbq', 'bread_oven', 'sports_court', 'football_goal', 'playground', 'mountain_view', 'parking'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/vila-tim-dolina-mira/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 28) as n;
end
$$;
