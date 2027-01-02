-- "Izdvojeno za ovaj vikend" now picks its houses by itself every week (lib/weekly-picks.ts).
-- The number in admin (featured_rank) means "always show this house". This clears the old numbers so the
-- automatic choice gets all six places. Run AFTER the site upload. Safe to run twice: only the old numbers
-- are cleared, a house given another number later keeps it.
update public.houses
set featured_rank = null
where (slug, featured_rank) in (
    ('kutak-u-vranicu', 1), ('nase-brdo-apartmani', 2), ('floris', 4), ('3-mount-view', 5), ('vila-ami-kremna', 6)
  )
  or (featured_rank is not null and not is_published);

-- Check: this must show no rows (or only houses you want on the homepage all the time)
select name, featured_rank from public.houses where featured_rank is not null order by featured_rank;
