-- Vikendly 0077: new house "Harizma Lux" – two modern cabins in Banja Vrujci (near Mionica / Valjevo) –
-- added 21 Dec 2026, NOT published.
-- From the owner on WhatsApp (21 Dec 2026):
--   * Two cabins of 40 m², each for up to 4 people, each with a fully equipped kitchen, two terraces and use of the yard.
--   * Cabin I: separate bedroom with a double bed 160×200, living room with a sofa bed 160×200.
--   * Cabin II: double bed 160×200 and a corner sofa 160×220 that sleeps two.
--   * Price now €40 a night, holidays €60–80, summer season 15 Jun – 15 Sep €60 a night (owner's prices, no markup).
--   * Arrival from 13 h, departure by 10 h (earlier arrival / late departure if the cabin is free). Deposit 30 %.
-- Summer season is a holiday price per cabin (nights 15 Jun – 14 Sep 2027). Holiday €60–80 only in the rules text
-- until the owner says which holidays cost what. Minimum stay not given: 1 night for now.
-- Map pin: centre of Banja Vrujci (OpenStreetMap), approximate; move it in admin when the owner sends the location.
-- Photos: owner's own, sent on WhatsApp for the listing, public/images/houses/harizma-lux/01.jpg … 20.jpg.
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice.

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'harizma-lux') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'harizma-lux', 'Harizma Lux', 'divcibare', 8, 2, 2,
    40, 40, 1,
    E'Harizma Lux su dve nove, moderne kućice u Banji Vrujci, u zelenom dvorištu oivičenom tujama, sa šumom odmah iza. Svaka kućica ima 40 m² i prima do 4 osobe, a mogu se rezervisati posebno ili obe zajedno – za dve porodice ili društvo do 8 osoba.\n\nPrva kućica ima odvojenu spavaću sobu sa francuskim ležajem 160×200 i dnevni boravak sa trosedom na razvlačenje iste veličine. Druga ima francuski ležaj 160×200 i ugaonu garnituru 160×220 na kojoj spavaju još dvoje.\n\nObe kućice imaju potpuno opremljenu kuhinju sa trpezarijskim stolom, klima-uređaj, TV i velika staklena vrata ka travnjaku. Svaka ima po dve terase sa baštenskim nameštajem, a dvorište je na raspolaganju gostima.\n\nBanja Vrujci je poznata po bazenima na izvorima tople vode, a do Valjeva i Divčibara se stiže kolima.',
    E'Harizma Lux is two new, modern cabins in Banja Vrujci, in a green yard lined with thuja trees, with the forest right behind. Each cabin is 40 m² and sleeps up to 4, and you can book one or both – for two families or a group of up to 8.\n\nThe first cabin has a separate bedroom with a 160×200 double bed and a living room with a sofa bed of the same size. The second has a 160×200 double bed and a 160×220 corner sofa that sleeps two more.\n\nBoth cabins have a fully equipped kitchen with a dining table, air conditioning, a TV and large glass doors onto the lawn. Each has two terraces with garden furniture, and guests can use the yard.\n\nBanja Vrujci is known for its pools fed by warm springs, and Valjevo and Divčibare are a drive away.',
    false, false, false,
    '13:00', '10:00', 'Banja Vrujci', 44.2228606, 20.1552518, false,
    E'Cena je po kućici za noćenje; mogu se rezervisati i obe kućice (do 8 osoba).\nLetnja sezona (15. jun – 15. septembar): 60 € po noći. Praznici: 60–80 € po noći.\nAko je kućica slobodna, može se doći ranije ili otići kasnije.\nDepozit: 30 %.',
    E'The price is per cabin per night; you can also book both cabins (up to 8 people).\nSummer season (15 June – 15 September): €60 a night. Holidays: €60–80 a night.\nIf the cabin is free, you can arrive earlier or leave later.\nDeposit: 30%.',
    E'Bazeni Banje Vrujci na izvorima tople vode\nValjevo\nDivčibare',
    E'The Banja Vrujci pools on warm springs\nValjevo\nDivčibare'
  )
  returning id into v_id;

  insert into public.house_units (
    house_id, sort_order, name, capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time
  )
  select v_id, (ordinality - 1)::int, u.name, u.capacity, u.weekday, u.weekend,
    false, false, false, '13:00', '10:00'
  from unnest(
    array['Kućica I (spavaća soba + dnevni boravak)', 'Kućica II'],
    array[4, 4],
    array[40, 40]::numeric[],
    array[40, 40]::numeric[]
  ) with ordinality as u(name, capacity, weekday, weekend, ordinality);

  -- Summer season, per cabin
  insert into public.house_special_prices (house_id, unit_id, label, first_night, last_night, price)
  select v_id, id, 'Letnja sezona', '2027-06-15', '2027-09-14', 60
  from public.house_units where house_id = v_id;

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['family']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'tv', 'hot_water', 'towels', 'bed_linen', 'ac', 'heating', 'kitchen', 'fridge', 'stove',
    'cookware', 'dining_table', 'terrace', 'garden', 'outdoor_furniture', 'private_entrance',
    'ground_floor', 'forest_view'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/harizma-lux/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 20) as n;
end
$$;
