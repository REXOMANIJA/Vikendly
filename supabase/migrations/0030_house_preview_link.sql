-- 0030: private preview link for a house (also before it is published).
-- Every house gets a secret code; vikendly.com/pregled/<code> shows its page to whoever has the
-- link (e.g. the owner before publishing). The page is not listed anywhere and not in Google.
-- The public key still can't read unpublished houses or the code itself: the page is loaded
-- through get_house_preview(), which returns one house only for the right code and never the
-- written address.
-- Safe to run twice.

alter table public.houses add column if not exists preview_token uuid not null default gen_random_uuid();
create unique index if not exists houses_preview_token_key on public.houses (preview_token);

-- One house in the same shape the public site reads (lib/data.ts HouseRow), plus its holiday prices
create or replace function public.get_house_preview(p_token uuid)
returns jsonb
language sql stable security definer set search_path = '' as $$
  select to_jsonb(x) from (
    select
      h.id, h.slug, h.name, h.destination_id, h.capacity, h.day_capacity, h.day_pricing, h.bedrooms,
      h.bathrooms, h.weekday_price, h.weekend_price, h.min_nights, h.description_sr, h.description_en,
      h.parties_allowed, h.pets_allowed, h.smoking_allowed, h.check_in_time, h.check_out_time,
      h.lat, h.lng, h.featured_rank, h.created_at, h.verified_at, h.party_prices,
      h.rules_sr, h.rules_en, h.nearby_sr, h.nearby_en, h.is_published,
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
