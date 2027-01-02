# Photo credits

All photos below are from [Unsplash](https://unsplash.com) and used under the
[Unsplash License](https://unsplash.com/license) (free for commercial use, no attribution required).
The license was checked on each photo's Unsplash page before use.

## Homepage and categories (files in `public/images/`)

These show a *type* of house, not a listed house or a specific place.

| Where on the site | File | Unsplash page |
|---|---|---|
| Homepage hero: A-frame weekend house with a fire pit | `hero-weekend-house.jpg` | https://unsplash.com/photos/AZDyU1hXtCE |
| Category: Planinska kuća | `categories/mountain.jpg` | https://unsplash.com/photos/sxbm8vYTKHA |
| Category: Kuća za žurke | `categories/party.jpg` | https://unsplash.com/photos/ZxDX8D9HHNM |
| Category: Kuća na vodi | `categories/lake.jpg` | https://unsplash.com/photos/zAjdgNXsMeg |
| Category: Kuća sa bazenom | `categories/pool.jpg` | https://unsplash.com/photos/mR1CIDduGLc |
| Category: Porodična kuća | `categories/family.jpg` | https://unsplash.com/photos/178j8tJrNlc |
| Category: Apartman | `categories/apartment.jpg` | https://unsplash.com/photos/iYQT6PNToYo |

## Destinations (stored in Supabase Storage, bucket `house-photos`, folder `destinacije/`)

Each location was checked on the photo's Unsplash page. Replace any of them in the admin under **Destinacije**.

| Destination | Location (as listed on Unsplash) | Unsplash page |
|---|---|---|
| Zlatibor | Zlatibor, Serbia | https://unsplash.com/photos/ZkQpudKd7lo |
| Kopaonik | Kopaonik, Serbia | https://unsplash.com/photos/BqrZVCRTyJM |
| Tara | Tara, Mokra Gora, Serbia | https://unsplash.com/photos/qt5_EpbCzWo |
| Divčibare | Divčibare, Serbia | https://unsplash.com/photos/lZ7oQs561Ls |
| Fruška Gora | Sremski Karlovci, Serbia | https://unsplash.com/photos/FdSyNKGkV70 |
| Drina | Kućica na Drini, Višesava, Serbia | https://unsplash.com/photos/Bogi1deEzec |
| Durmitor | Durmitor National Park, Žabljak, Montenegro | https://unsplash.com/photos/24gpYnCoUpk |
| Jahorina | Jahorina, Bosnia and Herzegovina | https://unsplash.com/photos/LGMkiyzJon0 |

## Destinations, Wikimedia Commons (migration 0048, 11 Dec 2026)

Files in `public/images/destinations/`, resized to 1600 px. Attribution is shown under the photo on the guide page
(`lib/photo-credits.ts`). These replaced photos uploaded in the admin on 11 Dec that were paid stock photos
(Valjevo: Alamy/Adobe Stock; Vrnjačka Banja: Shutterstock/Adobe Stock) or of unknown origin (Novi Sad), and a house
photo used for Golija. Fruška Gora (lavender, Unsplash) was checked again with TinEye: only Unsplash, free licence.

| File | Author | Licence | Source |
|---|---|---|---|
| vrnjacka-banja.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wiki_%C5%A0umadija_I_Park_in_Vrnja%C4%8Dka_Banja_208.jpg |
| golija.jpg | Marko Randjic | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Golija_-_Medovine_-_Vuki%C4%87evi%C4%87i.jpg |
| cacak.jpg (Čačak i Guča, 0050) | Svjetlopis | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%9C%D0%B5%D0%B0%D0%BD%D0%B4%D0%B0%D1%80_%D0%97%D0%B0%D0%BF%D0%B0%D0%B4%D0%BD%D0%B5_%D0%9C%D0%BE%D1%80%D0%B0%D0%B2%D0%B5.jpg |
| vlasina.jpg (0050) | Jenny Poole | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Lake_Vlasina,_Serbia,.jpg |
| deliblatska-pescara.jpg (Deliblatska peščara, 0054) | Milena Arsenic | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Deliblatska_pe%C5%A1%C4%8Dara_u_zoru.jpg |
| pirot.jpg (Pirot i Stara planina, 0070) – Jerma gorge | Marko.vl | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Kanjon_Jerme_04.jpg |
| loznica.jpg (Loznica i Banja Koviljača, 0080) – Tršić | Rasevic | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Sabor_u_Tr%C5%A1i%C4%87u.JPG |
| homolje.jpg (Homolje, 0052) | Тајга | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:%D0%A5%D0%BE%D0%BC%D0%BE%D1%99%D1%81%D0%BA%D0%B5%D0%9F%D0%BB%D0%B0%D0%BD%D0%B8%D0%BD%D0%B5%D0%92%D0%B5%D0%BB%D0%B8%D0%BA%D0%B8%D0%92%D1%83%D0%BA%D0%B0%D0%BD.jpg |

Okolina Beograda (id `beograd`) keeps its photo of the Church of Saint Sava: Unsplash https://unsplash.com/photos/X4ld3qM0PcM (checked with TinEye, 11 Dec).
The old Čačak photo (aerial view of the town, unknown source) was replaced by cacak.jpg above.

Until 0050: the Vlasina destination was an illustration (`public/images/destination-vlasina.svg`),
because no free photo of Vlasina was available.

House photos must always be real photos of the house, supplied by the owner.

## Partner houses (files in `public/images/houses/<house>/`, migration `0020_partner_houses.sql`)

Real houses listed with their owners' permission (16 Nov 2026). Photos are the owners' own,
taken from each property's Booking.com page (15 per house, 01 = cover): Brvnara Miris Bora,
Brvnara Tarski proplanak, Konak kod Munje, Dobrila apartmani, Zlatiborski katuni.
More partner houses (migration `0021_more_partner_houses.sql`, same source and permission):
Vila Lučić, Blue River – sojenica na Dunavu, Etno selo Komarnica.
Airbnb partner houses (migration `0024_airbnb_partner_houses.sql`, owners agreed 18 Nov 2026; photos
are the owners' own from each Airbnb listing): Kod male kolibe, Gorska Vila Kopaonik, Apartman Meri.
Vila Ami, Kremna (migration `0028_vila_ami_kremna.sql`, owner agreed 30 Nov 2026; 15 photos are the
owner's own from the Booking.com page "kremanska-oaza").
Premećki konak, Premeća near Čačak (migration `0029_premecki_konak.sql`, owner agreed 3 Dec 2026; 18
photos are the owner's own from the Booking.com page "premecki-konak").

Top Hill Vista, Tara (migration `0031_top_hill_vista_tara.sql`, added 3 Dec 2026; 30 photos are the
owner's own from the house's website tophillvista.rs – confirm the owner agrees before publishing).

Vila Ruža vetrova, Berkasovo (migration `0051_ruza_vetrova.sql`, party venue, owner contacted us 10 Dec 2026;
11 photos are the owner's own from Instagram @vilaruzavetrova, no guests in them – the owner sees the listing
before it is published).

Planinska rezidencija Trest, Vitovnica (migration `0052_planinska_rezidencija_trest.sql`, owner sent them to
us on WhatsApp on 10 Dec 2026 for the listing): 25 photos, the owner's own, in
`public/images/houses/planinska-rezidencija-trest/`.

Apartmani Spa Maca, Petrovaradin (migration `0053_apartmani_spa_maca.sql`, owner contacted us on WhatsApp on
11 Dec 2026): 20 photos, the owner's own – 7 sent on WhatsApp, 13 from the owner's gallery on ludikamen.rs –
in `public/images/houses/apartmani-spa-maca/`, none with guests. Confirm the owner agrees before publishing.
21.jpg (party table by the pool): sent by the owner on WhatsApp on 14 Dec 2026 for the listing (migration 0067).

Seoski turizam Tošanić, Tripkova (migration `0071_seoski_turizam_tosanic.sql`): 20 photos, the owner's own, sent to us
on WhatsApp on 14 Dec 2026 for the listing, in `public/images/houses/tosanic-tripkova/`, none with guests.

Kuća za odmor Lipa, Lipovica (migration `0075_kuca_za_odmor_lipa.sql`): 14 photos, the owner's own, from their
website kucalipa.rs, which the owner sent us on WhatsApp on 20 Dec 2026 for the listing, in
`public/images/houses/kuca-za-odmor-lipa/`, no guests.

Apartman Horizont, Divčibare, and Naša kuća Grocka (migration `0084_apartman_horizont_i_slike_grocka.sql`): 15 and 11 photos,
the owners' own, sent to us on WhatsApp on 23 Dec 2026 and 1 Jan 2027, in `public/images/houses/apartman-horizont-divcibare/` and
`public/images/houses/nasa-kuca-grocka/`, no guests; car plates blurred.

Villa Bella Kosmaj, Rogača (migration `0081_villa_bella_i_avramovic.sql`): 19 photos, the owner's own, sent to us on WhatsApp
on 22 Dec 2026 or from the Booking.com listing the owner sent us, in `public/images/houses/villa-bella-kosmaj/`, no guests.

Divčibarski kutak, Divčibare (migration `0080_beserovac_i_divcibarski_kutak.sql`): 17 photos from the owner's Booking.com listing, in
`public/images/houses/divcibarski-kutak/`, no guests – ask the owner to confirm we may use them, or for their own originals.

Harizma Lux, Banja Vrujci (migration `0077_harizma_lux.sql`): 20 photos, the owner's own, sent to us on WhatsApp on
21 Dec 2026 for the listing, in `public/images/houses/harizma-lux/`, no guests.

Apartman kod gondole, Zlatibor (migration `0076_apartman_kod_gondole.sql`): 4 photos, the owner's own, sent to us on
WhatsApp on 20 Dec 2026 for the listing, in `public/images/houses/apartman-kod-gondole/`, no guests. Their two ad posters
are not used.

Vila TiM u Dolini Mira, Sukovo near Pirot (migration `0070_vila_tim_dolina_mira.sql`): 28 photos, the owner's own,
sent to us by e-mail on 17 Dec 2026 for the listing, in `public/images/houses/vila-tim-dolina-mira/`, no guests' faces.

Vinska soba, near Sremski Karlovci (migration `0062_vinska_soba.sql`): 11 photos, the owner's own, sent to us on
WhatsApp on 12 Dec 2026 for the listing, in `public/images/houses/vinska-soba/`, none with guests.

Vila Valjevska Oaza, Degurić (migration `0058_vila_valjevska_oaza.sql`): 36 photos, the owner's own, sent to us on
WhatsApp on 12 Dec 2026 for the listing, in `public/images/houses/vila-valjevska-oaza/`, none with guests.

Luna kuća, Devojački Bunar (migration `0054_luna_kuca.sql`, owner contacted us on WhatsApp on 11 Dec 2026 and
pointed us to her Instagram): 22 photos, the owner's own, from her Booking.com page "luna-kuca-devojacki-bunar",
in `public/images/houses/luna-kuca/`. Confirm the owner agrees before publishing.

## Guide places ("Mesta", files in `public/images/places/<slug>.jpg`, migration `0033_guide_content.sql`)

All from Wikimedia Commons under free licences (CC0, public domain, CC BY, CC BY-SA); resized to at most
1600 px. The credit is saved with each place (`image_credit`) and shown on the photo on the site. Added 5 Dec 2026.

| Place | Author | Licence | Source |
|---|---|---|---|
| ada-ciganlija | Magyshadow | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Ada_Ciganlija_panorama.jpg |
| andricgrad | UkiUros | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Andricgrad_main_square.jpg |
| banjska-stena | Rile968 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:NP04_-_Nacionalni_park_Tara,_Banjska_stena.jpg |
| bascarsija | Smooth_O | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Sebilj_2016.jpg |
| biljeska-stena | Gzanag | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Vidikovac_Bilje%C5%A1ka_stena_na_Tari_01.jpg |
| crni-vrh-divcibare | Boksi | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:View_from_the_Crni_Vrh.jpg |
| drvengrad | Aktron | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Mokra_Gora,_Drvengrad.JPG |
| gold-gondola | Lemi | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Cable_Car_(96632355).jpeg |
| gradina-jelica | CrniBombarder!!! | Public domain | https://commons.wikimedia.org/wiki/File:Gradina_na_Jelici1.jpg |
| hram-svetog-save | George M. Groutas | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Church_of_Saint_Sava,_Belgrade_(51397050523).jpg |
| jezero-meduvrsje | BrankaVV | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Jezero_Me%C4%91uvr%C5%A1je_(5).jpg |
| josanicka-banja | Olja Simović | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Staro_kupatilo_0156.jpg |
| kablar | BrankaVV | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Pogled_sa_vrha_Kablara_01.jpg |
| kadinjaca | MarkoDekic | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%A0%D0%B0%D0%B7%D0%B3%D0%BB%D0%B5%D0%B4%D0%BD%D0%B8%D1%86%D0%B0_%D1%81%D0%B0_%D0%9A%D0%B0%D0%B4%D0%B8%D1%9A%D0%B0%D1%87%D0%B5.jpg |
| kalemegdan | CrniBombarder!!! | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Despotova_kula6.jpg |
| kosmaj-vrh | Boleynn | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:Pogled_na_izlazak_sunca_iza_Kosmaja.jpeg |
| krst-osmice | Ana Starčević | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%C5%A0arganska_osmica,_Mokra_Gora.jpg |
| kuca-vojvode-misica | Zblagojevic | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Spomenik-kulture-SK253-Rodna-kuca-vojvode-Zivojina-Misica-Struganik_20160410_3155.jpg |
| kucica-na-drini | Marijana195 | CC0 | https://commons.wikimedia.org/wiki/File:Ku%C4%87ica_na_Drini.jpg |
| kula-gardos | Petar Milošević | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%9A%D1%83%D0%BB%D0%B0_%D0%A1%D0%B8%D0%B1%D0%B8%D1%9A%D0%B0%D0%BD%D0%B8%D0%BD_%D0%88%D0%B0%D0%BD%D0%BA%D0%B0_(%D0%93%D0%B0%D1%80%D0%B4%D0%BE%D1%88_%D0%9A%D1%83%D0%BB%D0%B0,_%D0%91%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D0%B4;_Gardo%C5%A1_Tower_in_Belgrade).jpg |
| ljuti-krs | Vladimir Pecikoza | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Maljen_-_zapadna_Srbija_-_Div%C4%8Dibare_-_mesto_Ljuti_kr%C5%A1_-_Crna_reka_4.jpg |
| manastir-blagovestenje | Manedj | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Manastir_Blagove%C5%A1tenje_1.jpg |
| manastir-dobrun | Mazbln | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Dobrun_Monastery_1.JPG |
| manastir-nikolje | Vladimir Mijailović | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Manastir_Nikolje,_prole%C4%87e_11.jpg |
| manastir-pavlovac | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wiki_%C5%A0umadija_IX_Pavlovac_Monastery_294.jpg |
| manastir-raca | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Manastir_Ra%C4%8Da_08.jpg |
| most-visegrad | GordanaVG | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Most_Mehmed-pa%C5%A1e_Sokolovi%C4%87a_2015.JPG |
| nebeske-stolice | CrniBombarder!!! | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Nebeske_Stolice_lokalitet_izgled2.jpg |
| ogorjelica | nikola_pu | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Jahorina_-_ogorjelica_-_2011_-_panoramio_-_nikola_pu_(4).jpg |
| oplenac | Manedj | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Crkva-mauzolej_u_Oplencu_1.jpg |
| orlove-stene | Stanislav Žolnaj | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Orlove_stene1.jpg |
| ovcar | BrankaVV | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Pogled_sa_vrha_Ov%C4%8Dara_01.jpg |
| ovcar-banja | BrankaVV | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Ov%C4%8Dar_Banja_13.jpg |
| ovcarsko-kablarska-klisura | Vladimir Mijailović | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Ov%C4%8Darsko-kablarska_klisura,_meandri_Zapadne_Morave.jpg |
| pancicev-vrh | rdinic | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Kopaonik_-_vrh_-_radar_-_panoramio.jpg |
| perucacko-jezero | Smooth_O | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Peru%C4%87ac_lake.JPG |
| potpecka-pecina | Михаило Јовановић | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Potpe%C4%87e_cave,_Serbia_01.jpg |
| ribnicko-jezero | Kostas85 | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Ribnicko_jezero.jpg |
| sarganska-osmica | Darren Foreman | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:GCERC_-_Sargan_Eight_(9361381778).jpg |
| sirogojno | Bukephalos | Public domain | https://commons.wikimedia.org/wiki/File:Staro_Selo_-_Sirogojno5.JPG |
| ski-centar-jahorina | Vt211 at English Wikipedia | Public domain | https://commons.wikimedia.org/wiki/File:Jahorina_ski-lifts.jpg |
| ski-centar-kopaonik | Bocksrb | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%9A%D0%BE%D0%BF%D0%B0%D0%BE%D0%BD%D0%B8%D0%BA_%D0%B2%D1%80%D1%85_%D1%81%D0%BA%D0%B8_%D1%81%D1%82%D0%B0%D0%B7%D0%B5.jpg |
| smederevska-tvrdjava | Stanisław Ludwiński | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Smederevo_Fortress_-_panoramio.jpg |
| spomen-kosturnica-beli-kamen | WEBDuB | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Spomen_kosturnica_na_Belom_Kamenu,_Kosmaj.jpg |
| staza-mitrovac-banjska-stena | Gzanag | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Banjska_stena,_vidikovac_na_Tari_03.jpg |
| staza-sedaljka-banjska-stena | Gzanag | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Banjska_stena,_vidikovac_na_Tari_10.jpg |
| stecci-mramorje | Goldfinger | CC BY-SA 3.0 rs | https://commons.wikimedia.org/wiki/File:Mramorje_2012_6.JPG |
| stopica-pecina | Gzanag | CC0 | https://commons.wikimedia.org/wiki/File:Stopi%C4%87a_pe%C4%87ina,_Srbija_01.jpg |
| studenica | Pudelek (Marcin Szala) | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Studenica_monastery_(Manastir_Studenica)_-_by_Pudelek.jpg |
| suvo-rudiste | Rile968 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:NP05_-_Naconalni_park_Kopaonik,_Suvo_rudi%C5%A1te.jpg |
| tornik | Lukder | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%97%D0%BB%D0%B0%D1%82%D0%B8%D0%B1%D0%BE%D1%80,_%D0%9F%D0%BE%D0%B3%D0%BB%D0%B5%D0%B4_%D1%81%D0%B0_%D0%A2%D0%BE%D1%80%D0%BD%D0%B8%D0%BA%D0%B0.jpg |
| trebevic-bob-staza | Julian Nyča | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Sarajevo_%E2%80%93_Bob_staza_(2017)_4.jpg |
| uvac-molitva | DL3222 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Uvac_Canyon.jpg |
| uzicki-grad | Andrija12345678 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%A1%D0%B2%D1%98%D0%B5%D1%82%D0%BB%D0%BE%D0%BF%D0%B8%D1%81_%D1%82%D0%B2%D1%80%D1%92%D0%B0%D0%B2%D0%B5_%D0%A3%D0%B6%D0%B8%D1%87%D0%BA%D0%B8_%D0%B3%D1%80%D0%B0%D0%B4.jpg |
| vidikovac-crnjeskovo | eypeka | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Pogled_sa_vidikovca_Crnjesko_na_%C5%A1umu_u_jesen.jpg |
| vidikovac-oslusa | Gzanag | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Vidikovac_Oslu%C5%A1a_na_Tari_01.jpg |
| vidikovac-sokolarica | Gzanag | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Vidikovac_Sokolarica_na_Tari_01.jpg |
| vodopad-gostilje | Cedomir Zarkovic | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Vodopad_Gostilje_Zlatibor1.jpg |
| vrelo-bosne | Mister No | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Vrelo_Bosne_-_panoramio.jpg |
| vrelo-perucac | Danuberiverchild | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%A0%D0%B5%D0%BA%D0%B0_%D0%92%D1%80%D0%B5%D0%BB%D0%BE,_%D0%9F%D0%B5%D1%80%D1%83%D1%9B%D0%B0%D1%86.JPG |
| zaovinsko-jezero | Goldfinger | CC BY 2.5 | https://commons.wikimedia.org/wiki/File:Jezero_Zaovine1.jpg |
| zlatiborsko-jezero | Fortunato32 | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Zlatiborsko_jezero_-_panoramio.jpg |

## Guide places, second choice (files `public/images/places/<slug>-2.jpg`, migration `0034_guide_texts_photos.sql`)

Chosen by the owner on 7 Dec 2026 from Wikimedia Commons and Flickr (only CC0, public domain, CC BY and CC BY-SA;
Flickr licences checked on each photo page). Resized to at most 1600 px. They replace the 0033 photos of these places;
the credit is saved with each place (`image_credit`) and shown on the photo on the site.

| File | Author | Licence | Source |
|---|---|---|---|
| andricgrad-2.jpg | Branevgd | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Andri%C4%87grad_ulica_Mlade_Bosne.JPG |
| avalski-toranj-2.jpg | Ivan Radic | CC BY 2.0 | Flickr https://www.flickr.com/photos/26344495@N05/8922767950/ |
| banjska-stena-2.jpg | Gorana Gomirac (VMRS) | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Banjska_stena_-_Tara_01.jpg |
| bascarsija-2.jpg | Inkey | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Quartier_ottoman_sarajevo.jpg |
| biljeska-stena-2.jpg | Bojana Stulic | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Nacionalni_park_Tara;_Pogled_na_Drinu_sa_vidikovca_Bilje%C5%A1ka_stena_01.JPG |
| cigota-2.jpg | Svjetlopis | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%A7%D0%B8%D0%B3%D0%BE%D1%82%D0%B0%2C_%D1%83%D1%81%D0%B0%D0%BC%D1%99%D0%B5%D0%BD%D0%B0_%D0%BA%D1%83%D1%9B%D0%B8%D1%86%D0%B0.jpg |
| drvengrad-2.jpg | young shanahan | CC BY 2.0 | Flickr https://www.flickr.com/photos/youngshanahan/49281849627/ |
| gold-gondola-2.jpg | Shixart1985 | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Scenic_view_from_a_cable_car_crossing_a_lake_and_hills_in_a_Zlatibor_forested_area.jpg |
| hram-svetog-save-2.jpg | Mario T. | CC BY-SA 2.0 | Flickr https://www.flickr.com/photos/vygr/6845392118/ |
| jezero-meduvrsje-2.jpg | BrankaVV | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Jezero_Me%C4%91uvr%C5%A1je%2C_2024_02.jpg |
| kablar-2.jpg | Vladimir Mijailović | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Pogled_sa_planine_Kablar%2C_jesenje_jutro.jpg |
| krst-osmice-2.jpg | Гојко031 | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Kamen_mudrosti_-_panoramio.jpg |
| kucica-na-drini-2.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Ku%C4%87ica_na_Drini_2022_058.jpg |
| manastir-blagovestenje-2.jpg | BrankaVV | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Manastir_Blagovestenje_u_Ovcar_Banji_02.jpg |
| manastir-pavlovac-2.jpg | Dragica Žolnaj | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Manastir_pavlovac1.jpg |
| manastir-raca-2.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Manastir_Ra%C4%8Da_042.jpg |
| manastir-stjenik-2.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wiki_%C5%A0umadija_VII_Stjenik_Monastery_368.jpg |
| most-visegrad-2.jpg | Jocelyn Erskine-Kellie | CC BY-SA 2.0 | Flickr https://www.flickr.com/photos/jocelyn777/54546100893/ |
| nebeske-stolice-2.jpg | Misa.stefanovic.07 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:NP_Kopaonik_(NP02)_-_Nebeske_Stolice_02.jpg |
| ovcar-banja-2.jpg | AirWolf | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Ov%C4%8Dar_Banja_landscape.jpg |
| pancicev-vrh-2.jpg | Ratko Bozovic | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Pan%C4%8Di%C4%87ev_vrh_during_winter.jpg |
| perucacko-jezero-2.jpg | Aleksandar Cocek | CC BY-SA 2.0 | Flickr https://www.flickr.com/photos/tamburix/3871038525/ |
| potpecka-pecina-2.jpg | Михаило Јовановић | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Potpe%C4%87e_cave%2C_Serbia_15.jpg |
| sarganska-osmica-2.jpg | Fortunato32 | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:%C5%A0argan_-_panoramio_(2).jpg |
| sirogojno-2.jpg | WhiteWriter | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Sirogojno.jpg |
| ski-centar-jahorina-2.jpg | vladotesanovic | CC BY 2.0 | Flickr https://www.flickr.com/photos/30412439@N05/3370756949/ |
| ski-centar-kopaonik-2.jpg | Mister No | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Ski_centar_Kopaonik_-_panoramio.jpg |
| smederevska-tvrdjava-2.jpg | Mihailo Fostikov | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Smederevska_tvr%C4%91ava_danas%3B_Smederevo_fortress_today_02.jpg |
| staza-kaludjerske-bare-jarevac-2.jpg | Bnikolic.092 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Tara-2.jpg |
| staza-kaludjerske-bare-raca-2.jpg | Vesna Mijailović | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Nacionalni_park_Tara,Vidikovac_Sokolarica,kanjon_Ra%C4%8De.jpg |
| staza-kaludjerske-bare-zboriste-2.jpg | Гојко031 | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Piramida_je_Zbori%C5%A1te_1544_m._-_panoramio.jpg |
| staza-mitrovac-banjska-stena-2.jpg | Vladimir Mijailović | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Nacionalni_park_Tara%2C_zima_na_Banjskoj_steni.jpg |
| staza-sedaljka-banjska-stena-2.jpg | Gzanag | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Banjska_stena,_vidikovac_na_Tari_08.jpg |
| stecci-mramorje-2.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Mramorje,_Peru%C4%87ac_005.jpg |
| stopica-pecina-2.jpg | Lukder | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%97%D0%BB%D0%B0%D1%82%D0%B8%D0%B1%D0%BE%D1%80%2C_%D0%A1%D1%82%D0%BE%D0%BF%D0%B8%D1%9B%D0%B0_%D0%BF%D0%B5%D1%9B%D0%B8%D0%BD%D0%B0_1.jpg |
| studenica-2.jpg | BrankaVV | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Manastir_Studenica%2C_Bogorodi%C4%8Dina_crkva.jpg |
| tornik-2.jpg | Pears34love | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Zlatibor_gondola_tornik.jpg |
| uzicki-grad-2.jpg | BrankaVV | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:U%C5%BEi%C4%8Dki_grad_02.jpg |
| vidikovac-crnjeskovo-2.jpg | Vladimir Mijailović | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Kanjon_Ra%C4%8De_sa_vidikovca_Crnjeskovo,_Nacionalni_park_Tara.jpg |
| vidikovac-oslusa-2.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Vidikovac_Oslu%C5%A1a_012.jpg |
| vidikovac-sokolarica-2.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Vidikovac_Sokolarica_016.jpg |
| vinca-belo-brdo-2.jpg | Sanja2509 | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:%D0%92%D0%B8%D0%BD%D1%87%D0%B0_%E2%80%94_%D0%91%D0%B5%D0%BB%D0%BE_%D0%B1%D1%80%D0%B4%D0%BE.jpg |
| vrelo-bosne-2.jpg | Goran Has | CC BY 2.0 | Flickr https://www.flickr.com/photos/goranhas/43352837725/ |
| vrelo-perucac-2.jpg | TarjaMitrovic | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Reka_Vrelo_(_Reka_Godina),_Peru%C4%87ac.jpg |
| zaovinsko-jezero-2.jpg | Earlywho | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Gavran_pogled_na_Zaovinsko_jezero.jpg |
| zboriste-2.jpg | Гојко031 | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Pogled_na_Zbori%C5%A1te,_vrh_Tare_-_panoramio.jpg |
| zlatiborsko-jezero-2.jpg | Bukephalos | javno dobro | https://commons.wikimedia.org/wiki/File:Zlatibor_Lake.JPG |

## Guide photos, round 4 (migration 0040)

Chosen by the owner on 10 Dec 2026 from Wikimedia Commons and Flickr (only public domain, CC BY and CC BY-SA).
Resized to at most 1600 px. In `public/images/places/`.

| File | Author | Licence | Source |
|---|---|---|---|
| brankovina.jpg | Pavle Marjanović | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Brankovina%2C_sobra%C5%A1ice.jpg |
| bukovicka-banja.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wiki_%C5%A0umadija_XI_Bukovi%C4%8Dka_banja_026.jpg |
| crkva-svetog-ahilija.jpg | Tomislav Ž. Popović | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Hram_Svetog_Ahilija_u_Arilju%2C_zadu%C5%BEbina_kralja_Dragutina.jpg |
| dajicko-jezero.jpg | Žolnaj Stanislav | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Jezero_Ticar_na_Goliji.jpg |
| grocka-carsija.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wiki_%C5%A0umadija_XIVRestoran_Vinogradi_Grocka_215.jpg |
| guca-sabor-trubaca.jpg | svickova | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Gucastatue.JPG |
| iriski-venac.jpg | Klovovi | CC BY 2.0 | Flickr https://www.flickr.com/photos/klovovi/7824803716/ |
| ivanjica-slap.jpg | BrankaVV | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Ivanjica_28.jpg |
| jankov-kamen.jpg | Marko Randjic | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Road_to_Jankov_Kamen.jpg |
| kosuta-vrh.jpg | Mario Knezović | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Jahorina_044.jpg |
| manastir-celije.jpg | Dekanski | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:2014-08-04_09-20-27_Celije.jpg |
| manastir-gradac.jpg | Дидаскалос | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%9C%D0%B0%D0%BD%D0%B0%D1%81%D1%82%D0%B8%D1%80_%D0%93%D1%80%D0%B0%D0%B4%D0%B0%D1%861.jpg |
| manastir-grgeteg.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Manastir_Grgeteg%2C_april_2018_089.jpg |
| manastir-kovilje.jpg | Tomislav Ž. Popović | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Man%D0%B0%D1%81%D1%82%D0%B8%D1%80_Kovilje.jpg |
| manastir-krusedol.jpg | 11sasapus11 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Kru%C5%A1edol_6.jpg |
| manastir-novo-hopovo.jpg | Pudelek | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Fruska_gora_-_Novo_Hopovo_monastery.jpg |
| manastir-tresije.jpg | Vacant0 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Manastir_Tresije_2021_6.jpg |
| manastir-velika-remeta.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Manastir_Velika_Remeta_057.jpg |
| petnicka-pecina.jpg | Vladimir Pecikoza | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Selo_Petnica_-_op%C5%A1tina_Valjevo_-_zapadna_Srbija_-_Petni%C4%8Dka_pe%C4%87ina_-_Dvorana_sa_vigledima_-_Detalj_14.jpg |
| petrovaradinska-tvrdjava.jpg | Dennis Jarvis | CC BY-SA 2.0 | Flickr https://www.flickr.com/photos/archer10/7355239420/ |
| risovaca-pecina.jpg | Dragan Antić | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Pe%C4%87ina_Risova%C4%8Da%2C_Risovaca_Cave_-_panoramio.jpg |
| skakalo.jpg | Vladimir Pecikoza | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Maljen_-_zapadna_Srbija_-_Div%C4%8Dibare_-_mesto_Ljuti_kr%C5%A1_-_Crna_reka_4.jpg |
| sremski-karlovci.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Vidikovac_Sremski_Karlovci_8295_02.jpg |
| strazilovo.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Stra%C5%BEilovo_15.7.2018_055.jpg |
| tesnjar.jpg | Nikolina Šepić | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Te%C5%A1njar_04.jpg |
| tri-klupe.jpg | BuhaM | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Kopaonik_vidikovac_2.jpg |
| usce-tise.jpg | Путник (sr.wikipedia) | javno dobro | https://commons.wikimedia.org/wiki/File:Stari_Slankamen1.jpg |
| viminacijum.jpg | Saskafoto | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Viminacium_kostolac_pozarevac3.JPG |
| vrdnik.jpg | Vladimirk | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:%D0%9A%D1%83%D0%BB%D0%B0_%D1%83_%D0%92%D1%80%D0%B4%D0%BD%D0%B8%D0%BA%D1%83_1.jpg |

## Guide photos, round 5 (migration 0055)

Chosen by the owner on 12 Dec 2026 from Wikimedia Commons and Flickr (only public domain, CC0, CC BY and CC BY-SA).
Resized to at most 1600 px. In `public/images/places/`.

| File | Author | Licence | Source |
|---|---|---|---|
| belocrkvanska-jezera.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wiki.Vojvodina_VI_Bela_Crkva_665.jpg |
| besna-kobila.jpg | Bobik at Serbian Wikipedia | CC BY 3.0 rs | https://commons.wikimedia.org/wiki/File:Besna_Kobila.jpg |
| bobotov-kuk.jpg | Mercy | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Durmitor_-_Bobotov_kuk.jpg |
| ceremosnja-pecina.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wili.Zale%C4%91e_III_Ceremo%C5%A1nja_Cave_716.jpg |
| crno-jezero.jpg | imke.sta | CC BY-SA 2.0 | Flickr https://www.flickr.com/photos/11264282@N02/35094179001/ |
| deliblatske-dine.jpg | Јелена Продановић | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Deliblatska_pe%C5%A1%C4%8Dara_005.JPG |
| galerija-save-sumanovica.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Galerija_Sava_%C5%A0umanovi%C4%87_458.jpg |
| goc.jpg | Peter O'Connor aka anemoneprojectors | CC BY-SA 2.0 | Flickr https://www.flickr.com/photos/anemoneprojectors/24670983439/ |
| golubacka-tvrdjava.jpg | BuhaM | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Golubac_grad_2019_13.jpg |
| kanjon-jerme.jpg | Geograf208 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Jerma_valley_17.jpg |
| kanjon-tare.jpg | Julian Nyča | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Tara_River_Montenegro_1.JPG |
| krupajsko-vrelo.jpg | Dejan Jovanovic | CC BY 2.0 | Flickr https://www.flickr.com/photos/127286622@N02/15294573963/ |
| labudovo-okno.jpg | Sanja Šumanović | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Bara_%22%C4%90urica%22_u_Specijalnom_rezervatu_prirode_%22Labudovo_okno%22.jpg |
| lisine.jpg | Cedomir Zarkovic | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Vodopad_Veliki_Buk_Lisine2.jpg |
| maglic.jpg | Vladsegrt | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Magli%C4%8D_fortress.JPG |
| manastir-beocin.jpg | Mister No | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Manastir_Beo%C4%8Din_-_panoramio_(6).jpg |
| manastir-gornjak.jpg | Suncocvet | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Manastir_Gornjak.JPG |
| manastir-jazak.jpg | Слава Богу | CC0 | https://commons.wikimedia.org/wiki/File:%D0%9C%D0%B0%D0%BD%D0%B0%D1%81%D1%82%D0%B8%D1%80_%D0%88%D0%B0%D0%B7%D0%B0%D0%BA_5.jpg |
| manastir-ljubostinja.jpg | nepoznat autor | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:%D0%9C%D0%B0%D0%BD%D0%B0%D1%81%D1%82%D0%B8%D1%80_%D0%89%D1%83%D0%B1%D0%BE%D1%81%D1%82%D0%B8%D1%9A%D0%B0%2C_%D0%BE%D0%BA%D1%82%D0%BE%D0%B1%D0%B0%D1%80_2021.jpeg |
| manastir-manasija.jpg | Petar Milošević | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Manasija_monastery_II.JPG |
| manastir-mesic.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wiki.Vojvodina_VI_Mesi%C4%87_monastery_006.jpg |
| manastir-poganovo.jpg | Vassia Atanassova - Spiritia | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Poganovo-monastery-04.jpg |
| manastir-privina-glava.jpg | Manedj | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Manastir_Privina_Glava_4.JPG |
| manastir-tumane.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wiki.%C4%90erdap_II_Tuman_Monastery_321.jpg |
| manastir-vitovnica.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wili.Zale%C4%91e_III_Vitovnica_Monastery_1066_07.jpg |
| manastir-zica.jpg | Srdjan Stojiljkovic | CC BY-SA 2.0 | Flickr https://www.flickr.com/photos/srdjanstojiljkovic/24335168292/ |
| most-djurdjevica-tara.jpg | Alex Alishevskikh | CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:%C4%90ur%C4%91evi%C4%87a_Tara_Bridge_(25532984068).jpg |
| novi-sad-centar.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wiki.Vojvodina_II_Freedom_Square_(Novi_Sad)_071.jpg |
| resavska-pecina.jpg | Djina | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Resavska_pe%C4%87ina_06.JPG |
| srebrno-jezero.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wiki.%C4%90erdap_II_Srebrno_jezero_104.jpg |
| strand.jpg | Wolfgang Hunscher, Dortmund | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Strand_Novi_Sad.jpg |
| vlasinsko-jezero.jpg | Jenny Poole | CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Lake_Vlasina%2C_Serbia%2C.jpg |
| vrelo-mlave.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wiki.Zale%C4%91e_III_Vrelo_Mlave_305.jpg |
| vrnjacka-banja-park.jpg | Katarina Z | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Vrnjacka_banja%2C_park.jpg |
| vrsacka-kula.jpg | CrniBombarder!!! | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Vr%C5%A1a%C4%8Dka_kula_posle_obnove1.jpg |
| zagajicka-brda.jpg | Svjetlopis | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%97%D0%B0%D0%B3%D0%B0%D1%98%D0%B8%D1%87%D0%BA%D0%B0_%D0%B1%D1%80%D0%B4%D0%B0_2025.jpg |

## Places close to houses (migration 0064)

Chosen by the owner on 14 Dec 2026 from Wikimedia Commons. Web-sized (1920 px wide, Lipovička šuma 960 px),
in `public/images/places/`. Devojački Bunar: the photo is a lake in the Deliblato Sands near Alibunar, not the resort itself.

| File | Author | Licence | Source |
|---|---|---|---|
| devojacki-bunar.jpg | Petkovic Boris | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Jezero,_Deliblatska_pe%C5%A1%C4%8Dara,_Alibunar.jpg |
| lipovicka-suma.jpg | Mickey Mystique | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Lipovi%C4%8Dka_%C5%A1uma,_%C5%A0uma,_15.JPG |
| sotsko-jezero.jpg | Jovancavic | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Sotsko_jezero,Sid.jpg |

## Places for "Pirot i Stara planina" (migration 0073)

Chosen by the owner on 20 Dec 2026 from Wikimedia Commons. Web-sized (1920 px wide; Piljski vodopad and Rosomač 1280 px),
in `public/images/places/`. Midžor: view of the Stara planina ridge from afar (converted from PNG). Zavojsko jezero: view from the Smilovica viewpoint. Rosomač: the Rosomača canyon.

| File | Author | Licence | Source |
|---|---|---|---|
| manastir-sukovo.jpg | Misa.stefanovic.07 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:12_-_Manastir_Sukovo.jpg |
| pirotski-grad.jpg | BuhaM | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:01-06-2025_-_Pirot_Fortress_01.jpg |
| manastir-temska.jpg | Marko Osmanović | CC BY 4.0 | https://commons.wikimedia.org/wiki/File:SK_212_Marko_Osmanovi%C4%87_-_Manastir_Sv._%C4%90or%C4%91a_-_Manastir_Temska.jpg |
| zavojsko-jezero.jpg | Geograf208 | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Smilovica_viewpoint_03.jpg |
| midzor.jpg | Borislav Mitov | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:%D0%92%D1%80._%D0%9C%D0%B8%D0%B4%D0%B6%D1%83%D1%80,_%D0%97%D0%B0%D0%BF%D0%B0%D0%B4%D0%BD%D0%B0_%D0%A1%D1%82%D0%B0%D1%80%D0%B0_%D0%9F%D0%BB%D0%B0%D0%BD%D0%B8%D0%BD%D0%B0.png |
| babin-zub.jpg | DjordjeMarkovic | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Babin_zub_u_daljini1.jpg |
| piljski-vodopad.jpg | Bancika | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Piljski_Vodopad,_Topli_Do,_Stara_Planina.jpg |
| rosomac.jpg | Nikola Veljković | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Kanjon_Rosoma%C4%8De.jpg |

## Places for houses and destinations that had none (migration 0082)

Picked by Claude on 31 Dec 2026 from Wikimedia Commons, for the owner to look over. Up to 1280 px wide, in `public/images/places/`.
Rudnik (600 px) and Hadži-Prodanova pećina (655 px) are small originals.

| File | Author | Licence | Source |
|---|---|---|---|
| trsic.jpg | Rasevic | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Court-yard_in_front_of_the_Vuk_Karadjic%27s_house.JPG |
| manastir-tronosa.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Manastir_Trono%C5%A1a_016.jpg |
| banja-koviljaca.jpg | Rasevic | CC BY 3.0 | https://commons.wikimedia.org/wiki/File:Park_Banja_Koviljaca.JPG |
| gucevo.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Spomen_kosturnica_na_Gu%C4%8Devu_01.jpg |
| manastir-cokesina.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Manastir_%C4%8Coke%C5%A1ina_028.jpg |
| spomenik-cer-tekeris.jpg | Dungodung | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Tekeri%C5%A1,_Spomenik_cerskim_junacima,_03.jpg |
| dobri-potok.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Spomen_kompleks_Dobri_Potok_083.jpg |
| podzemni-grad-mali-zvornik.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Podzemni_grad_Mali_Zvornik_222.jpg |
| rudnik.jpg | aristote2 | Public domain | https://commons.wikimedia.org/wiki/File:Rudnik-javor.jpg |
| takovski-grm.jpg | BrankaVV | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Takovo,_Spomenik_prirode_Takovski_grm_03.jpg |
| manastir-vracevsnica.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Wiki_%C5%A0umadija_X_Manastir_Vra%C4%87ev%C5%A1nica,_2019._517.jpg |
| banja-vrujci.jpg | Boris1973 at Serbian Wikipedia | Public domain | https://commons.wikimedia.org/wiki/File:Banja_Vrujci.jpg |
| rajac.jpg | BrankaVV | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Predeo_narocite_prirodne_lepote_Rajac_(4).jpg |
| ribnicka-pecina.jpg | Ванилица | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Velika_ribni%C4%8Dka_pe%C4%87ina_004.jpg |
| manastir-sopocani.jpg | Pudelek (Marcin Szala) | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Manastir_Sopo%C4%87ani_(by_Pudelek).jpg |
| djurdjevi-stupovi.jpg | Radmilo Djurovic | CC BY-SA 4.0 | https://commons.wikimedia.org/wiki/File:Manastir_%C4%90ur%C4%91rvi_stupovi_-_Monastery_The_Tracts_of_Saint_George.jpg |
| petrova-crkva.jpg | Pavle Marjanovic | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Crkva_Svetih_apostola_Petra_i_Pavla_(Petrova_crkva),_Novi_Pazar,_Srbija.jpg |
| hadzi-prodanova-pecina.jpg | 3225Organizacija | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Haji_Prodan%E2%80%99s_cave.jpg |
| manastir-klisura.jpg | Žolnaj Stanislav | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Manastir_Klisura_crkva4.jpg |
| most-ljubavi.jpg | Aca Srbin | CC BY-SA 3.0 | https://commons.wikimedia.org/wiki/File:Most_Ljubavi_overview.jpg |

## Ads (marketing/video/public/psi, not on the site)

| File | Author | Licence | Source |
|---|---|---|---|
| buldog.jpg | rawpixel | CC0 | https://www.rawpixel.com/image/5928019/photo-image-background-public-domain-pink |
| trojka.jpg | rawpixel | CC0 | https://www.rawpixel.com/image/5928229/photo-image-background-public-domain-pink |
| civava.jpg | Pixabay #9355185 | Pixabay licence | https://pixabay.com/photos/chihuahua-dog-small-cute-cozy-9355185/ |
| masna.jpg | Pixabay #9815021 | Pixabay licence | https://pixabay.com/photos/french-bulldog-dog-animal-9815021/ |
| poljupci.jpg | Pixabay #2047469 | Pixabay licence | https://pixabay.com/photos/pitbull-dog-pet-kisses-2047469/ |

## Holiday offers (public/images/holidays)

| File | Author | Licence | Source |
|---|---|---|---|
| srpska-nova-godina.jpg | Pixabay #3373432 | Pixabay licence | https://pixabay.com/photos/snow-winter-mountains-house-home-3373432/ |
