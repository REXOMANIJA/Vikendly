-- Vikendly 0069: Apartmani Spa Maca – the "apartment for 3" is really an apartment with three bedrooms for
-- 6–7 people (owner on WhatsApp, 14 Dec 2026). Needs 0053, 0061 and 0067 first. The house stays unpublished.
--   * Owner's prices in dinars: weekday 6,000 din (€51), weekend 10,000 din (€85).
--   * New Year's Eve: 31 Dec one night 40,000 din (€342), two nights 50,000 din (€427). The second night
--     (30 Dec or 1 Jan) gets a holiday price of €85, so any two nights with 31 Dec come to €427.
--   * Whole house: 5 × 2 + 7 + 2 × 5 = 27 people.
-- Run once in Supabase → SQL Editor. Safe to run twice.

do $$
declare
  v_id uuid;
  v_three uuid;
begin
  select id into v_id from public.houses where slug = 'apartmani-spa-maca';
  if v_id is null then
    raise notice 'Apartmani Spa Maca not found: run 0053, 0061 and 0067 first';
    return;
  end if;

  update public.house_units set name = 'Apartman sa tri spavaće sobe'
  where house_id = v_id and name = 'Apartman za 3 osobe';
  select id into v_three from public.house_units where house_id = v_id and name = 'Apartman sa tri spavaće sobe';
  if v_three is null then
    raise notice 'Apartment not found: run 0061 and 0067 first';
    return;
  end if;

  update public.house_units set
    capacity = 7,
    day_capacity = greatest(coalesce(day_capacity, 0), 7),
    weekday_price = 51,
    weekend_price = 85,
    price_tiers = '[]'::jsonb
  where id = v_three;

  update public.houses set capacity = 27 where id = v_id;

  -- New Year's Eve: €342 for the night of 31 Dec, €85 for the night before or after (two nights = €427)
  update public.house_special_prices set price = 342
  where house_id = v_id and unit_id = v_three and label = 'Nova godina' and first_night = '2026-12-31';
  insert into public.house_special_prices (house_id, unit_id, label, first_night, last_night, price)
  select v_id, v_three, 'Nova godina', '2026-12-31', '2026-12-31', 342
  where not exists (
    select 1 from public.house_special_prices
    where house_id = v_id and unit_id = v_three and label = 'Nova godina' and first_night = '2026-12-31'
  );
  insert into public.house_special_prices (house_id, unit_id, label, first_night, last_night, price)
  select v_id, v_three, 'Nova godina – druga noć', d::date, d::date, 85
  from unnest(array['2026-12-30', '2027-01-01']) as d
  where not exists (
    select 1 from public.house_special_prices
    where house_id = v_id and unit_id = v_three and first_night = d::date
  );

  update public.houses set
    rules_sr = replace(rules_sr,
      'apartman za 3 osobe €150,',
      'apartman sa tri spavaće sobe €342 za jednu noć ili €427 za dve noći,'),
    rules_en = replace(rules_en,
      'apartment for 3 €150,',
      'three-bedroom apartment €342 for one night or €427 for two nights,'),
    description_sr = replace(replace(description_sr,
      'apartman za tri osobe', 'apartman sa tri spavaće sobe za šest do sedam osoba'),
      'ukupno do 23 osobe', 'ukupno do 27 osoba'),
    description_en = replace(replace(description_en,
      'an apartment for three', 'an apartment with three bedrooms for six or seven'),
      'up to 23 people in all', 'up to 27 people in all')
  where id = v_id;
end
$$;
