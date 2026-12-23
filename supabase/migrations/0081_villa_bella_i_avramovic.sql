-- Vikendly 0081: new house "Villa Bella Kosmaj" (NOT published) and the owner's corrections for Vila Avramović
-- – added 23 Dec 2026.
--
-- A) Villa Bella Kosmaj, Rogača near Kosmaj. From the owner on WhatsApp (22 Dec 2026): €120 a night, sleeps 4
--    comfortably, a stream with little fish on the plot, fire pit, new (built 2026), deposit 30 %, payment to the bank
--    account just before arrival, arrival 11 h, departure 11 h. From their Booking.com listing: 70 m², one bedroom with a
--    queen bed, living room with a sofa bed, bathroom, equipment, pin; no smoking, no pets, no parties.
--    To confirm with the owner: arrival at 11 h (Booking: 14 h), minimum stay, New Year price.
-- B) Vila Avramović, from the owner on Viber: the prices are net, our share goes on top → net ÷ 0.85, rounded up:
--    €50 → €59, €40 → €48, €30 → €36, half board with the night €35 → €42 per person. Kitchenettes in all four-bed rooms
--    and one double room; pets allowed; parties allowed when the whole place is rented; good for team building,
--    hen nights and birthdays.
--
-- No owner phone (the code is public on GitHub): add it in admin, then publish.
-- Run once in Supabase → SQL Editor. Safe to run twice.

-- A) Villa Bella Kosmaj
do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = 'villa-bella-kosmaj') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en, nearby_sr, nearby_en
  ) values (
    'villa-bella-kosmaj', 'Villa Bella Kosmaj', 'beograd', 4, 1, 1,
    120, 120, 1,
    E'Villa Bella Kosmaj je nova, moderna kuća od 70 m² u Rogači, u prirodi podno Kosmaja, završena 2026. godine. Obložena je drvetom, sa visokim drvenim plafonom i staklenim zidom od poda do krova koji gleda na zelenilo i šumu.\n\nDnevna soba, trpezarija i kuhinja su u jednom velikom prostoru, sa kaučem na rasklapanje, televizorom i stolom pored panoramskog prozora. Tu su i spavaća soba sa bračnim krevetom i kupatilo sa tušem. U kući komotno spavaju 4 osobe.\n\nKroz imanje protiče potok sa ribicama, a napolju je i mesto za logorsku vatru. Kuća ima Wi-Fi, klima-uređaj, veš-mašinu i besplatan parking.',
    E'Villa Bella Kosmaj is a new, modern 70 m² house in Rogača, in the countryside below Mount Kosmaj, completed in 2026. It is clad in wood, with a high wooden ceiling and a floor-to-roof glass wall looking out over greenery and woodland.\n\nThe living room, dining area and kitchen share one large space, with a sofa bed, a TV and a table by the panoramic window. There is also a bedroom with a double bed and a bathroom with a shower. The house sleeps 4 comfortably.\n\nA stream with little fish runs through the property, and there is a fire pit outside. The house has Wi-Fi, air conditioning, a washing machine and free parking.',
    false, false, false,
    '11:00', '11:00', 'Rogača, Sopot', 44.4285931, 20.5184518, false,
    E'Depozit: 30 %.\nOstatak se plaća na račun neposredno pre ulaska.',
    E'Deposit: 30%.\nThe rest is paid by bank transfer just before arrival.',
    E'Kosmaj – šumske staze i manastiri',
    E'Kosmaj – forest trails and monasteries'
  )
  returning id into v_id;

  insert into public.house_categories (house_id, category_id)
  select v_id, c from unnest(array['mountain', 'family']) as c
  where exists (select 1 from public.categories where id = c);

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'wifi', 'tv', 'hot_water', 'towels', 'bed_linen', 'wardrobe', 'heating', 'ac', 'kitchen', 'stove', 'cookware',
    'dining_table', 'washer', 'terrace', 'garden', 'fire_pit', 'forest_view', 'parking'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  insert into public.house_photos (house_id, url, sort_order)
    select v_id, format('/images/houses/villa-bella-kosmaj/%s.jpg', lpad(n::text, 2, '0')), n - 1
    from generate_series(1, 19) as n;
end
$$;

-- B) Vila Avramović: prices only where they are still the old ones, so running this twice changes nothing
update public.house_units u set
  weekday_price = case u.weekday_price when 50 then 59 when 40 then 48 when 30 then 36 else u.weekday_price end,
  weekend_price = case u.weekend_price when 50 then 59 when 40 then 48 when 30 then 36 else u.weekend_price end,
  pets_allowed = true,
  parties_allowed = true
from public.houses h
where h.id = u.house_id and h.slug = 'vila-avramovic';

update public.house_units u set name = 'Dvokrevetna soba 1 (sa čajnom kuhinjom)'
from public.houses h
where h.id = u.house_id and h.slug = 'vila-avramovic' and u.name = 'Dvokrevetna soba 1';

update public.houses set
  weekday_price = case weekday_price when 30 then 36 else weekday_price end,
  weekend_price = case weekend_price when 30 then 36 else weekend_price end,
  pets_allowed = true,
  parties_allowed = true,
  description_sr = replace(replace(description_sr,
    'Svaka soba ima svoje kupatilo, centralno grejanje i televizor.',
    'Svaka soba ima svoje kupatilo, centralno grejanje i televizor, a sve četvorokrevetne i jedna dvokrevetna soba imaju i čajnu kuhinju.'),
    'idealno za porodice, društvo i grupe.',
    'idealno za porodice i društvo, a kada se zakupi ceo smeštaj i za tim bilding, devojačke večeri i rođendane. Kućni ljubimci su dobrodošli.'),
  description_en = replace(replace(description_en,
    'Every room has its own bathroom, central heating and a TV.',
    'Every room has its own bathroom, central heating and a TV, and all the four-bed rooms and one double room also have a kitchenette.'),
    'ideal for families, friends and groups.',
    'ideal for families and friends and, when the whole place is rented, for team building, hen nights and birthdays. Pets are welcome.'),
  rules_sr = case when rules_sr like '%zakupi ceo smeštaj%' then rules_sr
    else E'Žurke i proslave su dozvoljene samo kada se zakupi ceo smeštaj.\n' || replace(rules_sr, '35 € po osobi', '42 € po osobi') end,
  rules_en = case when rules_en like '%whole place is rented%' then rules_en
    else E'Parties and celebrations are allowed only when the whole place is rented.\n' || replace(rules_en, 'the night €35 per person', 'the night €42 per person') end
where slug = 'vila-avramovic';

insert into public.house_categories (house_id, category_id)
select h.id, 'party' from public.houses h
where h.slug = 'vila-avramovic'
  and exists (select 1 from public.categories where id = 'party')
  and not exists (select 1 from public.house_categories c where c.house_id = h.id and c.category_id = 'party');
