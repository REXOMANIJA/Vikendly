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

Not a photo: the Vlasina destination is an illustration (`public/images/destination-vlasina.svg`),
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
