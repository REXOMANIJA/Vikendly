-- Vikendly 0059: changes to "Planinska rezidencija Trest" (Vitovnica, Homolje) from the owner, WhatsApp 12–13 Dec 2026,
-- after he saw the preview link. Needs 0052 first. Still NOT published.
--   * Owner prices: each apartment €60 a night, the whole residence €150. Vikendly prices (our share on top):
--     each apartment €70, the whole residence €175 – a new unit "Cela rezidencija (sva 3 apartmana)", so a big group
--     pays the whole-house price instead of three apartments (€210).
--   * Distances in kilometres, as the owner gave them (from the tourist board near Trest); Gornjak taken out
--     ("it is far"). New list of hiking trails and sights for the description and "U blizini".
--   * Map pin moved from the centre of Vitovnica to the Trest hamlet road (the owner says the monastery is about
--     7 km away and Hajdučka pećina about 4 km). Still approximate: ask the owner for the exact location.
-- Run once in Supabase → SQL Editor. Safe to run twice.

do $$
declare
  v_id uuid;
begin
  select id into v_id from public.houses where slug = 'planinska-rezidencija-trest';
  if v_id is null then
    raise notice 'Planinska rezidencija Trest not found: run 0052 first';
    return;
  end if;

  update public.houses set
    weekday_price = 70,
    weekend_price = 70,
    lat = 44.3703,
    lng = 21.5828,
    description_sr = replace(replace(description_sr,
      'nadomak manastira Vitovnica.',
      'sedam kilometara od manastira Vitovnica.'),
      'Iz rezidencije se pešači šumskim i planinskim stazama, do izvora i vidikovaca, a u blizini su Hajdučka pećina i Gornjačka klisura.',
      'Odavde kreću markirane planinarske staze: do vrha Strnjak (613 m) vodi 3,2 km duga staza kroz šumu, sa tri vidikovca, a dalje se ide ka Štubeju (940 m), najvišem vrhu Homoljskih planina, Velikom Vranju, Vratima i Kobiljoj glavi. Hajdučka pećina je na oko 4 km, a izvor Komnenske reke i Mijučića pećina na oko 6 km. Celu rezidenciju možete uzeti po povoljnijoj ceni nego tri apartmana posebno.'),
    description_en = replace(replace(description_en,
      'close to Vitovnica monastery.',
      'seven kilometres from Vitovnica monastery.'),
      'From the residence you can walk forest and mountain trails to springs and viewpoints, and the Hajdučka cave and the Gornjak gorge are nearby.',
      'Marked hiking trails start here: a 3.2 km path through the forest, with three viewpoints, leads to Strnjak peak (613 m), and further routes go to Štubej (940 m), the highest peak of the Homolje mountains, Veliki Vranj, Vrata and Kobilja glava. The Hajdučka cave is about 4 km away, and the source of the Komnenska river and the Mijučić cave about 6 km. The whole residence costs less than the three apartments booked separately.'),
    rules_sr = E'Cena je po apartmanu za noćenje (€70); cela rezidencija, sva tri apartmana do 12 osoba, je €175 za noć.\nDolazak od 15 h, odlazak do 11 h.\nUz pomoćne ležajeve rezidencija prima do 6 osoba više – doplatu i raspored javljamo uz potvrdu termina.\nGrejanje na drva, uz kamine.',
    rules_en = E'The price is per apartment per night (€70); the whole residence, all three apartments for up to 12 people, is €175 a night.\nArrival from 3 pm, departure by 11 am.\nWith extra beds the residence takes up to 6 more people – we tell you the extra cost and the layout when we confirm the dates.\nWood heating, with fireplaces.',
    nearby_sr = E'Strnjak (613 m) – markirana staza 3,2 km u jednom pravcu (6,5 km sa povratkom), tri vidikovca\nŠtubej (940 m) – najviši vrh Homoljskih planina\nVeliki Vranj (884 m), Vrata (815 m) i Kobilja glava (778 m)\nHajdučka pećina – oko 4 km\nIzvor Komnenske reke i Mijučića pećina – oko 6 km\nManastir Vitovnica – oko 7 km\nBanja Ždrelo – oko 23 km\nEtno selo Bistrica – oko 27 km\nKrupajsko vrelo – oko 51 km',
    nearby_en = E'Strnjak (613 m) – marked trail, 3.2 km one way (6.5 km there and back), three viewpoints\nŠtubej (940 m) – the highest peak of the Homolje mountains\nVeliki Vranj (884 m), Vrata (815 m) and Kobilja glava (778 m)\nHajdučka cave – about 4 km\nSource of the Komnenska river and the Mijučić cave – about 6 km\nVitovnica monastery – about 7 km\nŽdrelo spa – about 23 km\nBistrica ethno village – about 27 km\nKrupaj spring – about 51 km'
  where id = v_id;

  update public.house_units set weekday_price = 70, weekend_price = 70
  where house_id = v_id and name in ('Apartman 1', 'Apartman 2', 'Apartman 3');

  if not exists (select 1 from public.house_units where house_id = v_id and name = 'Cela rezidencija (sva 3 apartmana)') then
    insert into public.house_units (
      house_id, sort_order, name, capacity, weekday_price, weekend_price,
      parties_allowed, pets_allowed, smoking_allowed, check_in_time, check_out_time
    ) values (
      v_id, 3, 'Cela rezidencija (sva 3 apartmana)', 12, 175, 175,
      false, false, false, '15:00', '11:00'
    );
  end if;
end
$$;
