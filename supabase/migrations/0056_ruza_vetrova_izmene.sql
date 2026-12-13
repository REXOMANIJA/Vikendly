-- Vikendly 0056: changes to "Vila Ruža vetrova" (Berkasovo) asked for by the owner on Messenger, 13 Dec 2026,
-- after she saw the preview link. Needs 0051 first. Still NOT published.
--   * Pets and smoking are allowed.
--   * Any number of people ("neograničen broj ljudi" instead of "do 200"): saved as 1000, which the site shows
--     as "neograničen broj ljudi".
--   * Owner prices: whole estate 12 h – €500 Friday, Saturday and Sunday, €400 on weekdays; 6 hours on weekdays
--     only – €300 without a package; children's birthday 4 hours – €300 with a package (from the owner's flyer:
--     pool, basketball and beach volleyball, 4 family pizzas from Picerija Pikaso, juice for the children, coffee
--     for the adults, a half-metre pancake for every child; any number of children and adults; 12–16 h or 17–21 h).
--     Vikendly prices (our share on top, as agreed – 500 → 590 as before): 12 h €470 / €590, 6 h €350,
--     children's birthday €350.
--     Sunday at the weekend price: migration 0057 (house option "Vikend cena važi i nedeljom").
--   * Travel times: the owner says Manastir Privina Glava is the closer one (about 8 min) and Galerija Save
--     Šumanovića in Šid about 15 min – the measured times were the other way round.
-- Run once in Supabase → SQL Editor. Safe to run twice.

do $$
declare
  v_id uuid;
begin
  select id into v_id from public.houses where slug = 'ruza-vetrova-berkasovo';
  if v_id is null then
    raise notice 'Vila Ruža vetrova not found: run 0051 first';
    return;
  end if;

  update public.houses set
    pets_allowed = true,
    smoking_allowed = true,
    day_capacity = 1000,
    weekday_price = 350,
    weekend_price = 350,
    description_sr = replace(description_sr,
      'Hrana, piće, muzika i dodatni sadržaji mogu se organizovati po dogovoru.',
      'Hrana, piće, muzika i dodatni sadržaji mogu se organizovati po dogovoru, a kućni ljubimci su dobrodošli.'),
    description_en = replace(description_en,
      'Food, drinks, music and extra entertainment can be arranged on request.',
      'Food, drinks, music and extra entertainment can be arranged on request, and pets are welcome.'),
    rules_sr = E'Samo za proslave i druženja, bez noćenja.\nCelo imanje na 12 sati (npr. od 9 do 21 h): €470 od ponedeljka do četvrtka, €590 petkom, subotom i nedeljom.\n6 sati: €350, samo radnim danima.\nDečiji rođendan, 4 sata (od 12 do 16 h ili od 17 do 21 h): €350, uz 4 porodične pice, sokove za decu, kafu za odrasle i palačinku od pola metra za svako dete.\nBroj gostiju nije ograničen, a cena je ista.\nCelo imanje je samo za vaše društvo.\nKućni ljubimci i pušenje su dozvoljeni.\nHrana, piće i muzika po dogovoru.',
    rules_en = E'Only for celebrations and get-togethers, no overnight stays.\nWhole estate for 12 hours (e.g. 9 am to 9 pm): €470 Monday to Thursday, €590 on Friday, Saturday and Sunday.\n6 hours: €350, weekdays only.\nChildren''s birthday, 4 hours (12–4 pm or 5–9 pm): €350, with 4 family pizzas, juice for the children, coffee for the adults and a half-metre pancake for every child.\nAny number of guests, same price.\nThe whole estate is just for your group.\nPets and smoking are allowed.\nFood, drinks and music on request.'
  where id = v_id;

  -- The existing space becomes the 12-hour offer
  update public.house_units set
    name = 'Celo imanje – 12 sati',
    day_capacity = 1000,
    pets_allowed = true,
    smoking_allowed = true,
    party_prices = '[{"max_guests": 1000, "weekday_price": 470, "weekend_price": 590}]'::jsonb
  where house_id = v_id and name in ('Celo imanje', 'Celo imanje – 12 sati');

  if not exists (select 1 from public.house_units where house_id = v_id and name = '6 sati – radnim danima') then
    insert into public.house_units (
      house_id, sort_order, name, capacity, day_capacity, weekday_price, weekend_price,
      parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
      party_prices, price_tiers, party_only
    ) values (
      v_id, 1, '6 sati – radnim danima', 0, 1000, 0, 0,
      true, true, true, '09:00', '21:00',
      '[{"max_guests": 1000, "weekday_price": 350, "weekend_price": 350}]'::jsonb, '[]'::jsonb, true
    );
  end if;

  if not exists (select 1 from public.house_units where house_id = v_id and name = 'Dečiji rođendan – 4 sata sa paketom') then
    insert into public.house_units (
      house_id, sort_order, name, capacity, day_capacity, weekday_price, weekend_price,
      parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time,
      party_prices, price_tiers, party_only
    ) values (
      v_id, 2, 'Dečiji rođendan – 4 sata sa paketom', 0, 1000, 0, 0,
      true, true, true, '12:00', '21:00',
      '[{"max_guests": 1000, "weekday_price": 350, "weekend_price": 350}]'::jsonb, '[]'::jsonb, true
    );
  end if;
  update public.house_units set
    party_prices = '[{"max_guests": 1000, "weekday_price": 350, "weekend_price": 350}]'::jsonb,
    check_in_time = '12:00', check_out_time = '21:00'
  where house_id = v_id and name = 'Dečiji rođendan – 4 sata sa paketom' and party_prices = '[]'::jsonb;
end
$$;

-- Travel times from the estate, as the owner knows them (car)
insert into public.travel_times (key, car_minutes, car_km, walk_minutes, walk_km, computed_at) values
  ('45.17327,19.26090>45.13661,19.29870', 7.6, 6.2, null, null, now()),  -- Manastir Privina Glava
  ('45.17327,19.26090>45.12745,19.22822', 12.6, 9.3, null, null, now())  -- Galerija Save Šumanovića, Šid
on conflict (key) do update set
  car_minutes = excluded.car_minutes, car_km = excluded.car_km, computed_at = excluded.computed_at;
