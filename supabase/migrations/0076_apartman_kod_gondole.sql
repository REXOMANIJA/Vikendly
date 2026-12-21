-- Vikendly 0076: "Apartman kod gondole" in the centre of Zlatibor – added 21 Dec 2026, NOT published.
-- From the owner, Stevica (WhatsApp, 20 Dec 2026): apartment in the very centre of Zlatibor, by the old bus
-- station, 150 m from the promenade; fully renovated and equipped; living room with kitchen, a bedroom with a
-- French bed and a bathroom; ground floor of a residential building; 42 m² plus an 18 m² terrace; electric heating;
-- €50 a night (owner's price); New Year 3 nights (30 Dec – 2 Jan, per their ad) €450; minimum 2 nights.
-- His ad also lists Wi-Fi, parking, near the ski slopes and "kod gondole" (by the gondola).
-- Not known yet: how many people it sleeps (French bed = 2; the living room has sofas) – 2 for now;
-- check-in/out (14:00 / 10:00 assumed); exact pin (centre of Zlatibor, approximate).
-- Photos: the owner's own (4 phone photos sent on WhatsApp; their two ad posters are left out),
-- public/images/houses/apartman-kod-gondole/01.jpg … 04.jpg. Better photos asked for.
-- No owner phone (the code is public on GitHub): add it in admin.
-- Run once in Supabase → SQL Editor. Safe to run twice.

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'apartman-kod-gondole') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'apartman-kod-gondole', 'Apartman kod gondole', 'zlatibor', 2, 1, 1,
    50, 50, 2,
    E'Apartman kod gondole nalazi se u samom centru Zlatibora, kod stare autobuske stanice, 150 metara od šetališta. Do gondole, prodavnica i restorana stiže se peške.\n\nApartman je potpuno renoviran i opremljen. Ima dnevnu sobu sa kuhinjom, spavaću sobu sa francuskim ležajem i kupatilo, a površine je 42 m², uz terasu od 18 m². Nalazi se u prizemlju stambene zgrade.\n\nGrejanje je na struju. Tu su Wi-Fi i parking.',
    E'Apartman kod gondole is in the very centre of Zlatibor, by the old bus station, 150 metres from the promenade. The gondola, shops and restaurants are within walking distance.\n\nThe apartment is fully renovated and equipped. It has a living room with a kitchen, a bedroom with a French bed and a bathroom, 42 m² plus an 18 m² terrace, on the ground floor of a residential building.\n\nHeating is electric. Wi-Fi and parking are available.',
    false, false, false,
    '14:00', '10:00', 'Zlatibor, centar', 43.7255, 19.6975, false,
    E'Najkraći boravak: 2 noći.\nNova godina: 3 noći za 450 €.',
    E'Minimum stay: 2 nights.\nNew Year: 3 nights for €450.',
    E'Šetalište i centar Zlatibora – 150 m\nGondola – oko 500 m',
    E'Zlatibor promenade and centre – 150 m\nGondola – approx. 500 m'
  )
  returning id into v_id;

  -- New Year: nights of 30 Dec, 31 Dec and 1 Jan = €450 for three nights, only as a whole
  insert into public.house_special_prices (house_id, unit_id, label, first_night, last_night, price, min_nights)
  values (v_id, null, 'Nova godina', '2026-12-30', '2027-01-01', 150, 3);

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['apartment', 'mountain']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'wifi', 'tv', 'hot_water', 'heating', 'kitchen', 'fridge', 'stove', 'oven', 'microwave', 'cookware',
    'dining_table', 'terrace', 'parking', 'near_ski', 'ground_floor'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/apartman-kod-gondole/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 4) as n;
end
$$;
