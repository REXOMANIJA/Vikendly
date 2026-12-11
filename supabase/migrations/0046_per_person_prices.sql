-- Vikendly 0046: prices per person.
-- Run once in Supabase → SQL Editor. Safe to run twice.
--
-- Many owners charge per person: e.g. a house for 2 to 4 people at €30 per person per night.
-- per_person = the weekday/weekend price (and holiday prices) are for ONE person:
--   · a house or a unit with beds: per person per night (with "Cena zavisi od broja ljudi tokom
--     dana" on: per person who comes that day, sleeping included);
--   · a party-only space: per person for the party day (its price levels are not used then).
-- min_guests = the fewest people charged (fewer guests still pay for this many). Optional.
-- Group prices ("cene za manje grupe") are not used for per-person places.

alter table public.houses add column if not exists per_person boolean not null default false;
alter table public.houses add column if not exists min_guests int;
alter table public.house_units add column if not exists per_person boolean not null default false;
alter table public.house_units add column if not exists min_guests int;

-- The public site may read the new columns (see 0023: column-level grant on houses)
grant select (per_person, min_guests) on public.houses to anon;

-- Private preview link (0030): same as before, plus the new columns
create or replace function public.get_house_preview(p_token uuid)
returns jsonb
language sql stable security definer set search_path = '' as $$
  select to_jsonb(x) from (
    select
      h.id, h.slug, h.name, h.destination_id, h.capacity, h.day_capacity, h.day_pricing, h.bedrooms,
      h.bathrooms, h.weekday_price, h.weekend_price, h.min_nights, h.description_sr, h.description_en,
      h.parties_allowed, h.pets_allowed, h.smoking_allowed, h.check_in_time, h.check_out_time,
      h.lat, h.lng, h.featured_rank, h.created_at, h.verified_at, h.party_prices,
      h.rules_sr, h.rules_en, h.nearby_sr, h.nearby_en, h.is_published, h.per_person, h.min_guests,
      coalesce((select jsonb_agg(jsonb_build_object('url', p.url, 'sort_order', p.sort_order))
                from public.house_photos p where p.house_id = h.id), '[]') as house_photos,
      coalesce((select jsonb_agg(jsonb_build_object('category_id', c.category_id))
                from public.house_categories c where c.house_id = h.id), '[]') as house_categories,
      coalesce((select jsonb_agg(jsonb_build_object('amenity_id', a.amenity_id))
                from public.house_amenities a where a.house_id = h.id), '[]') as house_amenities,
      coalesce((select jsonb_agg(jsonb_build_object('max_guests', t.max_guests,
                  'weekday_price', t.weekday_price, 'weekend_price', t.weekend_price))
                from public.house_price_tiers t where t.house_id = h.id), '[]') as house_price_tiers,
      coalesce((select jsonb_agg(to_jsonb(u)) from public.house_units u where u.house_id = h.id), '[]') as house_units,
      coalesce((select jsonb_agg(to_jsonb(s)) from public.house_special_prices s where s.house_id = h.id), '[]') as special_prices
    from public.houses h
    where h.preview_token = p_token
  ) x;
$$;

revoke all on function public.get_house_preview(uuid) from public;
grant execute on function public.get_house_preview(uuid) to anon, authenticated;

-- Save function: same as 0026, plus per_person and min_guests for the house and its units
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
      party_prices, rules_sr, rules_en, nearby_sr, nearby_en, day_pricing, per_person, min_guests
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
      coalesce((payload->>'day_pricing')::boolean, false),
      coalesce((payload->>'per_person')::boolean, false),
      nullif(payload->>'min_guests', '')::int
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
      day_pricing = coalesce((payload->>'day_pricing')::boolean, day_pricing),
      per_person = coalesce((payload->>'per_person')::boolean, per_person),
      min_guests = case when payload ? 'min_guests' then nullif(payload->>'min_guests', '')::int else min_guests end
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
    party_only, day_pricing, per_person, min_guests
  )
  select
    coalesce(nullif(x->>'id', '')::uuid, gen_random_uuid()), v_id, (ordinality - 1)::int,
    x->>'name', (x->>'capacity')::int, nullif(x->>'day_capacity', '')::int,
    (x->>'weekday_price')::numeric, (x->>'weekend_price')::numeric,
    (x->>'parties_allowed')::boolean, (x->>'pets_allowed')::boolean, (x->>'smoking_allowed')::boolean,
    x->>'check_in_time', x->>'check_out_time', coalesce(x->'party_prices', '[]'::jsonb),
    coalesce(x->'price_tiers', '[]'::jsonb),
    coalesce((x->>'party_only')::boolean, false),
    coalesce((x->>'day_pricing')::boolean, false),
    coalesce((x->>'per_person')::boolean, false),
    nullif(x->>'min_guests', '')::int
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
    day_pricing = excluded.day_pricing,
    per_person = excluded.per_person,
    min_guests = excluded.min_guests
  -- a unit id can only be updated within its own house
  where public.house_units.house_id = excluded.house_id;

  return v_id;
end;
$$;

revoke execute on function public.admin_save_house(jsonb) from public, anon;
grant execute on function public.admin_save_house(jsonb) to authenticated;

-- Check: should return the column names per_person and min_guests twice (houses, house_units)
select table_name, column_name from information_schema.columns
where table_schema = 'public' and column_name in ('per_person', 'min_guests')
order by table_name, column_name;
