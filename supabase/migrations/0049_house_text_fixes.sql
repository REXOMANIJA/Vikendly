-- 0049: house text clean-up (11 Dec 2026)
--  * names with č/ć/š: Naše Brdo Guča, Marković – kuće za uživanje Valjevo, their units, Perfetto Casa units
--    (slugs / links stay the same)
--  * Vikendica Rankovići: arrival 14:00 and departure 10:00, as its own rules text says
--    (the fields still had the default 15:00 / 11:00)
--  * "U blizini" texts: Floris, Apartmani Ostojić, Naša kuća Grocka, Naše Brdo Guča (typos, emoji, lines
--    already shown elsewhere on the page)
--  * rules text: lines that only repeat what the page already shows with icons (arrival / departure,
--    minimum nights, pets, smoking, parties) are removed; lines with extra detail stay
-- Safe to run twice.

-- Removes every line equal to `l` (ignoring spaces), keeps the rest in order
create or replace function pg_temp.drop_line(t text, l text) returns text language sql immutable as $$
  select case when t is null then null else
    array_to_string(array(
      select x from unnest(string_to_array(t, E'\n')) with ordinality as u(x, n)
      where btrim(x, E' \r\t') <> l order by n
    ), E'\n')
  end
$$;

-- Tidies blank lines left behind (3+ line breaks → one empty line, none at the start or end)
create or replace function pg_temp.tidy(t text) returns text language sql immutable as $$
  select case when t is null then null else
    btrim(regexp_replace(replace(t, E'\r', ''), E'\n{3,}', E'\n\n', 'g'), E'\n ')
  end
$$;

-- Names ----------------------------------------------------------------------------------------
update public.houses set name = 'Naše Brdo Guča' where name = 'Nase Brdo Guča';
update public.houses set name = 'Marković – kuće za uživanje Valjevo'
  where id = 'cdb26e7b-be09-4512-a523-6df03716a3b3';
update public.house_units set name = 'Kuća za uživanje' where id = 'e74fb3e0-ff56-4697-933c-33ac952977d5';
update public.house_units set name = 'Burići' where id = '0ad07900-260c-44e5-89fe-da06c26ff93a';
update public.house_units set name = 'Dnevni najam (12–21 h)' where id = 'ee191063-3921-409f-b5da-e1e51b32660b';
update public.house_units set name = 'Najam sa noćenjem (12–9 h)' where id = 'e9e05958-f47c-4a20-9051-b05dfeaa52bb';

-- Vikendica Rankovići: times from its own rules -------------------------------------------------
update public.houses set check_in_time = '14:00', check_out_time = '10:00' where name = 'Vikendica Rankovići';

-- "U blizini" -----------------------------------------------------------------------------------
update public.houses set
  nearby_sr = E'Naselje Treska, u mirnom delu Kopaonika\nSkijalište i centar Kopaonika – oko 10 minuta vožnje\nKafići, restorani i prodavnice – u centru Kopaonika',
  nearby_en = E'Treska, a quiet part of Kopaonik\nKopaonik ski area and centre – about 10 minutes by car\nCafés, restaurants and shops – in the Kopaonik centre'
  where name = 'Floris';

update public.houses set
  nearby_sr = E'Park prirode Šargan – Mokra Gora – 3,6 km\nCrkva Vaznesenja Gospodnjeg – 3,9 km\nJatarice – 3,2 km\nŽeleznička stanica Jatare – 2,4 km\nSpomenik iz Prvog i Drugog svetskog rata – 400 m',
  nearby_en = E'Šargan – Mokra Gora Nature Park – 3.6 km\nChurch of the Ascension – 3.9 km\nJatarice – 3.2 km\nJatare railway station – 2.4 km\nFirst and Second World War memorial – 400 m'
  where name = 'Apartmani Ostojić';

update public.houses set
  nearby_sr = E'Kuća je blizu Dunava, na izlasku iz Grocke, u vikend naselju. Kroz šumu do reke stižete za nekoliko minuta hoda, a do uređenog šetališta u Grockoj ima oko 1,5 km.\n\nGrocka nudi širok izbor restorana sa domaćim i ribljim specijalitetima i bogatu ponudu tradicionalnih proizvoda.\n\nZa nekoliko minuta vožnje ste u Smederevu, staroj srpskoj prestonici, gde se može provesti ceo dan.\n\nNa par minuta vožnje prema Beogradu je edukativni centar i ogledno dobro „Mali Dunav”, gde se može provesti ceo dan – posebno zanimljivo za ljubitelje pecanja i decu.'
  where name = 'Naša kuća Grocka';

update public.houses set nearby_sr = 'Guča – 6 km', nearby_en = 'Guča – 6 km'
  where name in ('Naše Brdo Guča', 'Nase Brdo Guča') and nearby_sr = '6km od Guče';

-- Rules: drop lines that repeat the icon list ---------------------------------------------------
update public.houses set
  rules_sr = pg_temp.tidy(pg_temp.drop_line(rules_sr, 'Bez žurki.')),
  rules_en = pg_temp.tidy(pg_temp.drop_line(rules_en, 'No parties.'))
  where name in ('Blue River – sojenica na Dunavu', 'Vila Lučić');

update public.houses set
  rules_sr = pg_temp.tidy(pg_temp.drop_line(pg_temp.drop_line(rules_sr, 'Odlazak do 11 h.'), 'Pušenje u kući nije dozvoljeno.')),
  rules_en = pg_temp.tidy(pg_temp.drop_line(pg_temp.drop_line(rules_en, 'Departure by 11 am.'), 'No smoking in the house.'))
  where name = 'Premećki konak';

update public.houses set
  rules_sr = pg_temp.tidy(pg_temp.drop_line(pg_temp.drop_line(pg_temp.drop_line(rules_sr,
    'Dolazak (check-in): od 14:00 časova.'), 'Odlazak (check-out): do 11:00 časova.'), 'Pušenje u zatvorenom prostoru nije dozvoljeno.')),
  rules_en = pg_temp.tidy(pg_temp.drop_line(pg_temp.drop_line(pg_temp.drop_line(rules_en,
    '* Check-in: From 2:00 PM.'), '* Check-out: By 11:00 AM.'), '* Smoking is not permitted inside the property.'))
  where name in ('Naše Brdo Guča', 'Nase Brdo Guča');
update public.houses set
  rules_sr = pg_temp.tidy(pg_temp.drop_line(rules_sr, 'Zabranjeno pušenje, bez žurki.')),
  rules_en = pg_temp.tidy(pg_temp.drop_line(rules_en, 'No smoking, no parties.'))
  where name = 'Kod male kolibe';

update public.houses set
  rules_sr = pg_temp.tidy(pg_temp.drop_line(pg_temp.drop_line(pg_temp.drop_line(rules_sr,
    'Najmanje 2 noći.'), 'Dolazak od 14 h, odlazak do 11 h.'), 'Žurke nisu dozvoljene.')),
  rules_en = pg_temp.tidy(pg_temp.drop_line(pg_temp.drop_line(pg_temp.drop_line(rules_en,
    'Minimum stay 2 nights.'), 'Arrival from 2 pm, departure by 11 am.'), 'No parties.'))
  where name = 'Honey Spa House';

update public.houses set
  rules_sr = pg_temp.tidy(pg_temp.drop_line(rules_sr, 'Kućni ljubimci nisu dozvoljeni.')),
  rules_en = pg_temp.tidy(pg_temp.drop_line(rules_en, 'No pets.'))
  where name = 'Naše Brdo Ivanjica';

update public.houses set
  rules_sr = pg_temp.tidy(pg_temp.drop_line(rules_sr, 'Bez kućnih ljubimaca.')),
  rules_en = pg_temp.tidy(pg_temp.drop_line(rules_en, 'No pets.'))
  where name in ('Gorska Vila Kopaonik', 'Konak kod Munje');

update public.houses set
  rules_sr = pg_temp.tidy(pg_temp.drop_line(pg_temp.drop_line(pg_temp.drop_line(rules_sr,
    'Odlazak do 11 h.'), 'Bez žurki i proslava.'), 'Kućni ljubimci nisu dozvoljeni.')),
  rules_en = pg_temp.tidy(pg_temp.drop_line(pg_temp.drop_line(pg_temp.drop_line(rules_en,
    'Departure by 11 am.'), 'No parties or celebrations.'), 'No pets.'))
  where name = 'Vila Ami';

update public.houses set
  rules_sr = pg_temp.tidy(pg_temp.drop_line(pg_temp.drop_line(rules_sr,
    '* Vreme prijave (check-in) je od 14:00 h.'), '* Vreme odjave (check-out) je do 10:00 h.')),
  rules_en = pg_temp.tidy(pg_temp.drop_line(pg_temp.drop_line(rules_en,
    '* Check-in time is from 2:00 PM.'), '* Check-out time is until 10:00 AM.'))
  where name = 'Vikendica Rankovići';

update public.houses set
  rules_sr = pg_temp.tidy(pg_temp.drop_line(pg_temp.drop_line(rules_sr, 'Najmanje 2 noći.'), 'Pušenje u kući nije dozvoljeno.')),
  rules_en = pg_temp.tidy(pg_temp.drop_line(pg_temp.drop_line(rules_en, 'At least 2 nights.'), 'No smoking in the house.'))
  where name = 'Top Hill Vista';

update public.houses set
  rules_sr = pg_temp.tidy(pg_temp.drop_line(pg_temp.drop_line(rules_sr,
    'Prijava je od 14h, a odjava do 10h.'), 'Pušenje u zatvorenim prostorijama nije dozvoljeno.')),
  rules_en = pg_temp.tidy(pg_temp.drop_line(pg_temp.drop_line(rules_en,
    'Check in is from 2 PM and check out is by 10 AM.'), 'Smoking is not allowed indoors.'))
  where id = 'cdb26e7b-be09-4512-a523-6df03716a3b3';

update public.houses set
  rules_sr = pg_temp.tidy(pg_temp.drop_line(rules_sr, 'Zabranjeno pušenje.')),
  rules_en = pg_temp.tidy(pg_temp.drop_line(rules_en, 'No smoking.'))
  where name = 'Vila Lučić';

update public.houses set
  rules_sr = pg_temp.tidy(pg_temp.drop_line(rules_sr, 'Pušenje u zatvorenim prostorijama nije dozvoljeno.')),
  rules_en = pg_temp.tidy(pg_temp.drop_line(rules_en, 'Smoking is not allowed indoors.'))
  where name = 'Perfetto Casa';
