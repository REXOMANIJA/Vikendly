-- Vikendly 0026: prices by the number of people there that day + new house "3 Mount View".
-- Run once in Supabase → SQL Editor. Safe to run twice.
--
-- 1. "Cena zavisi od broja ljudi tokom dana" (day_pricing): for houses where guests come for a
--    celebration. The price depends on everyone there that day (up to day_capacity), not only on
--    who sleeps; sleeping is included. Group prices (house_price_tiers / unit price_tiers) may then
--    go up to day_capacity, and the house (or unit) price is for day_capacity people.
--    E.g. sleeps 12, up to 30 during the day: up to 10 people €250, up to 20 €300, up to 30 €400.
-- 2. 3 Mount View (Nemenikuće, Kosmaj), priced that way. NOT published, no photos yet.

-- ───────────── 1. Day pricing ─────────────

alter table public.houses add column if not exists day_pricing boolean not null default false;
alter table public.house_units add column if not exists day_pricing boolean not null default false;

-- The public site may read the new column (see 0023: column-level grant on houses)
grant select (day_pricing) on public.houses to anon;

-- Save function: same as 0015, plus day_pricing for the house and its units
create or replace function public.admin_save_house(payload jsonb) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  v_id uuid := nullif(payload->>'id', '')::uuid;
begin
  if not public.is_admin() then
    raise exception 'Not allowed' using errcode = '42501';
  end if;

  if v_id is null then
    insert into public.houses (
      slug, name, destination_id, capacity, day_capacity, bedrooms, bathrooms,
      weekday_price, weekend_price, min_nights,
      description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
      check_in_time, check_out_time, address, lat, lng, is_published, featured_rank, verified_at,
      party_prices, rules_sr, rules_en, nearby_sr, nearby_en, day_pricing
    ) values (
      payload->>'slug', payload->>'name', payload->>'destination_id',
      (payload->>'capacity')::int, nullif(payload->>'day_capacity', '')::int,
      nullif(payload->>'bedrooms', '')::int, nullif(payload->>'bathrooms', '')::int,
      (payload->>'weekday_price')::numeric, (payload->>'weekend_price')::numeric,
      (payload->>'min_nights')::int,
      payload->>'description_sr', payload->>'description_en',
      (payload->>'parties_allowed')::boolean, (payload->>'pets_allowed')::boolean,
      (payload->>'smoking_allowed')::boolean,
      payload->>'check_in_time', payload->>'check_out_time', payload->>'address',
      nullif(payload->>'lat', '')::double precision, nullif(payload->>'lng', '')::double precision,
      (payload->>'is_published')::boolean, nullif(payload->>'featured_rank', '')::int,
      nullif(payload->>'verified_at', '')::date,
      coalesce(payload->'party_prices', '[]'::jsonb),
      coalesce(payload->>'rules_sr', ''), coalesce(payload->>'rules_en', ''),
      coalesce(payload->>'nearby_sr', ''), coalesce(payload->>'nearby_en', ''),
      coalesce((payload->>'day_pricing')::boolean, false)
    )
    returning id into v_id;
  else
    update public.houses set
      slug = payload->>'slug',
      name = payload->>'name',
      destination_id = payload->>'destination_id',
      capacity = (payload->>'capacity')::int,
      day_capacity = nullif(payload->>'day_capacity', '')::int,
      bedrooms = nullif(payload->>'bedrooms', '')::int,
      bathrooms = nullif(payload->>'bathrooms', '')::int,
      weekday_price = (payload->>'weekday_price')::numeric,
      weekend_price = (payload->>'weekend_price')::numeric,
      min_nights = (payload->>'min_nights')::int,
      description_sr = payload->>'description_sr',
      description_en = payload->>'description_en',
      parties_allowed = (payload->>'parties_allowed')::boolean,
      pets_allowed = (payload->>'pets_allowed')::boolean,
      smoking_allowed = (payload->>'smoking_allowed')::boolean,
      check_in_time = payload->>'check_in_time',
      check_out_time = payload->>'check_out_time',
      address = payload->>'address',
      lat = nullif(payload->>'lat', '')::double precision,
      lng = nullif(payload->>'lng', '')::double precision,
      is_published = (payload->>'is_published')::boolean,
      featured_rank = nullif(payload->>'featured_rank', '')::int,
      verified_at = nullif(payload->>'verified_at', '')::date,
      party_prices = coalesce(payload->'party_prices', '[]'::jsonb),
      -- Missing from the payload (an older admin page) = keep what is saved
      rules_sr = coalesce(payload->>'rules_sr', rules_sr),
      rules_en = coalesce(payload->>'rules_en', rules_en),
      nearby_sr = coalesce(payload->>'nearby_sr', nearby_sr),
      nearby_en = coalesce(payload->>'nearby_en', nearby_en),
      day_pricing = coalesce((payload->>'day_pricing')::boolean, day_pricing)
    where id = v_id;
    if not found then
      raise exception 'House not found' using errcode = 'P0002';
    end if;
  end if;

  insert into public.house_owner_contacts (house_id, phone, updated_at)
  values (v_id, payload->>'owner_phone', now())
  on conflict (house_id) do update set phone = excluded.phone, updated_at = now();

  delete from public.house_categories hc where hc.house_id = v_id;
  insert into public.house_categories (house_id, category_id)
    select v_id, value from jsonb_array_elements_text(coalesce(payload->'category_ids', '[]'));

  delete from public.house_amenities ha where ha.house_id = v_id;
  insert into public.house_amenities (house_id, amenity_id)
    select v_id, value from jsonb_array_elements_text(coalesce(payload->'amenity_ids', '[]'));

  delete from public.house_photos hp where hp.house_id = v_id;
  insert into public.house_photos (house_id, url, sort_order)
    select v_id, value, (ordinality - 1)::int
    from jsonb_array_elements_text(coalesce(payload->'photos', '[]')) with ordinality;

  delete from public.house_price_tiers pt where pt.house_id = v_id;
  insert into public.house_price_tiers (house_id, max_guests, weekday_price, weekend_price)
    select v_id, (t->>'max_guests')::int, (t->>'weekday_price')::numeric, (t->>'weekend_price')::numeric
    from jsonb_array_elements(coalesce(payload->'price_tiers', '[]')) as t;

  -- Units: kept in the order they were entered. Existing ids are kept (old booking requests
  -- point to them); units no longer in the list are deleted.
  delete from public.house_units u
  where u.house_id = v_id
    and u.id not in (
      select nullif(x->>'id', '')::uuid
      from jsonb_array_elements(coalesce(payload->'units', '[]')) as x
      where nullif(x->>'id', '') is not null
    );
  insert into public.house_units (
    id, house_id, sort_order, name, capacity, day_capacity, weekday_price, weekend_price,
    parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time, party_prices, price_tiers,
    party_only, day_pricing
  )
  select
    coalesce(nullif(x->>'id', '')::uuid, gen_random_uuid()), v_id, (ordinality - 1)::int,
    x->>'name', (x->>'capacity')::int, nullif(x->>'day_capacity', '')::int,
    (x->>'weekday_price')::numeric, (x->>'weekend_price')::numeric,
    (x->>'parties_allowed')::boolean, (x->>'pets_allowed')::boolean, (x->>'smoking_allowed')::boolean,
    x->>'check_in_time', x->>'check_out_time', coalesce(x->'party_prices', '[]'::jsonb),
    coalesce(x->'price_tiers', '[]'::jsonb),
    coalesce((x->>'party_only')::boolean, false),
    coalesce((x->>'day_pricing')::boolean, false)
  from jsonb_array_elements(coalesce(payload->'units', '[]')) with ordinality as list(x, ordinality)
  on conflict (id) do update set
    sort_order = excluded.sort_order,
    name = excluded.name,
    capacity = excluded.capacity,
    day_capacity = excluded.day_capacity,
    weekday_price = excluded.weekday_price,
    weekend_price = excluded.weekend_price,
    parties_allowed = excluded.parties_allowed,
    pets_allowed = excluded.pets_allowed,
    smoking_allowed = excluded.smoking_allowed,
    check_in_time = excluded.check_in_time,
    check_out_time = excluded.check_out_time,
    party_prices = excluded.party_prices,
    price_tiers = excluded.price_tiers,
    party_only = excluded.party_only,
    day_pricing = excluded.day_pricing
  -- a unit id can only be updated within its own house
  where public.house_units.house_id = excluded.house_id;

  return v_id;
end;
$$;

-- ───────────── 2. 3 Mount View ─────────────
-- Details from the owner (prices, sleeping places, music rules, phone) and the house's Instagram
-- @3mount_view (pool, covered terrace, sun loungers, wooden interior with air conditioning,
-- football goal, view of Kosmaj). No photos: the team adds them in admin, then publishes.
-- To check in admin before publishing: bathrooms, check-in/out times, pets, parking, map pin
-- (now the centre of Nemenikuće).
-- Price per night (= per day of the stay) by everyone there that day: up to 10 €250,
-- up to 20 €300, up to 30 €400 (the house price). Sleeps 12.

do $$
declare
  v_id uuid;
begin
  if exists (select 1 from public.houses where slug = '3-mount-view') then
    return;
  end if;

  insert into public.houses (
    slug, name, destination_id, capacity, day_capacity, day_pricing, bedrooms, bathrooms,
    weekday_price, weekend_price, min_nights,
    description_sr, description_en, parties_allowed, pets_allowed, smoking_allowed,
    check_in_time, check_out_time, address, lat, lng, is_published, rules_sr, rules_en
  ) values (
    '3-mount-view', '3 Mount View', 'kosmaj', 12, 30, true, 3, 1,
    400, 400, 1,
    'Skriveni kutak mira na obroncima Kosmaja, u selu Nemenikuće, manje od sat vremena vožnje od Beograda. Kuća ima dve sobe sa bračnim krevetima, poseban apartman za četiri osobe i dnevnu sobu za još četiri – ukupno dvanaest mesta za spavanje. Unutrašnjost je obložena drvetom, sa klimom, kuhinjom i trpezarijskim delom. Napolju je veliki bazen sa terasom i ležaljkama, natkrivena terasa sa pogledom na brda, prostrano dvorište sa travnjakom i golom za fudbal i šator za druženja. Kuća ima svoje ozvučenje. Idealna za porodice, društvo i proslave do 30 osoba tokom dana.',
    'A hidden corner of peace on the slopes of Kosmaj, in the village of Nemenikuće, less than an hour''s drive from Belgrade. The house has two bedrooms with double beds, a separate apartment for four and a living room for four more – twelve sleeping places in total. The interior is lined with wood, with air conditioning, a kitchen and a dining area. Outside there is a large pool with a deck and sun loungers, a covered terrace with a view of the hills, a big lawn with a football goal and a marquee for gatherings. The house has its own sound system. Ideal for families, friends and celebrations of up to 30 people during the day.',
    true, false, false,
    '14:00', '11:00', 'Nemenikuće, Kosmaj (Sopot)', 44.4833, 20.5667, false,
    E'Smeštaj (spavanje) do 12 osoba; tokom dana do 30 osoba.\nMuzika uživo i DJ nisu dozvoljeni u dvorištu.\nU dvorištu je dozvoljena muzika sa našeg ozvučenja do 22 h; u kući nema vremenskog ograničenja.',
    E'Sleeps up to 12; up to 30 people during the day.\nLive music and DJs are not allowed in the yard.\nMusic from our sound system is allowed in the yard until 10 pm; indoors there is no time limit.'
  )
  returning id into v_id;

  -- Smaller groups (people that day); up to 30 = the house price above
  insert into public.house_price_tiers (house_id, max_guests, weekday_price, weekend_price)
  values (v_id, 10, 250, 250), (v_id, 20, 300, 300);

  insert into public.house_categories (house_id, category_id)
  values (v_id, 'pool'), (v_id, 'party'), (v_id, 'family');

  insert into public.house_amenities (house_id, amenity_id)
  select v_id, a from unnest(array[
    'pool', 'terrace', 'covered_area', 'sun_loungers', 'outdoor_furniture', 'garden', 'gazebo',
    'football_goal', 'sound_system', 'books', 'ac', 'kitchen', 'dining_table', 'mountain_view', 'parking'
  ]) as a
  where exists (select 1 from public.amenities where id = a);

  -- The owner's phone is not in this file (the code is public on GitHub): enter it in admin.
end
$$;
