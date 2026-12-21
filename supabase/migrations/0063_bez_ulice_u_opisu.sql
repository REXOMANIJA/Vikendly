-- Vikendly: house texts name only the place (town / village), never the street.
--
-- Check of 14 Dec 2026: the written address (houses.address) is never shown on the site, but the
-- description of Apartmani Spa Maca named its street ("u Preradovićevoj ulici"). This takes the
-- street out of the Serbian and English description; "u Petrovaradinu" stays.
-- Safe to run more than once: replace() changes nothing when the words are already gone.

update public.houses
set description_sr = replace(description_sr, 'u Petrovaradinu, u Preradovićevoj ulici, nadomak', 'u Petrovaradinu, nadomak'),
    description_en = replace(description_en, 'in Petrovaradin, in Preradovićeva street, near', 'in Petrovaradin, near')
where slug = 'apartmani-spa-maca'
  and (description_sr like '%Preradović%' or description_en like '%Preradović%');
