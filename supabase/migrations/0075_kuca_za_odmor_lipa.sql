-- Vikendly 0075: "Kuća za odmor Lipa" in Lipovica (Barajevo, Belgrade) – added 21 Dec 2026, NOT published.
-- The owner sent their website kucalipa.rs on WhatsApp ("there you have all the details") and 6 photos.
-- All facts and prices are the owner's own, from kucalipa.rs (Cenovnik):
--   day rental up to 20 people €450, 21–30 people €500 (11–20 h or 12–21 h); 31–50 people by arrangement;
--   children's birthday (children up to 12, Mon–Thu, 12–20 h) €350; stag/hen party up to 20 people, 13–10 h, €550;
--   celebration with an overnight stay, up to 8 sleeping, one night €500; family stay 6–8 people Mon–Fri €250 a day,
--   5 days Mon–Fri €850; whole house per month May–September €2,800; sauna extra, by arrangement; no pets.
-- Our split: bed unit "Kuća sa noćenjem" €250 weekdays (family stay) / €500 Fri–Sat (celebration with an overnight
-- stay – the site gives no other weekend price), plus three party-only offers. Check-in/out times are not on the
-- site: 14:00 / 10:00 assumed. Bedrooms: two double bedrooms + an attic with a bed (site: sleeps 8).
-- Map pin: centre of Lipovica (approximate) – replace with the exact pin from the owner.
-- Photos: the owner's own, from kucalipa.rs, public/images/houses/kuca-za-odmor-lipa/01.jpg … 14.jpg (01 = cover).
-- No owner phone (the code is public on GitHub): add it in admin.
-- Run once in Supabase → SQL Editor. Safe to run twice.

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'kuca-za-odmor-lipa') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, day_capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'kuca-za-odmor-lipa', 'Kuća za odmor Lipa', 'beograd', 8, 30, 3, 1,
    250, 500, 1,
    E'Kuća za odmor Lipa nalazi se u Lipovici, na području opštine Barajevo – kuća za dnevni najam, dečije rođendane, porodične proslave i miran odmor nadomak Beograda.\n\nU prostranom, ozelenjenom dvorištu su bazen (u sezoni), letnjikovac, veliki zidani roštilj pod krovom, ležaljke i terasa sa baštenskim nameštajem. Tu je i drvena sauna.\n\nU kući su dnevna soba, trpezarija sa kaminom, opremljena kuhinja, dve spavaće sobe sa bračnim krevetima, potkrovlje sa ležajem i kupatilo sa tuš kabinom. Za noćenje kuća prima do 8 osoba, a za proslave do 30 osoba (do 50 uz dogovor).\n\nParking je obezbeđen.',
    E'Kuća za odmor Lipa is in Lipovica, in the Barajevo municipality – a house for day hire, children''s birthdays, family celebrations and quiet breaks close to Belgrade.\n\nThe large green garden has a pool (in season), a summer house, a big covered brick barbecue, sun loungers and a terrace with garden furniture. There is also a wooden sauna.\n\nInside are a living room, a dining room with a fireplace, an equipped kitchen, two bedrooms with double beds, an attic with a bed and a bathroom with a shower. The house sleeps up to 8 people and takes up to 30 people for celebrations (up to 50 by arrangement).\n\nParking is provided.',
    true, false, false,
    '14:00', '10:00', 'Lipovica, Barajevo', 44.6362365, 20.4591954, false,
    E'Noćenje radnim danima (porodični odmor, 6–8 osoba): 250 € po danu; 5 dana, ponedeljak–petak: 850 €.\nProslava sa noćenjem (do 8 osoba, jedna noć): 500 €.\nDnevni najam: 11–20 h ili 12–21 h. Proslave za 31–50 osoba i posebni datumi – cena po dogovoru.\nMesečni najam kuće (maj–septembar): 2.800 €.\nSauna se doplaćuje, po dogovoru.\nKućni ljubimci nisu dozvoljeni.',
    E'Weekday stay (family break, 6–8 people): €250 a day; 5 days, Monday–Friday: €850.\nCelebration with an overnight stay (up to 8 people, one night): €500.\nDay hire: 11 am–8 pm or 12 noon–9 pm. Celebrations for 31–50 people and special dates – price by arrangement.\nWhole house for a month (May–September): €2,800.\nThe sauna is extra, by arrangement.\nNo pets.',
    E'Barajevo – oko 7 km\nBeograd (centar) – oko 30 km',
    E'Barajevo – approx. 7 km\nBelgrade (centre) – approx. 30 km'
  )
  returning id into v_id;

  insert into public.house_units (
    house_id, sort_order, name, capacity, day_capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
    party_prices, price_tiers, party_only
  ) values
  (v_id, 0, 'Kuća sa noćenjem', 8, null, 250, 500, true, false, false, '14:00', '10:00', '[]'::jsonb, '[]'::jsonb, false),
  (v_id, 1, 'Dnevni najam (11–20 h ili 12–21 h)', 0, 30, 0, 0, true, false, false, '11:00', '21:00',
    '[{"max_guests": 20, "weekday_price": 450, "weekend_price": 450}, {"max_guests": 30, "weekday_price": 500, "weekend_price": 500}]'::jsonb,
    '[]'::jsonb, true),
  (v_id, 2, 'Dečiji rođendan (pon–čet, 12–20 h)', 0, 30, 0, 0, true, false, false, '12:00', '20:00',
    '[{"max_guests": 30, "weekday_price": 350, "weekend_price": 350}]'::jsonb, '[]'::jsonb, true),
  (v_id, 3, 'Momačko ili devojačko veče (13–10 h)', 0, 20, 0, 0, true, false, false, '13:00', '10:00',
    '[{"max_guests": 20, "weekday_price": 550, "weekend_price": 550}]'::jsonb, '[]'::jsonb, true);

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['party', 'family', 'pool']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'tv', 'hot_water', 'central_heating', 'ac', 'fireplace', 'kitchen', 'fridge', 'stove', 'oven', 'cookware',
    'dining_table', 'pool', 'sauna', 'terrace', 'garden', 'gazebo', 'covered_area', 'outdoor_furniture',
    'sun_loungers', 'bbq', 'grill', 'parking'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/kuca-za-odmor-lipa/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 14) as n;
end
$$;
