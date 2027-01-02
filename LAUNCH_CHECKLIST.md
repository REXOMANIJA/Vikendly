# Vikendly – launch checklist

Full site review on 12 Nov 2026 (desktop 1280px and phone 375px, Serbian and English), then fixed
step by step. **Status as of 13 Nov 2026**: all code items done (not yet committed); migration 0013 not yet run.

**Priority:** P0 = must fix before sending the site to clients · P1 = should be done for launch ·
P2 = can come after launch

---

## Open – to do next

**Izdvojeno za ovaj vikend – automatski izbor (2 Jan 2027, migration 0085 – run):** the homepage picks six houses by itself every week (`lib/weekly-picks.ts`). Live and checked 2 Jan; nothing left to do.

**Check of the whole site and database (1 Jan 2027):** every public page (464, sr + en) opens, all 896 pictures load, no sideways scroll on phone or desktop. With the public key the database shows that the migrations up to 0082 have run (all guide places and photos are there, every house and place has measured travel times), so **"not yet run" notes below are out of date**; not every text/price change was compared, and 0045 and 0079 can't be seen from outside. **No holiday is switched on**: the owner switches on "Srpska Nova godina 2027" (18 houses ticked) in admin → Praznici before the ad starts on 4 Jan, after calling the owners. Campaign: `marketing/januar-februar-2027/PLAN.md` (prices checked against the database 1 Jan: all match).

**Pomoć za Barič (14 Dec 2026):** page /pomoc-baric built (free places, requests without dates, offer form, admin → Pomoć Barič). Owner must run migration 0065, then add places in admin. When it's over: set `AID.active = false` in lib/aid.ts (hides the strip and homepage section; the page stays). **Requests on the site (0068, written 14 Dec – not yet run):** "Traže smeštaj" cards on the page (first name, people, area, team-written text; never phone), "Mogu da pomognem" fills the offer form; admin can add a request taken by phone and switch each request on/off the site. The first phone request is in 0068b_dijana_lokalno.sql (local only, never commit). **Story za Instagram (14 Dec):** button on each request in admin → Pomoć Barič makes a 1080×1920 PNG (app/admin/pomoc-story/[id], lib/aid-story.tsx, fonts in assets/fonts) and opens the phone share menu; only public fields are used.

**Vila TiM u Dolini Mira (17 Dec 2026, migration 0070 – not yet run):** house in Sukovo near Pirot from the owner's e-mail, unpublished. Ask the owner: how many people sleep (text: one bedroom for 4; photos: also an upstairs room with single beds), arrival/departure times, pets, October prices, whether winter "do 2 osobe €100" means 1–2 nights. Then add the owner phone in admin and publish. **New destination "Pirot i Stara planina" has no guide places yet** – add Pirot fortress (Momčilov grad), Jerma gorge, Sukovo and Poganovo monasteries, Babin zub, Midžor, Tupavica waterfall.

**Nova godina 2027 – pitajte vlasnike + 2 kampanje (21 Dec 2026, migration 0074 – not yet run):** admin → Praznici → "Pitajte vlasnike" (`app/admin/(panel)/praznici/[id]`, `components/admin/HolidayAsk.tsx`, `lib/holiday-ask.ts`, action `answerHolidayAsk`): per house a WhatsApp/SMS button with the question already typed (Viber: opens chat + copies the text), "Poslato", then the owner's price → "Slobodna – stavi u ponudu" writes the holiday price for exactly the holiday nights and ticks the house; "Zauzeta"/"Popunila se" takes it out. 0074 only remembers "pitan"/"zauzeta"; prices and the offer work without it. Overlapping holiday prices: the shorter range now wins (`specialFor`). Campaign texts and setup: `marketing/kampanje-nova-godina-2027.txt`. Holiday "Nova godina 2027" is not visible on the site (checked 21 Dec) – switch "Prikazano na sajtu" on once houses are in. Decision pending: publish new houses from the owner campaign without a visit?

**Kuća za odmor Lipa (21 Dec 2026, migration 0075 – not yet run):** Lipovica near Barajevo, from kucalipa.rs, unpublished. Ask the owner: weekend price for a stay without a party (we used €500 = celebration with overnight), arrival/departure times, exact pin; add their phone in admin, then publish.

**Planinske kuće Beserovac (23 Dec 2026):** a colleague is in touch with the owners and adds this house – don't add it. If the draft from the first version of 0080 is still in admin → Kuće, it is to be deleted there. Guide places for "Loznica i Banja Koviljača": written in 0082 (31 Dec).

**Apartman Horizont + photos for Naša kuća Grocka (2 Jan 2027, migration 0084 – run, published; both owners got the link on WhatsApp 2 Jan):** new apartment for 4 on Divčibare, €80 and €100 in January. Waiting for the owner's answer: is €80 right outside January, is there Wi-Fi. Naša kuća Grocka gets 11 new photos; one of its old photos (sign by the door) shows the street address – take it out in admin.

**Villa Bella Kosmaj (23 Dec 2026, migration 0081 – not yet run):** new house for 4 in Rogača, €120, owner on WhatsApp, unpublished. Ask: arrival really at 11 h (Booking says 14 h), minimum stay, New Year price; Booking showed about €79 a night for 2 people (3 nights in Feb 2027) – same price with us? Phone in admin, then publish.

**Vila Avramović (23 Dec 2026, migration 0081 – not yet run):** owner's prices are net → 59 / 48 / 36, half board €42; kitchenettes, pets, parties when the whole place is rented.

**Divčibarski kutak (23 Dec 2026, migration 0080 – run; 2 Jan 2027: still a draft, no chat with its owner on WhatsApp, only our colleague's messages of 23 Dec – ask the colleague for the owner's number):** house for 8 on Divčibare, unpublished. €100 is Booking's price for 6. Ask the owner: price for 8, weekend and New Year price, minimum stay, permission for the Booking photos. Phone in admin, then publish.

**Harizma Lux (21 Dec 2026, migration 0077 – not yet run):** two cabins in Banja Vrujci, owner Ivana on WhatsApp, unpublished. After running 0077: add the owner phone in admin and publish. Ask: minimum stay, which holidays cost €60 and which €80 (New Year?), exact location pin, parking, pets.

**Apartman kod gondole (21 Dec 2026, migration 0076 – not yet run):** Zlatibor centre, owner Stevica on WhatsApp, unpublished. Ask: how many people sleep (sofa in the living room?), arrival/departure, better photos (bedroom), exact pin; add phone in admin, then publish.

**Zov Golije (20 Dec 2026, migration 0072 – not yet run):** two apartments in Kuzmičevo on Golija, owner on Instagram @zov_golije. Price €69 per apartment (their €60 + our share, as they asked). Ask the owner: arrival/departure times, minimum stay, Wi-Fi and parking, New Year prices, exact location (pin is at the village centre). Then add the owner phone in admin and publish.

**Seoski turizam Tošanić (17 Dec 2026, migration 0071 – draft, not yet run):** Tripkova near Zlatibor, owner on WhatsApp (chat with the team). Waiting for: prices for the small house, each wooden house and the restaurant party (30 inside + 40 on terraces), exact location, arrival/departure, photos of the small house and of the outside without snow. Enter prices and pin in admin, then publish.

### Needs content or a decision from the owner (ask before building)

| # | Pri | What | What is needed |
|---|-----|------|----------------|
| B4 | P1 | **"O nama" (About us) page** – who is behind Vikendly. Important for owners' trust. | A few sentences about the team and why Vikendly exists; optional photo. Then add `/o-nama` + footer link. |
| A5 | P1 | **English house descriptions** – English pages show the Serbian text. | Owner writes them in admin (or asks for a translation of the Serbian text to review). |
| — | P2 | **Facebook** link (Instagram @vikendly_ is done: Kontakt page + footer, 13 Nov). | Facebook page name, if there will be one. |
| — | P1 | **Commission %** on the owners page (now "agreed when we meet"). | Owner said 15% (11 Dec, `COMMISSION_RATE` in `lib/site.ts`, used in admin → Statistika). Still to decide whether to show it publicly. |
| — | P1 | **Legal entity** in privacy policy and terms (now "Vikendly tim"). | Business name, address, PIB, MB once registered → `lib/site.ts` + `content/legal.ts`. Legal texts should be read by a lawyer. |
| — | P1 | **Real houses with photos.** Only 1 published house (Kutak u Vraniću); 12 sample houses are hidden in admin. | Owner adds houses. Sample houses can be deleted in admin → Kuće → "Skrivene". |
| — | P1 | **3 new places close to houses (0064, 14 Dec):** Devojački Bunar (for Luna kuća, which showed no places), Sotsko jezero (for Vila Ruža vetrova), Lipovička šuma (for Kutak u Vraniću). Photos chosen by the owner 14 Dec (in `public/images/places/`, credits in PHOTO_CREDITS.md). | Owner runs `0064_mesta_blizu_kuca.sql` (photos are live only after upload), then admin → Mesta → measure travel times. Other short lists (Trest, Vila Avramović, Naše Brdo Ivanjica, Marković) are short because the drives are long – the places exist. |
| — | P1 | **Places for "Pirot i Stara planina" (0073, 20 Dec):** 8 places (Manastir Sukovo 1.5 km from Vila TiM, Pirotski grad, Temska, Zavojsko jezero, Midžor, Babin zub, Piljski vodopad, Rosomač). Checked all houses (also hidden) and destinations: Pirot was the only real gap; other short lists are long drives. | Photos chosen by the owner 20 Dec (credits in PHOTO_CREDITS.md). Owner runs `0073_mesta_pirot.sql`, then admin → Mesta → measure travel times. |
| — | P1 | **Places where there were none (0082, 31 Dec):** 23 places; checked every published house and every destination. Luna kuća still shows only Devojački Bunar: everything else is over an hour away. | Upload first (photos), then owner runs `0082_mesta_koja_fale.sql`, then admin → Mesta → measure travel times. Still without a photo: soko-grad, banja-zdrelo, berkasovo-despotovac. |
| — | P1 | **Partner houses (0020):** 5 real houses (Miris Bora, Tarski proplanak, Konak kod Munje on Tara; Dobrila, Zlatiborski katuni on Zlatibor), owners agreed. Prices are Booking.com prices for 2 people. | 0020 and 0021 run (plus Vila Lučić, Blue River, Etno selo Komarnica). Owner runs `0024_airbnb_partner_houses.sql` (Kod male kolibe, Gorska Vila, Apartman Meri – set their exact map pins). Owner confirms prices, capacity and owner phone numbers in admin. |

### Code work, no input needed

Migrations 0015–0017 have run (13 Nov). Holiday "Nova godina 2027" is on with 7 houses.

**Guide ("vodič") – destinations become a travel guide** (plan agreed with the owner 4 Dec 2026):

| Phase | What | Status |
|---|---|---|
| 1 | "Mesta" (places: viewpoints, peaks, rivers, beaches, monasteries, trails…), admin → Mesta, automatic "Šta je u blizini" on house pages + small pins on the house map | **Done 4 Dec** – `0032` run (checked 5 Dec) |
| 2 | Destination guide `/destinacije/[slug]` (hero, story, "Šta videti" cards with kind filter, map of places + houses, "Gde odsesti" with the two nearest sights under each house); place page `/mesta/[slug]` (text, photo + credit, map, "Kuće u blizini" – or the closest houses within 1 h –, "Još u blizini", JSON-LD TouristAttraction). Destination tiles now open the guide; house page destination name links to it. Admin → Destinacije: tagline, story, centre. Sitemap has guide + place pages. | **Done 4 Dec** (same migration 0032) |
| 3 | Trails: admin → Mesta → kind "Staza" → load the path from an OpenStreetMap route link (waymarkedtrails.org → relation) or a GPX file; drawn as a dashed line on guide maps, length shown, credit "© OpenStreetMap". Wikiloc has no public API and its terms forbid copying tracks: only a link ("Otvori stazu na Wikilocu"). | **Done 4 Dec** |
| 4 | Content: `0033_guide_content.sql` – 81 places with OSM pins for Tara, Mokra Gora, Zlatibor, Kopaonik, Divčibare, Čačak, Jahorina, Kosmaj, Beograd; 5 marked Tara trails with paths; taglines + stories for 9 destinations; 62 free photos from Wikimedia Commons with author + licence on each photo (`PHOTO_CREDITS.md`). **Drafts – owner reads and corrects in admin.** Still without a photo: about 19 small spots (e.g. Kozja stena, Zborište, Skakalo, Avala). Still empty: Fruška Gora, Drina, Durmitor, Vlasina. | **Done 5 Dec** – first version run; owner runs the extended `0033` **again** (new places + photos), then reads the drafts and adds Wikiloc links |
| 5 | Second pass (owner asked 7 Dec for encyclopedic texts and better photos): `0034_guide_texts_photos.sql` – long formal texts in sr + en for all 80 places (how, when and why each was made, what came before; from Wikipedia, in our own words), place texts up to 6000 characters in admin, 47 new photos the owner chose on a picker page (Commons/Flickr, credits in `PHOTO_CREDITS.md`), Veliki Stolac hidden (Bosnian side, no road from Tara). Replaces only the 0033 drafts/photos. Photo of Jahorina ski centre is small (640 px). | **Done** – `0034` run (checked 9 Dec); owner reads the texts in admin → Mesta. 9 Dec: destination pages show houses right after a short intro (rest of the story folds open), phone button "N kuća u ovom kraju" |
| 6 | Travel only on foot (≤2.5 km) or by car – bike removed (owner, 9 Dec); walkable places listed first. "Ruta u Google Mapama" on every place page (under the title) and "Ruta" on each row of "Šta je u blizini": Google Maps directions from the visitor's own location to the place's pin (never from a house). | **Done 9 Dec** |
| 7 | Real travel times (OpenRouteService, free): measured after every save of a house, place or destination in admin, plus button "Izračunaj vremena puta" in admin → Mesta; stored in `travel_times` (`0035`); the site prefers them over the straight-line estimate (a place is "pešice" if the real path is ≤3.5 km). Credit line under the lists. | **Done 9 Dec** – `0035` run, key in `.env.local`, 2,283 trips measured. Owner: add `ORS_API_KEY` in Vercel too (needed for new measurements on the live site) |

**Team app "Vikendly Tim"** (plan in `PLAN_ADMIN_APP.md`, agreed 11 Dec 2026: colleague on iPhone, owner on Android, Telegram stays as backup, no "I'm here" map pin, phase 4 = full statistics):

| Phase | What | Status |
|---|---|---|
| 1 | Admin installable as a phone app, bottom menu on phones, push notifications, **Sanduče** (one card per person, who handles it, notes, "pozovi ponovo" reminders, no second notification when the same phone/e-mail writes again within 7 days), Podešavanja (notifications, my name) | **Done 11 Dec** – `0041` run, checked in the preview (desktop + phone). Owner: add 3 Vercel settings (below), install on both phones, send a test notification |
| 2 | Meta lead ads → Sanduče automatically: checked every 5 min (first check = last 90 days, quietly), optional instant webhook; shown as owner applications marked "Meta" with campaign/ad; same person from site + Meta = one card, one notification | **Done 11 Dec** – 0042 run, Meta connected, 73 leads imported. Live once pushed. Optional: instant leads (step 9 below) |
| 3 | Houses from the phone: "Korak po korak" mode (one part of the form at a time, default for new houses on phones), hidden houses save as drafts with only name + destination (publishing checks the rest: `lib/house-publish.ts`, also on the list switch), "Šta još fali" list with jump-to-field, unsaved typing kept on the device (restore banner), "Slikajte" camera button, photos 1600 px, a house made from an application moves it to "U dogovoru" (owner application statuses shown as: Nova, Poslata poruka / pozvan, U dogovoru, Objavljena, Odbijena; DB values unchanged) | **Done 11 Dec** |
| 4 | Statistics: admin → Statistika (`lib/stats.ts` counts, `lib/stats-data.ts` reads; period 30 days / 3 months / 12 months / all): requests and owner applications over time, statuses, confirm rate, value of confirmed stays, reply time, lead time, nights, group size, arrival month, Meta vs site and campaigns, per house (with ratings), per destination, per team member | **Built 11 Dec** – 0043 run 11 Dec. Commission 15% shown. 9:00 morning push built 11 Dec (owner: run `0044_morning_summary.sql`). Later, message templates |

**Connect Meta leads** – steps 1–8 done 11 Dec (app "Vikendly sajt", system user "Vikendly sajt"; the token also needs `pages_manage_ads`, and the system user needs page access "Ads" + "Potencijalni klijenti"). Only step 9 (optional) is left.

1. business.facebook.com → Podešavanja → Korisnici → **Sistemski korisnici** → Dodaj → ime "Vikendly sajt", uloga Admin.
2. developers.facebook.com → Moje aplikacije → **Napravi aplikaciju** → "Drugo" → tip "Business" → poveži sa Vikendly poslovnim nalogom. (Ako već postoji aplikacija, može ona.)
3. Nazad u Business → Sistemski korisnici → "Vikendly sajt" → **Dodeli sredstva**: Facebook stranica Vikendly (puna kontrola) i ta aplikacija.
4. Isti sistemski korisnik → **Generiši token**: izaberi aplikaciju, rok "Nikad", dozvole `leads_retrieval`, `pages_show_list`, `pages_read_engagement`, `pages_manage_metadata`, `pages_manage_ads`, `ads_read` → kopiraj token.
5. Business → Integracije → **Pristup potencijalnim klijentima** (Leads Access) → stranica Vikendly → CRM-ovi → dodaj tu aplikaciju.
6. ID stranice: Facebook stranica → O stranici → Transparentnost stranice (ili Business → Stranice) → broj.
7. Vercel → Environment Variables: `META_ACCESS_TOKEN` = token, `META_PAGE_ID` = broj → Redeploy. (Isto u `.env.local` za lokalno.)
8. Admin → Podešavanja → Meta → **Proveri sada**: treba da piše broj formulara i koliko lidova je stiglo.
9. (Opciono, lidovi odmah umesto za 5 min) Aplikacija → Podešavanja → Osnovno → kopiraj **App Secret** → Vercel `META_APP_SECRET`; smisli bilo koju reč → Vercel `META_VERIFY_TOKEN`; Redeploy. U aplikaciji → Webhooks → Page → callback `https://vikendly.com/api/meta/webhook`, verify token = ta reč → pretplati se na `leadgen`. Aplikaciju prebaci u Live (polisa privatnosti: https://vikendly.com/privatnost). Zatim admin → Podešavanja → **Uključi trenutne lidove**.

**Places ("Mesta") still missing after the destination merge (0050)** – rule: every destination gets a photo, a story and places. Admin → Destinacije shows "bez mesta" / filter "Nedovršene".
- Fruška Gora i Novi Sad: Novi Sad itself (Trg slobode, Dunavski park, Štrand, Katedrala), wineries.
- Divčibare i Valjevo: check that Tešnjar, Gradac, Petnička pećina, Brankovina, Muselimov konak, Ćelije, Lelić belong to it.
- Okolina Beograda: places near Vranić / Barajevo and on the Danube (Grocka has some).
- Vrnjačka Banja, Vlasina, Durmitor: no places at all (no houses yet, hidden on the site).
- After adding places or moving a centre: admin → Mesta → measure travel times again.

### Running the business (owner, outside the code)

| # | Pri | What |
|---|-----|------|
| — | P1 | **Team app push on Vercel:** copy `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `PUSH_SECRET` from `.env.local` to Vercel → Settings → Environment Variables, then redeploy. Without them **no alerts at all** about new requests and applications (since 14 Dec Telegram only gets site errors). |
| H5 | P1 | **Supabase free plan pauses the database after a week without visits and keeps no backups.** Upgrade to Pro (~$25/month) before real clients, or set up regular backups. |
| — | P1 | **Vercel → project → Analytics → Enable** (code is in place). |
| — | P2 | **Meta Pixel** (code in place 26 Nov, with cookie notice "Prihvatam/Odbijam"; events PageView, Lead = booking request, SubmitApplication = owner application). Meta Events Manager → copy the Pixel ID → Vercel → Settings → Environment Variables → `NEXT_PUBLIC_META_PIXEL_ID`, then redeploy. Without the ID there is no pixel and no notice. |
| — | P1 | **Telegram on Vercel (site errors only):** `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in Vercel → Settings → Environment Variables, then redeploy. Works locally already. |
| — | P1 | **Email `info@vikendly.com`** via ImprovMX forwarding to Gmail (MX done, SPF TXT record being added in Vercel DNS). |
| G7 | P2 | Google Search Console: verified, `sitemap.xml` submitted. Check "Pages" report after a few days. |

---

## Done (11 Dec 2026)

- [x] **Vinska soba** (Stari beogradski put 32, near Sremski Karlovci), unpublished: hall for parties up to 80 (+5–10), no overnight stays; owner's prices €500 up to 45 guests, €700 up to 85, New Year +€200 (holiday price on 31 Dec 2026); 11 owner photos (WhatsApp) in `public/images/houses/vinska-soba/`; pin from OpenStreetMap. Migration `0062_vinska_soba.sql` **not yet run**. Ask the owner: party hours/length, deposit. Then in admin: owner phone, send the preview link, publish.

- [x] **Apartmani Spa Maca – owner's answers** (14 Dec, WhatsApp): three apartment types at his prices (dinars → euros): studio for 2 €34 / €43, apartment for 3 €43 / €51, two-bedroom for 4–5 €68 / €102 (weekday / Fri–Sat) instead of our five guesses; pool for overnight guests 2,000 din per person; pool party up to 10 people €500 (15–11 h, music until 1 h), bigger on request; arrival 15 h; Exit €50 pp and New Year (studio €100, three-room €150) in the rules text. Migration `0061_spa_maca_izmene.sql` **not yet run** (needs 0053). **Still to ask:** how many apartments of each type, whether we may use the ludikamen.rs photos, and the New Year price of the two-bedroom apartment (add it in admin as a holiday price once clear). **Update 14 Dec:** counts, New Year prices, pool 30 °C, games room, party up to 20 in `0067`; the "apartment for 3" is a three-bedroom apartment for 6–7 at €51 / €85, New Year €342 one night / €427 two nights in `0069_spa_maca_tri_spavace.sql` – run 0061, 0067, 0069 in order, then publish.

- [x] **Planinska rezidencija Trest – owner's changes** (14 Dec, WhatsApp): owner's prices as they are: €60 per apartment, €150 the whole residence (new unit "Cela rezidencija (sva 3 apartmana)"); his list of trails (Strnjak, Štubej, Veliki Vranj, Vrata, Kobilja glava) and sights with distances in km in the description and "U blizini"; Gornjak taken out. Migration `0059_trest_izmene.sql` **not yet run** (needs 0052). **Exact pin** from Google Maps in 0060; after running it, press "measure travel times" in admin → Mesta; the guide still lists Gornjak (it is a Homolje place) with its real driving time.

- [x] **Vila Valjevska Oaza** (Degurić, Valjevo), unpublished: villa with 4 apartments for 10–15 people, pool and hot tub, glazed café for 30–40, garden for events up to 80; 36 owner photos (WhatsApp) in `public/images/houses/vila-valjevska-oaza/`; pin at the village centre. **Prices are the owner's** (villa €600, team building €1,000 / €800); his event range €400–1,000 we split as café €400, garden €600 (50 people) / €1,000 (80): confirm that split with the owner, plus check-in/out times, minimum stay, pets, deposit and the exact address. Migration `0058_vila_valjevska_oaza.sql` **not yet run**. Then in admin: owner phone, exact pin, send the preview link, publish.

- [x] **Vila Ruža vetrova – owner's changes** (13 Dec, Messenger): pets and smoking allowed, "neograničen broj ljudi" instead of "do 200", three offers: whole estate 12 h €470 weekdays / €590 Fri–Sun (owner €400/€500), 6 h weekdays only €350 (owner €300), children's birthday 4 h with a package €350 (owner €300, from her flyer: 4 family pizzas, juice, coffee, half-metre pancake per child; 12–16 h or 17–21 h); for a venue the section is now "Ponuda" instead of "Delovi objekta"; travel times to Privina Glava (~8 min) and Galerija Save Šumanovića (~15 min) swapped as the owner said. Migration `0056_ruza_vetrova_izmene.sql` **not yet run** (needs 0051). On weekends search may still quote the 6 h offer. Sunday at the weekend price: new house option "Vikend cena važi i nedeljom" (admin → house → prices, migration `0057_sunday_weekend.sql` **not yet run**; turns it on for Ruža vetrova).

- [x] **Luna kuća** (Devojački Bunar), unpublished: A-frame house for 2, €75 a night, at least 2 nights, no pets, no children; plunge pool, fire pit, AC; 22 owner photos from her Booking.com page in `public/images/houses/luna-kuca/`; pin from Booking. New destination **Deliblatska peščara** with a Commons photo, tagline and story. Migration `0054_luna_kuca.sql` **not yet run**. Then in admin: owner phone, send the preview link, publish. **To do: guide places for Deliblatska peščara** (Devojački Bunar, Labudovo okno, Dubovac, Vršački breg / Vršac, Bela Crkva jezera).
- [x] **Apartmani Spa Maca** (Petrovaradin, destination Fruška Gora i Novi Sad), unpublished: 5 apartments as units (20 people) + "Bazen i dvorište za proslave" (party-only: up to 10 €560, 15 €780, 20 €1,000, 30 €1,460 – their published prices; up to 100 on request), indoor salt-water pool 32 °C, sauna, salt room, 21+; 20 owner photos (WhatsApp + ludikamen.rs) in `public/images/houses/apartmani-spa-maca/`; pin at Preradovićeva 97. **Apartment capacities and prices are our estimate** (Studio 2 €50/60, Zvezdano nebo 2 €60/70, Dvosoban 4 €80/100, Trosoban 6 €100/130, Penthaus 6 €110/150) – confirm with the owner, plus the pool price for overnight guests. Migration `0053_apartmani_spa_maca.sql` **not yet run**. Then in admin: owner phone, send the preview link, publish.
- [x] **Planinska rezidencija Trest** (Vitovnica, Homolje), unpublished: 3 apartments as units (4, 3 and 5 people = 12; up to 6 more on extra beds, at extra cost "po dogovoru"), wood heating with fireplaces, terraces with barbecue; 25 owner photos from WhatsApp in `public/images/houses/planinska-rezidencija-trest/`; new destination **Homolje** with a Commons photo, tagline and story. **Prices are our proposal** (owner sent none): €50/60, €40/45, €60/70 per apartment (weekday / Fri–Sat), whole residence €150/175 – confirm with the owner. Migration `0052_planinska_rezidencija_trest.sql` **not yet run**. Then in admin: owner phone, move the pin from the village centre to the house (hamlet Trest, near the monastery), confirm prices, extra-bed price, pets, then publish. **To do: guide places for Homolje** (Manastir Vitovnica, vrelo Mlave, Krupajsko vrelo, Hajdučka pećina, Gornjačka klisura, Homoljske planine / Štubej).
- [x] **Vila Ruža vetrova** (Berkasovo near Šid, destination Fruška Gora), unpublished: party venue only, no sleeping – the whole 7,800 m² estate for one group, any number of people (saved as up to 200), €590 for 12 hours (owner €500 + ours), salt-water pool 12 × 4 m with hot tub, courts, covered summer houses, outdoor kitchen; 11 photos from Instagram @vilaruzavetrova (no guests) in `public/images/houses/ruza-vetrova/`; exact pin from the owner's Google Maps link. Migration `0051_ruza_vetrova.sql` **not yet run**. Then in admin: owner phone, send the preview link to the owner (Tanja, Messenger) and publish after her OK. Open question to the owner: add the 4-hour children's birthday package (€300 with food, their Instagram)?
- [x] **Destinations merged (0050):** Kosmaj → Okolina Beograda, Novi Sad → Fruška Gora i Novi Sad, Mokra Gora + Drina → Tara i Mokra Gora, Valjevo → Divčibare i Valjevo, Čačak → Čačak i Guča, Golija → Golija i Ivanjica. Old links redirect (`MERGED_DESTINATIONS` in `lib/destinations.ts`). All remaining destinations have a photo (checked: free licence) and a story; Durmitor and Vlasina too. Admin → Destinacije: compact list, search, filters, "bez mesta". House text fixes (0049). **0049 and 0050 not yet run.**
- [x] **Price per person.** Admin → house (or each unit) → "Cene": choose "Cena za ceo smeštaj" or "Cena po osobi" (party spaces: "Cena po veličini žurke" or "Cena po osobi"), plus optional "Najmanje osoba" (fewer guests pay for that many). Works for nights, for "everyone there that day" and for party spaces; holiday prices are per person too. Cards show "Od €30 po osobi / noć", the booking box "1 noć × 3 osobe × €30". Migration `0046_per_person_prices.sql` **not yet run** – until then admin refuses to save a per-person price. Admin form not yet seen in the browser (owner must log in).
- [x] **Marković Valjevo per person** (owner: €30 / €20 per person + 15% for Vikendly → €35 house for 6, €23 burići for 4; celebrations up to 20, only overnight guests are charged). Migration `0047_markovic_per_person.sql` **not yet run** (run 0046 first). Owner phone still to enter in admin.

## Done (10 Dec 2026)

- [x] Vila Avramović (Kumanica, Ivanjica, at the foot of Golija), unpublished: 7 rooms as units (4 × four-bed €50, three-bed €40, 2 × double €30, same price every day, 23 people), pool 12 × 4 m, food at extra cost, 21 photos from vilaavramovic.com (no people) in `public/images/houses/vila-avramovic/`, new destination "Golija". Migration `0037_vila_avramovic.sql` **not yet run**. Then in admin: owner phone, move the map pin from the village centre to the house, check arrival/departure times (14 h / 10 h guessed), Wi-Fi and pets (not stated), then publish.
- [x] Naše Brdo Ivanjica (Seosko domaćinstvo Bešević, Sveštica, 2 km from Ivanjica – not the house "Nase Brdo Guča"), unpublished: 7 log cabins as units (4 people, €60 each), pool with hot tub, restaurant, playground, 27 photos from nasebrdo.rs in `public/images/houses/nase-brdo-ivanjica/`, destination "Golija". Migration `0038_nase_brdo_ivanjica.sql` **not yet run** (run 0037 first). Then in admin: owner phone, move the pin from the village centre to the complex, ask the owner whether a cabin takes 5 with the sofa bed (and the price for the 5th), then publish.
- [x] Honey Spa House (Stari Slankamen, on the Danube, destination Fruška Gora), unpublished: whole house for up to 6, €250 a night (up to 4: €220, up to 2: €190), at least 2 nights, sauna + outdoor hot tub, small pets at extra cost, no parties, daytime up to 15; 20 photos from honeyspahouse.com in `public/images/houses/honey-spa-house/`. Migration `0039_honey_spa_house.sql` **not yet run**. Then in admin: owner phone, move the pin from the village centre to the house, then publish.

## Done (7 Dec 2026)

- [x] Maps fixed and improved (`lib/map-style.ts` `createMap`): (1) guide-map pins (houses, the place itself) were rotated with CSS, which also rotated MapLibre's positioning, so they drifted away from their spot when the map moved – now upright SVG pins with the tip on the exact point; (2) browsers without WebGL2 crashed the whole page (Telegram "WebGL2 is required…") – now a sand box "Mapa ne može da se prikaže…" (+ OpenStreetMap link on guide pages, never on house maps); (3) place pages open centred on the place, its name always next to the big orange pin, with the closest points (≤8 km) around it; (4) hill shading (open elevation tiles, credit "Terrain: Mapzen"), full-screen button and a "back to start" button on all maps. Checked: Kablar, Tara, a house page, no-WebGL simulation, desktop + phone.

## Done (4 Dec 2026)

- [x] Guide phase 1 – "Mesta": new table `places` (migration `0032_places.sql`, **not yet run**), admin → **Mesta** (name sr/en, kind, importance ★–★★★, pin from a Google Maps link or coordinates, text, free-licence photo + credit, link e.g. Wikiloc, shown/hidden; the form lists which houses the place will appear on). House pages show **"Šta je u blizini"** automatically, grouped Pešice / Biciklom / Kolima with "oko X min", and the places as small dots on the house map. Estimates from straight-line distance (`lib/places.ts`): walk ≤2.5 km, car shown up to 15/30/60 min by importance. The old hand-written "Udaljenosti i okolina" stays for practical things (shop, pharmacy) and is titled "Još korisnih informacija" when places show. Not yet seen in the browser: admin → Mesta (owner must log in).
- [x] Guide phases 2–4 – destination guide pages `/destinacije/[slug]`, place pages `/mesta/[slug]` (en `/destinations/…`, `/places/…`), trails with OSM paths on the maps, admin → Destinacije guide fields, sitemap; content drafts in `0033_guide_content.sql`. Checked in the browser with sample data (desktop + phone, sr + en); admin → Mesta trail loader and Destinacije guide block not yet seen (owner must log in).

- [x] Owners page `/za-vlasnike` rebuilt for ad visitors (most left without applying): the first screen repeats the ad promise ("Mi nalazimo goste za vašu vikendicu", 3 points) next to a **short form** (name, phone, place – on a phone the button is ~1 screen down instead of ~5); a strip with up to 10 real published houses ("17 vikendica je već na Vikendly-ju"). Only one form on the page: the bottom section is now a heading + button back up to it (`#prijava`). The description is now optional in every owner form (saved as "—" when empty, so no migration). Still open for more trust: commission % and an "O nama" line (B4).

## Done (3 Dec 2026)

- [x] Top Hill Vista (Tara) with all 30 photos and details from tophillvista.rs, unpublished. Migration `0031_top_hill_vista_tara.sql` run 3 Dec; still needs owner phone in admin, then publish.

- [x] Private preview link for every house (admin → house → "Link za pregled": open, copy, send to the owner on WhatsApp). Works before publishing; not in search or Google; requests can't be sent from it. Migration `0030_house_preview_link.sql` run 3 Dec.

## Done (30 Nov 2026)

- [x] "Šta kuća ima": 134 options in 14 groups (sauna, bazen, kaca, veš mašina, kotlić, igralište…), grouped in admin, icons on the house page. Migration `0025_more_amenities.sql` run 30 Nov.

## Done (18 Nov 2026, admin)

- **Admin redesign:** green sidebar menu (phones: menu row on top) with counters; new **Pregled** home
  (to-do list: new requests, "send the address" for arrivals in 7 days, applications, reviews, listings to
  complete; numbers for the month; requests per week; upcoming arrivals; most requested houses).
  **Upiti:** one-tap status buttons, "čeka odgovor" after 3 h, search, ready WhatsApp/copy message with the
  address and map pin for confirmed guests. **Kuće:** photo cards, live houses first, listing completeness bar
  with what's missing, requests in 90 days, "Za dopunu" filter. **House form:** section quick links.

## Done (16 Nov 2026)

- **Serbian addresses without `/sr`:** vikendly.com, vikendly.com/kuce/…, /pretraga…; English stays under `/en/…`.
  Old `/sr/…` links redirect to the same page. Sitemap, canonicals and admin "open on site" links updated.
  After deploy: resubmit `sitemap.xml` in Google Search Console.
- **Old `/sr/…` links redirect permanently (308)** (18 Nov).
- **Google helpers (18 Nov):** homepage tells Google the site name "Vikendly", logo and Instagram
  (WebSite + Organization data); category and destination pages (`/pretraga?category=pool`,
  `?destination=tara`) have their own title, description and short intro text (`search.seo` in
  both locale files) and are in the sitemap; empty ones are not indexed.
- **"Preporučeno" order (18 Nov, `lib/ranking.ts`):** houses are no longer A–Z. Verified houses stay
  first; then points for reviews, complete listing, homepage pick, new houses, fit to the group size
  and a small daily shuffle. Used in search, holiday offers, similar houses and suggestions.
- **Cards show what the group would book (18 Nov, `groupOption` in `lib/pricing.ts`):** when a guest
  searches for N people, a listing with units shows the cheapest units that fit ("Za vas 2 smeštaja:
  Šale 1, Šale 2 · Ceo objekat do 29 osoba"), their beds and "Od" price; ranking fit uses the same.
- **Maps and address privacy (18 Nov):** guests no longer get the written address, Google Maps links or
  directions. New simple light map (MapLibre + OpenFreeMap, free, recoloured to site colours, Latin names)
  with our house pin on the exact spot, on house pages and the search map.
  Migration 0023 (address hidden from the public key) run, checked 18 Nov.

## Done (13 Nov 2026, fourth round)

- **UI/UX tasks** U1–U3, U6, U8–U13, U15–U17, U21 (see `UI_UX_TASKS.md`): booking box dates-first with suggested units, combined house rules, compact amenities, section links, "Udaljenosti i okolina" (0015), sticky search filters, `/sr/pretraga` + redirects, results map, owner banner on the homepage.
- **Serbian is the default** for every visitor (no browser-language redirect); English via the SR/EN switch.
- **Holidays:** admin → Praznici (reusable offer: name, dates, text, picture, on/off, ticked free houses) → homepage block + `/sr/praznici/[slug]`; **holiday prices** per house/unit with optional minimum stay (0016).

## Done (13 Nov 2026, third round)

- **Similar houses** on the house page are a sideways-swipe row on phones.
- **IONOS website checker** (13 Nov): pages now send only the texts interactive parts need (`lib/client-messages.ts`): homepage 222 → 205 KB, ~30 KB compressed. The "no CDN" note is wrong (Vercel is a CDN). Homepage Google description lengthened to ~155 characters. Not done: "500+ words on the homepage" (would make the phone homepage longer; needs the owner's content).

- **House rules as text:** admin → house → "Pravila kuće" (Serbian + English, optional); shown on the house page under the rule icons, English falls back to Serbian (migration 0014).
- Phone search opens without the keyboard; name hint "Unesite naziv"; destination tiles no longer overlap; featured houses show "Od €X" (cheapest option); drawn graphic in "Zašto Vikendly"; Telegram test-error button in admin → Upiti.

## Done (13 Nov 2026, second round)

- **Admin form** no longer blocked by hidden "Cene za manje grupe" rows when the house has units (N1).
- **Event venues:** a listing can be only party spaces (no beds). Cards show "Žurka: do N osoba · Od €X po žurci", search counts party guests, the booking box preselects the space, no minimum stay. Needs migration 0013 to save (N2).
- **Share** button (phone share sheet, or WhatsApp / Viber / copy link) and **favourites** (heart on cards and house page, kept in the browser; header heart + page `/sr/sacuvane`, `/en/saved`) (E8).
- **Google data** on house pages: name, photos, address, map pin, from-price, and stars once there are reviews (`lib/structured-data.ts`, tested) (G8).
- **Error alerts:** server errors and pages that crash in a visitor's browser are sent to Telegram, the same error at most every 30 minutes, only on the live site (`instrumentation.ts`, `lib/error-alert.ts`) (H6).
- **Caching:** Supabase photos were already cached 1 year (checked); resized photos now kept 31 days instead of 4 hours, `/images` files 1 week (`next.config.mjs`) (F2).
- **Guest reviews** (E7, needs migration 0013): admin → Upiti → a confirmed request gets "Napravite link za ocenu" → send by WhatsApp or copy for Viber/SMS → guest gives 1–5 stars, comment, first name on `/sr/ocena/…` → Telegram alert → admin → **Ocene** → Objavite / Sakrijte / Obrišite. Approved reviews show on the house page, cards and Google data. Privacy policy updated (reviews, saved houses).

## Done (13 Nov 2026)

- **Header "Kuće"** opens all houses (`/search`) and is highlighted there (C2).
- **"Zašto Vikendly?"** shows a real photo of Kutak u Vraniću (`public/images/why-vikendly.jpg`, see `PHOTO_CREDITS.md`) (A6).
- **Phone:** the bottom "Pošaljite upit" bar hides while the booking box is on screen (D6); featured houses on the homepage are a sideways-swipe row (D5).
- **Loading bar** at the top while a page opens (`components/layout/NavigationProgress.tsx`) (D7).
- **Homepage search:** hints "Broj osoba" / "Bez limita" instead of "2" / "500" (D8).
- **Map:** place names Latin first; Google's Cyrillic "Отвори у Мапама" box hidden (houses without exact coordinates). Google always adds Cyrillic names under the Latin ones in Serbia; no setting removes that (C3).
- **Admin:** WhatsApp + Viber buttons next to guest and owner phones, local numbers get +381 (`lib/phone.ts`, tested) (I3); "Napravite kuću iz prijave" on each application fills owner phone, address and destination (I2); menu shows the number of new owner applications (I4).
- **FAQ page** for guests `/sr/cesta-pitanja`, `/en/faq` (booking, payment, deposit, cancellation, final price, check-in, pets, parties, "Provereno uživo"), in footer and sitemap, with Google FAQ data (B8).
- Removed from the list at the owner's request (13 Nov): I1 admin on phone, H4 forgot password, E2 guest confirmation email, E6 longer owner form.

## Done (12 Nov 2026)

- **Data clean-up:** swear-word test description replaced (A1); 12 sample houses hidden (A2); house renamed "Kutak u Vraniću", moved to Beograd (A3); real "Beograd" destination separate from "Vlasina" (A4); destinations with no houses hidden from guests (A7).
- **New pages:** Za vlasnike `/za-vlasnike` (B5), Kontakt `/kontakt` with phone +381 64 477 3663 and info@vikendly.com (B3), Politika privatnosti (B1), Uslovi korišćenja incl. owner terms (B2), site-styled 404 (B6) and error page (B7). Footer links work (C1).
- **Look:** € icon (D1), footer language switcher size (D2), self-updating copyright year (H7).
- **Search:** filter bar + sorting on results (D4), helpful empty-results screen (D3), search by house name.
- **Booking:** Telegram alert for every request/application (E1), privacy notes under forms (E5), spam limits per visitor + DB flood guard (H1), units (several separately rented parts per listing, each with beds, prices, group prices, rules), party-only spaces (e.g. Letnjikovac: price by number of people, weekday/weekend, one-day booking), daytime-guest info for places with beds (E4). Booked dates: **not doing** – owners tell the team (E3).
- **Speed:** photos shrunk on upload (max 2000px) and served at screen size (F1).
- **Google & sharing:** correct canonical/language links (G1), site + phone icons (G2), share pictures (G3), page titles for destination/category searches (G4), domain vikendly.com confirmed as main address (G5), Vercel Analytics added (G6).
- **Security:** security headers (H3); Google Maps cookies mentioned in privacy policy (H2).
- **Admin:** destination address shown correctly when renaming (I5).
