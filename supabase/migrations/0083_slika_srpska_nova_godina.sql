-- New picture for the offer "Srpska Nova godina": a lit house in the snow at night
-- (Pixabay #3373432, free licence, credit in PHOTO_CREDITS.md). The file is in public/images/holidays/,
-- so the picture shows only after the site upload. It does not switch the offer on. Safe to run twice.
update public.holidays
set image_url = '/images/holidays/srpska-nova-godina.jpg'
where name_sr ilike '%srpska nova%'
  and check_in >= date '2027-01-10' and check_in <= date '2027-01-15';

-- Check: this must show one row
select slug, name_sr, image_url, is_active from public.holidays where name_sr ilike '%srpska nova%';
