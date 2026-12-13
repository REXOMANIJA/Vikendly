-- Vikendly 0060: owners' prices for Vila Valjevska Oaza and Planinska rezidencija Trest – 14 Dec 2026.
-- Rule from our owner: the site shows the owner's price (our 15% comes out of it); our share goes on top only when
-- the owner says their price is net. 0058 and 0059 had our share added; this puts the owners' prices back.
-- Also adds a note to the Oaza description that prices vary, and sets the exact map pin for Trest.
-- Needs 0058 and 0059 first. Run once in Supabase → SQL Editor. Safe to run twice.

-- Vila Valjevska Oaza (0058): villa €600, café up to 40 €400, garden up to 50 €600 / up to 80 €1,000,
-- team building €1,000 a day (from €800 for more than three days)
update public.houses set
  weekday_price = 600,
  weekend_price = 600,
  rules_sr = replace(rules_sr, 'od €1.150 po danu, za više od tri dana povoljnije.', '€1.000 po danu, za više od tri dana od €800 po danu.'),
  rules_en = replace(rules_en, 'from €1,150 a day, less for more than three days.', '€1,000 a day, from €800 a day for more than three days.')
where slug = 'vila-valjevska-oaza';

update public.houses set
  description_sr = description_sr || ' Cene su okvirne i određuju se pojedinačno: zavise od broja gostiju, termina, dužine boravka i vrste zakupa (cela vila, kafić ili dvorište). Za manje grupe, veće događaje, višednevne boravke, praznike i posebne termine moguće su posebne ponude i popusti, a konačnu cenu potvrđujemo posle razgovora sa vlasnikom.',
  description_en = description_en || ' Prices are a guide and are set case by case: they depend on the number of guests, the dates, the length of stay and what you rent (the whole villa, the café or the garden). Smaller groups, bigger events, stays of several days, holidays and special dates can get special offers and discounts, and we confirm the final price after talking to the owner.'
where slug = 'vila-valjevska-oaza' and position('Cene su okvirne' in description_sr) = 0;

update public.house_units u set weekday_price = 600, weekend_price = 600
from public.houses h
where h.id = u.house_id and h.slug = 'vila-valjevska-oaza' and u.name = 'Cela vila sa noćenjem';

update public.house_units u set party_prices = '[{"max_guests": 40, "weekday_price": 400, "weekend_price": 400}]'::jsonb
from public.houses h
where h.id = u.house_id and h.slug = 'vila-valjevska-oaza' and u.name = 'Zastakljeni kafić';

update public.house_units u set party_prices =
  '[{"max_guests": 50, "weekday_price": 600, "weekend_price": 600}, {"max_guests": 80, "weekday_price": 1000, "weekend_price": 1000}]'::jsonb
from public.houses h
where h.id = u.house_id and h.slug = 'vila-valjevska-oaza' and u.name = 'Dvorište sa bazenom za proslave';

-- Planinska rezidencija Trest (0059): each apartment €60, the whole residence €150; exact map pin from its
-- Google Maps listing "Planinska Rezidencija Trest" (Trest bb, Vitovnica)
update public.houses set
  weekday_price = 60,
  weekend_price = 60,
  lat = 44.3583323,
  lng = 21.5930633,
  rules_sr = replace(rules_sr, '(€70); cela rezidencija, sva tri apartmana do 12 osoba, je €175 za noć.', '(€60); cela rezidencija, sva tri apartmana do 12 osoba, je €150 za noć.'),
  rules_en = replace(rules_en, '(€70); the whole residence, all three apartments for up to 12 people, is €175 a night.', '(€60); the whole residence, all three apartments for up to 12 people, is €150 a night.')
where slug = 'planinska-rezidencija-trest';

update public.house_units u set weekday_price = 60, weekend_price = 60
from public.houses h
where h.id = u.house_id and h.slug = 'planinska-rezidencija-trest' and u.name in ('Apartman 1', 'Apartman 2', 'Apartman 3');

update public.house_units u set weekday_price = 150, weekend_price = 150
from public.houses h
where h.id = u.house_id and h.slug = 'planinska-rezidencija-trest' and u.name = 'Cela rezidencija (sva 3 apartmana)';
