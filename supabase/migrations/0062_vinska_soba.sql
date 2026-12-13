-- Vikendly 0062: new party venue "Vinska soba" on the old Belgrade road near Sremski Karlovci (Čortanovci side),
-- about 20 km from Novi Sad – added 14 Dec 2026, NOT published.
-- From the owner (WhatsApp, 12 Dec 2026): a hall for celebrations and get-togethers by the main road, decorated with
-- wine bottles (decoration only, wine is not served), bar tables, full cutlery and everything needed for a party;
-- up to 80 people, 5–10 more depending on the set-up; music arranged so it doesn't disturb the neighbours; a very
-- big car park. No overnight stays. Also called "Wine Lounge" in his text.
-- Owner's prices, used as they are (our 15% comes out of them): hire up to 45 guests €500, up to 85 guests €700;
-- New Year €200 more (holiday price for 31 Dec 2026: €700 / €900).
-- Party length and hours not given yet ("po dogovoru" in the rules).
-- Photos: the owner's own, sent on WhatsApp ("razdelite kako vam paše"), 11 photos in
-- public/images/houses/vinska-soba/01.jpg … 11.jpg (01 = cover, the hall at night), none with guests.
-- Address: Stari beogradski put 32 (OpenStreetMap: Sremski Karlovci municipality) – exact pin from OSM.
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice: skipped if the slug already exists.

do $$
declare
  v_id uuid;
  v_unit uuid;
begin
  if exists (select 1 from public.houses where slug = 'vinska-soba') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, day_capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'vinska-soba', 'Vinska soba', 'fruska-gora', 0, 85, null, null,
    500, 500, 1,
    'Vinska soba je prelep i pažljivo uređen prostor za proslave i posebna okupljanja, na starom putu prema Beogradu, svega dvadesetak kilometara od Novog Sada, na obroncima Fruške gore. Ambijent odiše šarmom i elegancijom: zidove i šank krase brojne boce vina, uramljene fotografije i kovani detalji, a velika sala sa drvenim podom, kaminskom peći i natkrivena terasa sa pogledom na zelenilo stvaraju toplu atmosferu za slavlje. Vina su deo dekoracije i nisu u ponudi. Prostor prima do 80 osoba, a uz drugačiji raspored i još 5 do 10 gostiju. Opremljen je barskim stolovima, dugačkim stolovima za sedenje, kompletnim escajgom i svime što je potrebno za nesmetanu proslavu, sa klimom i ventilatorima za prijatnu temperaturu u svako doba godine. Muzika je organizovana tako da ne ometa okolinu, pa se gosti mogu opustiti i uživati u druženju. Uz objekat je izuzetno veliki parking, pa je dolazak jednostavan i za veliko društvo. Bilo da planirate rođendan, punoletstvo, krštenje, poslovno okupljanje, privatnu proslavu ili večernje druženje, Vinska soba pruža elegantan i prilagodljiv ambijent za nezaboravne trenutke sa porodicom, prijateljima i kolegama. Cena zakupa je ista bez obzira na dan: do 45 gostiju ili do 85 gostiju, a za Novu godinu po posebnoj ceni.',
    'Vinska soba ("the wine room") is a beautiful, carefully decorated space for celebrations and special gatherings on the old road to Belgrade, only about twenty kilometres from Novi Sad, on the slopes of Fruška Gora. It is full of charm and elegance: the walls and bar are lined with wine bottles, framed photographs and wrought-iron details, and a large hall with a wooden floor and a tiled stove, plus a covered terrace looking out over the greenery, give a warm atmosphere for a party. The wines are decoration only and are not served. The space takes up to 80 people, or 5 to 10 more with a different layout. It has bar tables, long dining tables, full cutlery and everything needed for a smooth celebration, with air conditioning and ceiling fans for a pleasant temperature all year round. Music is set up so it does not disturb the neighbours, so guests can relax and enjoy themselves. There is a very large car park next to the building, so arriving is easy even for a big group. Whether you are planning a birthday, an 18th birthday, a christening, a business get-together, a private party or an evening with friends, Vinska soba offers an elegant, flexible setting for unforgettable moments with family, friends and colleagues. The hire price is the same any day: for up to 45 or up to 85 guests, with a special price for New Year.',
    true, false, false,
    '12:00', '23:00', 'Stari beogradski put 32', 45.1817139, 19.9529584, false,
    E'Samo za proslave i okupljanja, bez noćenja.\nZakup sale: do 45 gostiju €500, do 85 gostiju €700 – isto svakog dana.\nNova godina: €200 više (€700 / €900).\nTrajanje i satnica proslave po dogovoru.\nVina u dekoraciji nisu u ponudi.',
    E'Only for celebrations and gatherings, no overnight stays.\nHall hire: up to 45 guests €500, up to 85 guests €700 – the same any day.\nNew Year: €200 more (€700 / €900).\nLength and hours of the party on request.\nThe wines on display are decoration only.',
    E'Na starom putu Novi Sad – Beograd, kod Sremskih Karlovaca\nNovi Sad – oko 20 km\nSremski Karlovci – nekoliko minuta vožnje\nFruška gora i vinarije – u blizini',
    E'On the old Novi Sad – Belgrade road, near Sremski Karlovci\nNovi Sad – about 20 km\nSremski Karlovci – a few minutes by car\nFruška Gora and its wineries – nearby'
  )
  returning id into v_id;

  insert into public.house_units (
    house_id, sort_order, name, capacity, day_capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
    party_prices, price_tiers, party_only
  ) values (
    v_id, 0, 'Sala za proslave', 0, 85, 0, 0,
    true, false, false, '12:00', '23:00',
    '[{"max_guests": 45, "weekday_price": 500, "weekend_price": 500},
      {"max_guests": 85, "weekday_price": 700, "weekend_price": 700}]'::jsonb, '[]'::jsonb, true
  )
  returning id into v_unit;

  -- New Year: €200 more for each size
  insert into public.house_special_prices (house_id, unit_id, label, first_night, last_night, price, max_guests)
  values
    (v_id, v_unit, 'Nova godina', '2026-12-31', '2026-12-31', 700, 45),
    (v_id, v_unit, 'Nova godina', '2026-12-31', '2026-12-31', 900, 85);

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['party']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'ac', 'fan', 'heating', 'wood_stove', 'terrace', 'covered_area', 'large_dining', 'outdoor_lighting',
    'parking', 'bus_parking', 'asphalt_road'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/vinska-soba/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 11) as n;
end
$$;
