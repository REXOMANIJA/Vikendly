-- Vikendly 0078: "Kuća se izdaje samo cela – bira se jedna ponuda" – a house option (admin → house → Delovi objekta).
-- When it is on, the listing's parts are offers of the same whole house (e.g. overnight stay, day hire, children's
-- birthday): the booking box lets the guest pick only one of them, and the server refuses a request with more.
-- Asked for by the owner of Kuća za odmor Lipa on 21 Dec 2026 ("objekat se ne izdaje u delovima"); turned on for it here.
-- Needs 0057 (it redefines the preview function with the new column). Run once in Supabase → SQL Editor. Safe to run twice.

alter table public.houses add column if not exists one_offer boolean not null default false;

-- The public site may read the new column (see 0023: column-level grant on houses)
grant select (one_offer) on public.houses to anon;

-- Private preview link (0030): same as 0057, plus one_offer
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
      h.sunday_weekend, h.one_offer,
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

update public.houses set one_offer = true where slug = 'kuca-za-odmor-lipa' and not one_offer;

-- Check: should return one row, one_offer
select column_name from information_schema.columns
where table_schema = 'public' and table_name = 'houses' and column_name = 'one_offer';
