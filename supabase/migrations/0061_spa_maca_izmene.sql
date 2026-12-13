-- Vikendly 0061: Apartmani Spa Maca (Petrovaradin) – the owner's answers on WhatsApp, 12 Dec 2026. Needs 0053 first.
-- Still NOT published.
-- The owner's prices, used as they are (our 15% comes out of them), in dinars, shown on the site in euros
-- (1 € ≈ 117 din, rounded):
--   * Studio for 2: 4,000 din a night (€34), weekend 5,000 din (€43)
--   * Apartment for 3: weekday 5,000 din (€43), weekend 6,000 din (€51)
--   * Apartment with two bedrooms for 4–5: weekday 8,000 din (€68), weekend 12,000 din (€102)
--   The five apartments we had guessed from their listings (0053) are replaced by these three.
--   * Indoor pool for overnight guests: 2,000 din (about €17) per person extra.
--   * Parties: up to 10 people €500, from 15 h to 11 h the next day, loud music allowed until 1 h.
--     Our earlier party levels (15/20/30 people, from their old listing) are taken out – bigger groups on request.
--   * Arrival from 15 h, departure by 11 h; minimum 1 night.
--   * Exit festival: €50 per person; New Year: studio €100, three-room €150, otherwise €50 per person
--     (in the rules text only – the dates are not set as holiday prices).
-- Not answered yet: may we use their photos from ludikamen.rs (13 of the 20 photos).
-- Run once in Supabase → SQL Editor. Safe to run twice.

do $$
declare
  v_id uuid;
begin
  select id into v_id from public.houses where slug = 'apartmani-spa-maca';
  if v_id is null then
    raise notice 'Apartmani Spa Maca not found: run 0053 first';
    return;
  end if;

  update public.houses set
    capacity = 10,
    day_capacity = 10,
    weekday_price = 34,
    weekend_price = 43,
    min_nights = 1,
    check_in_time = '15:00',
    check_out_time = '11:00',
    description_sr = 'Apartmani Spa Maca su u Petrovaradinu, u Preradovićevoj ulici, nadomak Petrovaradinske pijace i tri kilometra od centra Novog Sada. Srce objekta je zatvoreni bazen sa slanom vodom, zagrejan na oko 32 °C tokom cele godine, sa ležaljkama, đakuzi mlaznicama i salonom za druženje uz bazen. Tu su i sauna, slana soba i uređeno dvorište sa baštenskim garniturama. Na raspolaganju su studio za dve osobe, apartman za tri osobe i apartman sa dve spavaće sobe za četiri do pet osoba, svi moderno uređeni, sa klimom, TV-om, Wi-Fi-jem i kuhinjom. Gosti koji noće mogu da koriste bazen uz doplatu. Bazen i prostor oko njega iznajmljuju se i za proslave – rođendane, devojačke i momačke večeri i druženja – za društvo do 10 osoba, od 15 h do 11 h narednog dana, uz glasnu muziku do 1 h posle ponoći; za veće društvo cena je po dogovoru. Parking je u sklopu objekta, pod video nadzorom, a piće se može dostaviti u sobu. Autobuska stanica u Petrovaradinu je na minut hoda, a železnička na pet minuta. Idealno za proslave uz bazen i za spa vikend u dvoje ili sa društvom.',
    description_en = 'Apartmani Spa Maca are in Petrovaradin, in Preradovićeva street, near the Petrovaradin market and three kilometres from the centre of Novi Sad. At their heart is an indoor salt-water pool, heated to about 32 °C all year round, with sun loungers, jacuzzi jets and a lounge by the water. There is also a sauna, a salt room and a landscaped garden with outdoor furniture. There is a studio for two, an apartment for three and an apartment with two bedrooms for four or five, all modern, with air conditioning, TV, Wi-Fi and a kitchen. Overnight guests can use the pool for an extra charge. The pool and the space around it can also be rented for parties – birthdays, hen and stag parties and get-togethers – for groups of up to 10, from 3 pm to 11 am the next day, with loud music until 1 am; for bigger groups the price is agreed. Parking is on site under video surveillance, and drinks can be brought to your room. The Petrovaradin bus station is a minute''s walk away and the railway station five minutes. Ideal for pool parties and for a spa weekend for two or with friends.',
    rules_sr = E'Samo za goste starije od 21 godine.\nDolazak od 15 h, odlazak do 11 h. Najmanje 1 noć.\nZatvoreni bazen za goste koji noće: doplata 2.000 din (oko €17) po osobi.\nProslava uz bazen do 10 osoba: €500, od 15 h do 11 h narednog dana, glasna muzika do 1 h. Za veće društvo cena po dogovoru.\nTokom Exit festivala: €50 po osobi za noć.\nNova godina: studio €100, trosoban apartman €150, inače €50 po osobi.\nZabranjeno pušenje u apartmanima. Kućni ljubimci nisu dozvoljeni.',
    rules_en = E'Guests aged 21 and over only.\nArrival from 3 pm, departure by 11 am. Minimum 1 night.\nIndoor pool for overnight guests: 2,000 din (about €17) per person extra.\nPool party for up to 10 people: €500, from 3 pm to 11 am the next day, loud music until 1 am. Bigger groups: price on request.\nDuring the Exit festival: €50 per person per night.\nNew Year: studio €100, three-room apartment €150, otherwise €50 per person.\nNo smoking in the apartments. No pets.'
  where id = v_id;

  -- The five guessed apartments (0053) go; the owner's three come in
  delete from public.house_units
  where house_id = v_id and party_only = false
    and name in ('Studio', 'Studio sa zvezdanim nebom', 'Dvosoban apartman sa đakuzijem', 'Trosoban apartman', 'Penthaus');

  if not exists (select 1 from public.house_units where house_id = v_id and name = 'Studio za 2 osobe') then
    insert into public.house_units (
      house_id, sort_order, name, capacity, weekday_price, weekend_price,
      parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time
    )
    select v_id, (ordinality - 1)::int, u.name, u.capacity, u.weekday, u.weekend,
      false, false, false, '15:00', '11:00'
    from unnest(
      array['Studio za 2 osobe', 'Apartman za 3 osobe', 'Apartman sa dve spavaće sobe'],
      array[2, 3, 5],
      array[34, 43, 68]::numeric[],
      array[43, 51, 102]::numeric[]
    ) with ordinality as u(name, capacity, weekday, weekend, ordinality);
  end if;

  -- The pool for parties: up to 10 people, €500 any day
  update public.house_units set
    sort_order = 3,
    day_capacity = 10,
    check_in_time = '15:00',
    check_out_time = '11:00',
    party_prices = '[{"max_guests": 10, "weekday_price": 500, "weekend_price": 500}]'::jsonb
  where house_id = v_id and party_only = true and name = 'Bazen i dvorište za proslave';
end
$$;
