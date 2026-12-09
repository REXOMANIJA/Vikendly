-- 0036: house names with the proper Serbian letters (č, ć, š).
-- Only names change; URLs (slugs) stay the same, so old links keep working.
-- Safe to run twice: each update only touches the old spelling.

update houses set name = 'Naša kuća Grocka'
where slug = 'nasa-kuca-grocka' and name = 'Nasa kuca Grocka';

update house_units set name = 'Naša kuća Grocka'
where name = 'Nasa Kuca Grocka'
  and house_id = (select id from houses where slug = 'nasa-kuca-grocka');

update house_units set name = 'Naša kuća Grocka – proslava'
where name = 'Nasa Kuca Grocka proslava'
  and house_id = (select id from houses where slug = 'nasa-kuca-grocka');

update houses set name = 'Košuta'
where slug = 'kosuta' and name = 'Kosuta';
