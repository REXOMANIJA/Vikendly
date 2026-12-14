-- Vikendly 0067: Apartmani Spa Maca – how many apartments of each kind, and New Year prices (owner on WhatsApp,
-- 14 Dec 2026). Needs 0053 and 0061 first. The house stays unpublished.
--   * 5 studios (for 2), 1 apartment for 3, 2 apartments with two bedrooms (for 4–5) – each one is now its own
--     unit, so a bigger group can take several at once (23 people in all).
--   * New Year's Eve (night of 31 Dec 2026), owner's prices: studio €100, apartment for 3 €150,
--     two-bedroom apartment €250 for 5 people (€300 for 6 – in the rules text).
--   * Pool heated up to 30 °C (not "about 32 °C"); a games room with billiards, darts and table football.
--   * Pool party: new level up to 20 people €900 (owner's price); his photo of a party table by the pool
--     in public/images/houses/apartmani-spa-maca/21.jpg (no guests in it) – only live after upload.
-- Run once in Supabase → SQL Editor. Safe to run twice.

do $$
declare
  v_id uuid;
  v_studio uuid;
  v_two uuid;
  v_three uuid;
  i int;
begin
  select id into v_id from public.houses where slug = 'apartmani-spa-maca';
  if v_id is null then
    raise notice 'Apartmani Spa Maca not found: run 0053 and 0061 first';
    return;
  end if;

  -- Studios: the one from 0061 becomes "Studio 1", then 2–5 as copies of it
  update public.house_units set name = 'Studio 1' where house_id = v_id and name = 'Studio za 2 osobe';
  select id into v_studio from public.house_units where house_id = v_id and name = 'Studio 1';
  if v_studio is not null then
    for i in 2..5 loop
      insert into public.house_units (
        house_id, sort_order, name, capacity, day_capacity, weekday_price, weekend_price,
        parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
        party_prices, price_tiers, party_only
      )
      select house_id, 0, 'Studio ' || i, capacity, day_capacity, weekday_price, weekend_price,
        parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
        party_prices, price_tiers, party_only
      from public.house_units
      where id = v_studio
        and not exists (select 1 from public.house_units where house_id = v_id and name = 'Studio ' || i);
    end loop;
  end if;

  -- Two-bedroom apartments: "… 1" and a copy "… 2"
  update public.house_units set name = 'Apartman sa dve spavaće sobe 1'
  where house_id = v_id and name = 'Apartman sa dve spavaće sobe';
  select id into v_two from public.house_units where house_id = v_id and name = 'Apartman sa dve spavaće sobe 1';
  if v_two is not null and not exists (
    select 1 from public.house_units where house_id = v_id and name = 'Apartman sa dve spavaće sobe 2'
  ) then
    insert into public.house_units (
      house_id, sort_order, name, capacity, day_capacity, weekday_price, weekend_price,
      parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
      party_prices, price_tiers, party_only
    )
    select house_id, 0, 'Apartman sa dve spavaće sobe 2', capacity, day_capacity, weekday_price, weekend_price,
      parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
      party_prices, price_tiers, party_only
    from public.house_units where id = v_two;
  end if;

  select id into v_three from public.house_units where house_id = v_id and name = 'Apartman za 3 osobe';

  -- Order: studios, apartment for 3, two-bedroom apartments, pool for parties
  update public.house_units set sort_order = case
      when name like 'Studio %' then substring(name from 'Studio (\d+)')::int - 1
      when name = 'Apartman za 3 osobe' then 5
      when name = 'Apartman sa dve spavaće sobe 1' then 6
      when name = 'Apartman sa dve spavaće sobe 2' then 7
      else 8
    end
  where house_id = v_id;

  -- Whole house: 5 × 2 + 3 + 2 × 5 = 23 people
  update public.houses set capacity = 23 where id = v_id;

  -- New Year's Eve prices (one night, 31 Dec 2026), per unit
  if not exists (select 1 from public.house_special_prices where house_id = v_id and label = 'Nova godina') then
    insert into public.house_special_prices (house_id, unit_id, label, first_night, last_night, price)
    select v_id, u.id, 'Nova godina', '2026-12-31', '2026-12-31',
      case
        when u.name like 'Studio %' then 100
        when u.name = 'Apartman za 3 osobe' then 150
        else 250
      end
    from public.house_units u
    where u.house_id = v_id and u.party_only = false;
  end if;

  update public.houses set
    rules_sr = replace(rules_sr,
      'Nova godina: studio €100, trosoban apartman €150, inače €50 po osobi.',
      'Nova godina (31. 12.): studio €100, apartman za 3 osobe €150, apartman sa dve spavaće sobe €250 za 5 osoba (€300 za 6 osoba).'),
    rules_en = replace(rules_en,
      'New Year: studio €100, three-room apartment €150, otherwise €50 per person.',
      'New Year''s Eve (31 Dec): studio €100, apartment for 3 €150, two-bedroom apartment €250 for 5 people (€300 for 6).'),
    description_sr = replace(description_sr,
      'Na raspolaganju su studio za dve osobe, apartman za tri osobe i apartman sa dve spavaće sobe za četiri do pet osoba,',
      'Na raspolaganju je pet studija za dve osobe, apartman za tri osobe i dva apartmana sa dve spavaće sobe za četiri do pet osoba – ukupno do 23 osobe –,'),
    description_en = replace(description_en,
      'There is a studio for two, an apartment for three and an apartment with two bedrooms for four or five,',
      'There are five studios for two, an apartment for three and two apartments with two bedrooms for four or five – up to 23 people in all –,')
  where id = v_id;

  -- Pool up to 30 °C (not 32), and a games room with billiards, darts and table football
  update public.houses set
    description_sr = replace(description_sr, 'zagrejan na oko 32 °C tokom cele godine', 'zagrejan do 30 °C tokom cele godine'),
    description_en = replace(description_en, 'heated to about 32 °C all year round', 'heated up to 30 °C all year round')
  where id = v_id;
  update public.houses set
    description_sr = replace(description_sr,
      'Tu su i sauna, slana soba i uređeno dvorište sa baštenskim garniturama.',
      'Tu su i sauna, slana soba, prostorija sa bilijarom, pikadom i stonim fudbalom i uređeno dvorište sa baštenskim garniturama.'),
    description_en = replace(description_en,
      'There is also a sauna, a salt room and a landscaped garden with outdoor furniture.',
      'There is also a sauna, a salt room, a games room with billiards, darts and table football, and a landscaped garden with outdoor furniture.')
  where id = v_id and position('bilijar' in description_sr) = 0;

  -- Pool party: up to 10 people €500, up to 20 people €900 (owner's prices)
  update public.house_units set
    day_capacity = 20,
    party_prices = '[{"max_guests": 10, "weekday_price": 500, "weekend_price": 500},
                     {"max_guests": 20, "weekday_price": 900, "weekend_price": 900}]'::jsonb
  where house_id = v_id and party_only = true and name = 'Bazen i dvorište za proslave';
  update public.houses set
    day_capacity = 20,
    rules_sr = replace(rules_sr,
      'Proslava uz bazen do 10 osoba: €500, od 15 h do 11 h narednog dana, glasna muzika do 1 h. Za veće društvo cena po dogovoru.',
      'Proslava uz bazen: do 10 osoba €500, do 20 osoba €900, od 15 h do 11 h narednog dana, glasna muzika do 1 h. Za veće društvo cena po dogovoru.'),
    rules_en = replace(rules_en,
      'Pool party for up to 10 people: €500, from 3 pm to 11 am the next day, loud music until 1 am. Bigger groups: price on request.',
      'Pool party: up to 10 people €500, up to 20 people €900, from 3 pm to 11 am the next day, loud music until 1 am. Bigger groups: price on request.'),
    description_sr = replace(description_sr, 'za društvo do 10 osoba, od 15 h', 'za društvo do 20 osoba, od 15 h'),
    description_en = replace(description_en, 'for groups of up to 10, from 3 pm', 'for groups of up to 20, from 3 pm')
  where id = v_id;

  -- The owner's photo of a party table by the pool
  insert into public.house_photos (house_id, url, sort_order)
  select v_id, '/images/houses/apartmani-spa-maca/21.jpg', 20
  where not exists (
    select 1 from public.house_photos where house_id = v_id and url = '/images/houses/apartmani-spa-maca/21.jpg'
  );

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array['billiards', 'darts', 'foosball']) as a
  where exists (select 1 from public.amenities where id = a)
    and not exists (select 1 from public.house_amenities where house_id = v_id and amenity_id = a);
end
$$;
