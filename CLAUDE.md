# Vikendly – instructions for Claude

Read this first in every session. **Open work is in `LAUNCH_CHECKLIST.md`** (section "Open – to do
next"); deeper architecture notes are in `PROJECT.md`; photo licences in `PHOTO_CREDITS.md`.

## What this is

Vikendly (vikendly.com) is a small, curated marketplace for **weekend houses in Serbia and the
region**. Guests don't book or pay online: they send a **request** (upit); the Vikendly team checks
the dates with the owner by phone and calls the guest back. Owners apply via `/za-vlasnike`; the team
visits, then publishes the house in the admin panel. Business model: free listing, **commission per
booking** brought by Vikendly.

Live: Vercel (auto-deploys `main` from GitHub `REXOMANIJA/Vikendly`). Database + storage + auth:
Supabase. Alerts: new requests/applications/reviews = push to the team's phones (`lib/push.ts`,
text helpers `lib/push-text.ts`); Telegram bot @VikendlyBot = **only site errors** (`lib/error-alert.ts`,
owner's decision 14 Dec 2026).

## Working with the owner (the user)

- Non-technical. Writes in **Serbian or English**: answer in the language of their message, in plain
  words, no jargon. Show results (what changed on the site), not code.
- **"Save and upload" = commit and push to `main`.** Never commit or push without being asked.
  Before pushing, scan the staged diff for secrets (Telegram token, keys) and leftover `TEMP-PREVIEW`.
- **Database changes:** write a new numbered file in `supabase/migrations/` (next is `0086_…`), make
  it safe to run twice (`if not exists`, `create or replace`, guarded `update`s), and ask the owner
  to run it in Supabase → SQL Editor. Never assume it ran: check with a read-only REST query using
  the publishable key from `.env.local` (e.g. `curl "$URL/rest/v1/table?select=col&limit=1" -H "apikey: $KEY"`).
  Code must keep working before the migration is run (see `lib/data.ts` fallback pattern).
- **Never** use a Supabase service-role/secret key. Never type the owner's passwords – for admin
  testing ask them to log in in the preview themselves. Don't save houses in admin on their behalf
  unless they asked for that exact change.
- **Prices on the site = the owner's prices** (our 15% comes out of them). Add our share on top only when the
  owner says their price is net ("put yours on top", as Vila Ruža vetrova did): then site price = net ÷ 0.85 (our 15 % is of the site price), rounded to the nearest 5 (remainder 1–2 down, 3–4 up; not for prices per person) – never × 1.15.
- **Photos:** only free-licensed (Unsplash free licence, not Unsplash+); add credits to `PHOTO_CREDITS.md`.
- Things that need the owner's content or decision (About us text, commission %, legal entity,
  Instagram, real houses) – ask, don't invent. Business details live in `lib/site.ts`.
- End each finished piece with: what changed, what was checked, what the owner must do (migration,
  Vercel setting), and offer "save and upload".

## Stack

Next.js 16 (App Router, Turbopack, React 19.3) · TypeScript · Tailwind CSS 4 (tokens in
`app/globals.css` `@theme`: primary `#1a3c34`, background `#f5f1e8`, accent `#e07a5f`,
accent-dark `#a84b2e`, sand `#ece4d3`) · next-intl 4 (sr default, en) · Supabase (`@supabase/ssr`) ·
react-day-picker 10 · maplibre-gl 6 (maps: OpenFreeMap tiles, look in `lib/map-style.ts`; its worker
is committed in `public/maplibre/`; after updating maplibre-gl run `node scripts/copy-map-worker.cjs` and commit) · lucide-react (no brand icons) · Jest · Vercel Analytics.

## Map of the code

- `app/[locale]/…` public site. Localized URLs in `i18n/routing.ts` (`/pretraga`, `/kuce/[slug]`, `/destinacije`,
  `/za-vlasnike`, `/kontakt`, `/cesta-pitanja`, `/uslovi-koriscenja`, `/privatnost`). Always link with internal names
  via `Link` from `@/i18n/navigation`. `[...rest]` + `not-found.tsx` = site 404; `error.tsx` = error page;
  `template.tsx` = page-change animations (View Transitions).
- **Team app ("Vikendly Tim", plan in `PLAN_ADMIN_APP.md`)**: /admin is installable on phones (`public/tim/manifest.webmanifest`, service worker `public/admin-sw.js` = push only, no caching). Phone menu at the bottom (`AdminNav` variant `bottom`). **Sanduče** `/admin/sanduce` (`lib/inbox-data.ts`, `components/admin/Inbox.tsx` + `ContactCard.tsx`, actions in `app/admin/team-actions.ts`): one card per person (`contacts`, matched by `phone_key` – `lib/contacts.ts` = SQL `phone_key()` – or e-mail, linked by a DB trigger on insert), who handles it, notes, "pozovi ponovo" reminders. Push: `lib/push.ts` (web-push; anon key + `PUSH_SECRET` checked in SQL – no service key); same person again within 7 days → no second push. Settings `/admin/podesavanja`. **Meta lead ads** (0042): `lib/meta-leads.ts` checks all page forms every 5 min (same cron route) – first check brings the last 90 days, no push for leads older than 2 h – plus optional webhook `app/api/meta/webhook`; a lead becomes an `owner_applications` row with `source='meta'`, `campaign`, `meta_lead_id` (saved by RPC `meta_lead_save`, PUSH_SECRET); mapping in `lib/meta-lead-map.ts`. Env `META_ACCESS_TOKEN`, `META_PAGE_ID`, optional `META_APP_SECRET`, `META_VERIFY_TOKEN`. **Houses from the phone** (phase 3): `HouseForm` has "Korak po korak" (sections one at a time, `sec()`), `noValidate`; an unpublished house is a draft (empty numbers saved as 0, `withDraftDefaults`), publishing requires `publishMissing` (`lib/house-publish.ts`, also in `setHousePublished`); unsaved form kept in localStorage `vikendly-kuca:<id|nova>`; on phones the save bar sits above the bottom menu.
- `app/admin/…` admin (Serbian only): sidebar (`components/admin/AdminNav.tsx`), home = Pregled dashboard
  (`app/admin/(panel)/page.tsx`: to-do list, numbers, requests per week), Upiti (status buttons, search, "send
  address" WhatsApp message for confirmed stays), Kuće (cards with listing completeness, `lib/admin-health.ts`),
  Destinacije, Mesta, Praznici, Prijave vlasnika, Ocene. Admin text helpers: `lib/admin-format.ts`.
  Server actions in `app/admin/actions.ts`; reads in `lib/admin-data.ts`.
- `lib/data.ts` – all public data access (published houses loaded once per request). In tests
  (`NODE_ENV=test`) it returns sample data from `/data`.
- `lib/ranking.ts` – "Preporučeno" order for house lists (search default, holiday offers, similar
  houses, empty-search suggestions): verified first, then points for reviews, complete listing,
  homepage pick, new house, group fit and a daily shuffle.
- `lib/weekly-picks.ts` – homepage "Izdvojeno za ovaj vikend": six houses chosen automatically, new ones every Saturday (longest waiting
  first, then season, listing, reviews; max 2 per destination; only houses bookable for two nights). Nothing is stored. `featured_rank` = pinned by the team, always shown first.
- `lib/pricing.ts` + `lib/booking.ts` – **all price and request rules, shared by browser and server**
  (the server recalculates every price). `lib/actions.ts` – public form actions (booking request,
  owner application) with rate limits (`lib/notify.ts`) and phone notifications (`pushNewLead`).
- `components/house/PriceCalculator.tsx` – booking box. `components/search/SearchFilters.tsx` – filter
  bar. `components/admin/HouseForm.tsx` + `UnitsEditor.tsx`, `PartyPricesEditor.tsx`, `GroupPricesEditor.tsx`.
- Amenities ("Šta kuća ima"): catalogue, groups and order in `lib/amenities.ts`, icons in
  `components/house/amenity-icons.ts`, labels in locales `amenities`; a new option also needs a row in the
  `amenities` table (migration). Test `__tests__/amenities.test.ts` checks all three agree.
- **Guide / "Mesta"** (places worth seeing, migration 0032): table `places`, rules in `lib/places.ts`
  (`nearbyPlaces`, `travelTo`: real times from `travel_times` when measured – walk if the path is ≤3.5 km –, else straight-line estimate – walk ≤2.5 km –; car up to 15/30/60 min by
  importance 1/2/3). Real times: `lib/travel-times.ts` (OpenRouteService matrix, `ORS_API_KEY`, server only) runs after every house/place/destination save in admin actions and from the button in admin → Mesta; keys are both pins rounded to 5 decimals (`tripKey`), so a moved pin is a new trip and stale rows are deleted. Credit "openrouteservice.org by HeiGIT · © OpenStreetMap" shows when a measured time is on screen. Icons `components/places/place-icons.ts`, labels in locales `places.kinds` (test
  `__tests__/places.test.ts` checks kinds = icons = labels = SQL check). House page: `components/house/NearbyPlaces.tsx`
  + dots on `AreaMap`. Admin: `components/admin/PlaceManager.tsx`. Guide pages: `/destinacije/[slug]`
  (`app/[locale]/destinations/[slug]`: story, places by time from the centre – `placesForDestination` –, map, houses)
  and `/mesta/[slug]` (`app/[locale]/places/[slug]`); shared parts in `components/places/` (`GuideMap`, `PlaceGrid`).
  Destination guide fields (tagline, story, centre lat/lng) in admin → Destinacije. Trails (kind `trail`): path in
  `places.route` (MultiLineString as jsonb), loaded in admin from an OSM relation or GPX (`lib/routes.ts`, credit
  "© OpenStreetMap"); Wikiloc only as a link (no API, its terms forbid copying tracks). Content drafts: migration 0033.
- House page body is `components/house/HouseDetails.tsx`, used by `/kuce/[slug]` and by the private preview
  link `/pregled/[token]` (any house, published or not; notice on top, noindex, no structured data, booking
  box can't send). Admin → house shows the link (`components/admin/PreviewLink.tsx`).
- Texts: `locales/sr/common.json` and `locales/en/common.json` – **always add both**. Legal texts:
  `content/legal.ts`. Business details: `lib/site.ts`.
- SEO: `lib/seo.ts` (`localizedAlternates` – every public page sets its canonical), `app/sitemap.ts`,
  `app/robots.ts`, share images `public/images/og-sr.jpg` / `og-en.jpg`, icons `app/icon.svg`, `app/apple-icon.tsx`.

## Booking and price model (important)

- A listing is either **rented as one** (house fields: capacity, weekday/weekend price, optional
  "cene za manje grupe" tiers) or **split into units** (`house_units`). With units, the house's
  capacity/prices/rules are derived from the units on save (`withUnitTotals` in admin actions).
- Unit types: **with beds** (capacity, weekday/weekend price, optional group-price tiers, rules,
  optional "tokom dana najviše" = daytime limit, info only) and **party-only** (`party_only`, capacity 0,
  `day_capacity` = max people, `party_prices` levels `{max_guests, weekday_price, weekend_price}`).
- Weekend = **Friday and Saturday** (nights for stays; the party day for parties) – or also **Sunday** when the house has "Vikend cena važi i nedeljom" (`sunday_weekend`, 0057; `pricing.sundayWeekend`, `weekendDays()` in lib/pricing.ts, read in lib/data.ts by a separate query so the site works before 0057). A party-only
  booking is one day (date picker in single mode, checkOut = day + 1, no minimum stay). With a stay,
  the party day is the arrival day.
- Places with beds have **no party price**; they only show the daytime limit – unless they use
  **"Cena zavisi od broja ljudi tokom dana"** (`day_pricing` on the house or a bed unit, migration 0026):
  then the guest count is everyone there that day (up to `day_capacity`), group prices may go up to
  `day_capacity`, the house/unit price is for `day_capacity` people, sleeping is included, charged per
  night. Helpers: `guestLimit`, `pricedByDay`, `dayLimitOf` in `lib/pricing.ts`. Example: 3 Mount View.
- Search has "Proslava (ljudi)" (`?day=N`): every listing whose biggest space takes N people during
  the day (venues, party spaces, daytime limits); places priced by day are quoted for N people.
- Search/cards price a listing with units as the cheapest combination of bed units that fits
  (`quoteStay`). Booking requests save `details` (per-unit breakdown) and `party_guests`.
- Example in production: **Kutak u Vraniću** = Brvnara (4) + Kuća sa balkonom (6) + Letnjikovac
  (party-only, up to 30/50/70 people).
- **Price per person** (`per_person` + optional `min_guests` on houses and units, migration 0046): admin chooses
  "Cena za ceo smeštaj / Cena po osobi" (party-only: "Cena po veličini žurke / Cena po osobi"). Weekday/weekend
  and holiday prices are then for one person (per night; party-only: per person for the party day; with day pricing:
  per person there that day); fewer guests than `min_guests` pay for `min_guests`; group prices / party levels are
  not used. Helpers `chargedPeople`, `perPersonFrom` (cards: "Od €30 po osobi / noć") in `lib/pricing.ts`;
  tests `__tests__/per-person.test.ts`. Saving per person is refused until 0046 has run.
- **Holiday prices** (`house_special_prices`, admin → house → "Posebne cene za praznike"): a price per
  night for chosen nights (first–last night inclusive), per bed unit or for the whole house. It replaces
  weekday/weekend and group prices for those nights; optional `min_nights` raises the minimum stay
  when a stay includes one of those nights (`stayMinNights`). Party-only spaces keep normal prices.
- **Holidays** (admin → Praznici, `holidays` + `holiday_houses`): one reusable offer per holiday
  (name, dates, text, picture, on/off, ticked free houses). While on and not past its departure day it
  shows on the homepage (`HolidayOffer`) and at `/sr/praznici/[slug]`. A place with beds whose only holiday price is on a per-person
  party space (Barajevo's New Year's Eve dinner) shows that party on the card, not a bed (`holidayParty`). The site has no availability
  calendar: the team ticks houses they confirmed are free.
- Everyone starts on Serbian (`localeDetection: false` in `i18n/routing.ts`); EN only via the switch.
  Serbian URLs have **no prefix** (`localePrefix: 'as-needed'`: `/kuce/…`, `/pretraga`), English is `/en/…`;
  old `/sr/…` links redirect. Admin links to the public site use plain `/kuce/…`.

## Database status

**Checked 1 Jan 2027 with the public key: the tables, columns, destinations, guide places and partner houses of the migrations up to 0082 are there, so treat "not yet run" below as out of date** (not every text/price change was compared; 0045 and 0079 can't be seen from outside). Next migration is 0086. 0085 (clears the old numbers in "Izdvojeno za ovaj vikend" so the weekly automatic choice fills all six places; run after the site upload) run 2 Jan 2027 (checked: no numbers left, homepage shows the automatic six). 0084 (Apartman Horizont, Divčibare: apartment for 4, €80, January €100 as a holiday price, 15 owner photos in public/images/houses/apartman-horizont-divcibare/, exact pin = building "Kota 992", no owner phone, unpublished; and 11 new owner photos for Naša kuća Grocka in public/images/houses/nasa-kuca-grocka/ – photos live) run 2 Jan 2027 (checked; apartment published). 0083 (new picture for the offer "Srpska Nova godina", public/images/holidays/srpska-nova-godina.jpg – uploaded 1 Jan) run 2 Jan 2027 (the owner said so; the offer is off, so the public key cannot see it).

Migrations **0001–0012 have all been run** in Supabase (checked 12 Nov 2026). **0013 (venues, reviews) run 13 Nov. 0014 (free-text rules) run (checked 13 Nov). 0015 (nearby text), 0016 (holidays, special prices) and 0017 (holiday read fix, party holiday prices) run 13 Nov. 0018 (5 demo houses) run 16 Nov. 0019 (5 more demo houses) run 16 Nov. 0020 (5 real partner houses from Booking.com) and 0021 (3 more: Vila Lučić, Blue River, Etno selo Komarnica), run 16 Nov. 0022 (deleted the 10 demo houses) run 16 Nov; demo photos removed.** **0023 (anon may not read houses.address: column-level grant) run (checked 18 Nov). 0024 (3 Airbnb partner houses: Kod male kolibe, Gorska Vila Kopaonik, Apartman Meri) run (checked 30 Nov). 0025 (134 amenity options, "Šta kuća ima") run (checked 30 Nov). 0026 (day_pricing on houses + units, save function, and the house 3 Mount View, unpublished, no photos) run (columns checked 30 Nov; the house is unpublished, so the public key can't see it). 0027 (missing "Šta kuća ima" options for Kutak u Vraniću, Grocka, Ostojić, Floris; Ostojić kitchen → kitchenette) run (checked 30 Nov). 0028 (Vila Ami, Kremna, from Booking.com, unpublished, 15 photos in public/images/houses/vila-ami-kremna/ – only live after upload, no owner phone) written 30 Nov – not yet run. 0029 (Premećki konak, Premeća near Čačak, unpublished, new destination "Čačak", New Year price, 18 photos in public/images/houses/premecki-konak/ – only live after upload, no owner phone) written 3 Dec – not yet run. 0030 (private preview link: houses.preview_token + get_house_preview()) run (checked 3 Dec). 0031 (Top Hill Vista, Tara, from tophillvista.rs: 30 photos in public/images/houses/top-hill-vista/ as .webp, prices + holiday prices from its calendar; updates a hand-made "Top Hill…" house instead of adding a second one) run (checked 3 Dec). 0032 (places for the guide, admin → Mesta, trail columns, destination guide fields) run (checked 5 Dec: route columns + destination stories readable). 0033 (guide content drafts) – its first version (69 places, 5 Tara trails, stories) run (checked 5 Dec: 69 places, no photos); the file was extended 5 Dec with 12 more places (Kosmaj, Oplenac, Beograd, Jahorina, Zlatibor, Ovčar Banja), a Kosmaj story and 62 photos (`public/images/places/`, Wikimedia Commons, credits in PHOTO_CREDITS.md) – must be run again (safe; photos only fill empty `image_url`). 0034 (guide second pass: place texts up to 6000 chars, long formal sr/en texts for all 80 places of all destinations, Veliki Stolac hidden, 47 owner-chosen photos `<slug>-2.jpg` from Commons/Flickr, credits in PHOTO_CREDITS.md; replaces only 0033 drafts/photos) run (checked 9 Dec: new texts + photos live). 0035 (travel_times: real travel times from OpenRouteService) run (checked 9 Dec: 2,283 trips measured from admin → Mesta). 0036 (house names with č/ć/š: Naša kuća Grocka + its units, Košuta; slugs unchanged) written 9 Dec – not yet run. 0037 (Vila Avramović, Kumanica near Ivanjica, 7 rooms as units, new destination "Golija", 21 photos in public/images/houses/vila-avramovic/ – only live after upload, pin at village centre, no owner phone) written 10 Dec – not yet run. 0038 (Naše Brdo Ivanjica, Sveštica, 7 cabins as units, 27 photos in public/images/houses/nase-brdo-ivanjica/, pin at village centre, no owner phone; not the house "Nase Brdo Guča") written 10 Dec – not yet run. 0039 (Honey Spa House, Stari Slankamen, Fruška Gora, whole house with group prices, 20 photos in public/images/houses/honey-spa-house/, pin at village centre, no owner phone) written 10 Dec – not yet run. (Destination "Čačak" from 0029 exists, so 0029 has most likely been run – checked 10 Dec.) 0040 (guide round 4: 26 new places for Fruška Gora, Golija/Ivanjica/Arilje, Guča, Valjevo, Aranđelovac/Kosmaj, Grocka, Viminacijum + photos for tri-klupe, skakalo, kosuta-vrh; owner-chosen photos, credits in PHOTO_CREDITS.md) run 10 Dec (checked: 103 places). Still no free photo: velika-plec, vrazji-vir, calacko-jezero, skakavci, crvene-bare. ORS moved to `https://api.heigit.org/openrouteservice/v2/…` (the old api.openrouteservice.org answers 410). 0041 (team app: contacts = one inbox card per person by phone/e-mail, notes, reminders, push subscriptions, pg_cron every 5 min → /api/push/reminders) run (checked 11 Dec: contacts linked, push_prepare secret check works). 0042 (Meta leads: owner_applications.source/campaign/meta_lead_id/email, meta_sync) run 11 Dec (checked: 73 Meta leads imported from form "Vikendly – prijava vlasnika"; Meta app "Vikendly sajt" 1751295276619315, system user "Vikendly sajt" 61597173102851 with page Leads+Ads access, token needs `pages_manage_ads` to list forms) 0043 (status times: contacted_at/closed_at/closed_by on booking_requests + owner_applications, set by a trigger; for admin → Statistika) run 11 Dec (checked: columns exist). 0044 (morning summary: `morning_summary(secret, force)` + `morning_sent`; the 5-min cron sends it once a day between 9 and 12 Belgrade, text in `lib/morning.ts`, test button in Podešavanja) written 11 Dec – not yet run. 0045 (admin access for a new team member; kept local, not on GitHub) written 11 Dec. 0046 (price per person: per_person/min_guests on houses + units, save function, preview function) written 11 Dec – not yet run (checked: column missing). 0047 (Marković Valjevo per person: house unit €35, burići €23 per person per night = owner price + 15% rounded, day limit 20, parties allowed; needs 0046 first) written 11 Dec – not yet run. 0048 (destinations Novi Sad, Valjevo, Vrnjačka Banja, Golija, Fruška Gora: new sr/en stories + taglines; Commons photos in public/images/destinations/ replacing paid stock photos uploaded in admin – credit under the hero from lib/photo-credits.ts; centre pins for Fruška Gora and Golija) written 11 Dec – not yet run; photos only live after upload. 0049 (house text clean-up: names with č/ć/š for Naše Brdo Guča + Marković and their units, Perfetto Casa unit names, Rankovići times 14/10, tidied "U blizini" texts, rules lines that repeat the icon list removed) written 11 Dec – not yet run. Admin → Destinacije is now a compact list with search and filters. 0050 (merge destinations: kosmaj→beograd "Okolina Beograda", novi-sad→fruska-gora, mokra-gora+drina→tara, valjevo→divcibare; renames Čačak i Guča, Golija i Ivanjica; stories for all, photos cacak.jpg + vlasina.jpg; deletes the merged rows) written 11 Dec – not yet run. 0051 (Vila Ruža vetrova, Berkasovo: party venue only, one party-only unit "Celo imanje" up to 200 people, €590 per 12 h, 11 photos from Instagram in public/images/houses/ruza-vetrova/ – only live after upload, exact pin, no owner phone, unpublished) written 11 Dec – not yet run. 0052 (Planinska rezidencija Trest, Vitovnica: 3 apartments as units, our proposed prices, 25 photos in public/images/houses/planinska-rezidencija-trest/ – only live after upload, pin at village centre, no owner phone, unpublished; new destination "Homolje" with photo homolje.jpg + story, no places yet) written 11 Dec – not yet run. (Checked 11 Dec: 0050 has run – destinations are merged.) 0053 (Apartmani Spa Maca, Petrovaradin: 5 apartments as units with estimated prices + party-only pool unit with published party prices, 20 photos in public/images/houses/apartmani-spa-maca/ – only live after upload, exact pin, no owner phone, unpublished) written 11 Dec – not yet run. 0054 (Luna kuća, Devojački Bunar: house for 2, €75, min 2 nights, 22 photos in public/images/houses/luna-kuca/ – only live after upload, pin from Booking, unpublished; new destination "Deliblatska peščara" with photo + story, no places yet) written 11 Dec – not yet run. 0056 (Vila Ruža vetrova changes from the owner: pets + smoking allowed, any number of people = day_capacity 1000 shown as "neograničen broj ljudi" – `UNLIMITED_GUESTS` in lib/pricing.ts –, three offers 12 h €470/€590, 6 h weekdays €350, children's birthday 4 h €350; swapped travel times to Privina Glava / Galerija; needs 0051) written 13 Dec – not yet run. 0057 ("Vikend cena važi i nedeljom": houses.sunday_weekend, anon grant, preview + save functions redefined from 0046 – 0046 has run, checked 13 Dec –; turned on for Vila Ruža vetrova) written 13 Dec – not yet run. 0058 (Vila Valjevska Oaza, Degurić near Valjevo: whole villa 15 people €600 as a bed unit + party-only "Zastakljeni kafić" (40, €400) and "Dvorište sa bazenom za proslave" (50 €600 / 80 €1,000) – owner's prices, the event split is ours; 36 owner photos in public/images/houses/vila-valjevska-oaza/ – only live after upload; pin at village centre, no owner phone, unpublished) written 13 Dec – not yet run. 0059 (Trest changes from the owner: apartments €60 each, new unit "Cela rezidencija (sva 3 apartmana)" €150 (owner's prices); trails and distances in km in description + U blizini, Gornjak out; pin moved to the Trest hamlet road, still approximate; needs 0052) written 14 Dec – not yet run. 0060 (owners' prices: Vila Valjevska Oaza €600 / café €400 / garden €600–1,000 / team building €1,000, plus "Cene su okvirne…" note in its description; Trest €60 per apartment, €150 whole, exact pin 44.3583323, 21.5930633 from Google Maps; 0058 and 0059 have our share on top; needs 0058 + 0059) written 14 Dec – not yet run. 0061 (Spa Maca: owner's prices from dinars – studio 2 €34/43, apartment 3 €43/51, two-bedroom 5 €68/102 replace the 5 guessed units –, pool party up to 10 €500, arrival 15 h, pool for guests 2,000 din pp, Exit and New Year prices in rules text; needs 0053) written 14 Dec – not yet run. 0062 (Vinska soba, Stari beogradski put 32 near Sremski Karlovci: party venue only, one party-only unit up to 85, €500 (45) / €700 (85) owner's prices, New Year holiday price +€200 for 31 Dec 2026, 11 owner photos in public/images/houses/vinska-soba/ – only live after upload, pin from OSM, no owner phone, unpublished) written 14 Dec – not yet run. 0063 (Spa Maca description without the street name – texts name only the town/village; also fixed in 0053/0061) written 14 Dec – not yet run. 0064 (3 places close to houses with short "Šta je u blizini" lists: Devojački Bunar, Sotsko jezero, Lipovička šuma; owner-chosen Commons photos in public/images/places/ – only live after upload –, credits in PHOTO_CREDITS.md) written 14 Dec – not yet run. 0065 ("Pomoć za Barič": aid_places + aid_requests, owner_applications.source 'pomoc'; page /pomoc-baric = app/[locale]/help, lib/aid.ts (AID.active switches the strip on every page + homepage section), admin → Pomoć Barič) written 14 Dec – not yet run. 0066 (Sanduče clean start: owner_applications.archived_at set for all site+Meta rows – hidden from Sanduče, still in Prijave + Statistika –; trigger merge_repeat: same person on the site within 7 days = note + repeated_at/repeat_count, no new row, no 2nd push) run 14 Dec (checked: columns exist); next migration is 0083. 0068 (Pomoć Barič: requests on the site – aid_requests.area/wants_public/is_public/public_name/public_text, anon reads only approved ones without name/phone; admin can add a request taken by phone; Dijana's row is in 0068b_dijana_lokalno.sql, local only, never commit – it has her phone) written 14 Dec – not yet run (0065 has run, checked 14 Dec). 0067 (Spa Maca: 5 studios, 1 apartment for 3, 2 two-bedroom apartments as separate units, capacity 23; New Year 31 Dec holiday prices €100/€150/€250; pool up to 30 °C; billiards, darts, table football; pool party up to 20 €900; owner photo 21.jpg – only live after upload; needs 0061) written 14 Dec – not yet run. 0069 (Spa Maca: "Apartman za 3 osobe" is really "Apartman sa tri spavaće sobe" for 7, owner's prices €51/€85, New Year 31 Dec €342 + €85 for 30 Dec / 1 Jan so two nights = €427, house capacity 27; needs 0067) written 14 Dec – not yet run. 0070 (Vila TiM u Dolini Mira, Sukovo near Pirot: bed unit for 4 €100/€120 + winter holiday price €100 (1 Nov 2026–30 Apr 2027), three party-only units for up to 40 (day 13–20 h summer €300/€400, evening 17–24 h €400/€500, day winter €150/€200), sunday_weekend on, 3+ night prices in rules text; 28 owner photos in public/images/houses/vila-tim-dolina-mira/ – only live after upload; pin from the photos' GPS; no owner phone, unpublished; new destination "Pirot i Stara planina" (id pirot) with photo pirot.jpg + story, no places yet) written 17 Dec – not yet run. 0071 (DRAFT Seoski turizam Tošanić, Tripkova near Zlatibor: units Mala kuća 2, Drvena kuća 1 + 2 for 5, party-only Restoran za proslave 70 – ALL PRICES 0 until the owner sends them; pin at village centre; 20 owner photos in public/images/houses/tosanic-tripkova/ – only live after upload; no owner phone, unpublished) written 17 Dec – not yet run. 0072 (Zov Golije, Kuzmičevo on Golija near Odvraćenica: two apartments as units – ground floor for 7, upper floor for 5 – €69 each every night = owner's net €60 + 15 % (owner said "add your margin"); 24 owner photos from their Instagram in public/images/houses/zov-golije/ – only live after upload; pin at village centre, times 14/10 assumed, no owner phone, unpublished) written 20 Dec – not yet run. 0073 (8 places for the destination "Pirot i Stara planina": Manastir Sukovo, Pirotski grad, Manastir Temska, Zavojsko jezero, Midžor, Babin zub, Piljski vodopad, Rosomač; 8 owner-chosen Commons photos in public/images/places/ – only live after upload –, credits in PHOTO_CREDITS.md) written 20 Dec – not yet run. 0074 (admin → Praznici → "Pitajte vlasnike": holiday_owner_answers = asked/free/busy per holiday and house; prices and the offer work without it) written 21 Dec – not yet run. 0075 (Kuća za odmor Lipa, Lipovica near Barajevo: bed unit for 8 €250 weekdays / €500 Fri–Sat + party-only day hire 20 €450 / 30 €500, children's birthday Mon–Thu €350, stag/hen night up to 20 €550 – owner's prices from kucalipa.rs; 14 owner photos from their site in public/images/houses/kuca-za-odmor-lipa/ – only live after upload; pin at Lipovica centre, times 14/10 assumed, no pets, no owner phone, unpublished) written 21 Dec – not yet run. 0076 (Apartman kod gondole, centre of Zlatibor: apartment for 2, €50, min 2 nights, New Year 30 Dec–1 Jan 3 nights €450 as a holiday price €150 with min 3; 4 owner phone photos in public/images/houses/apartman-kod-gondole/ – only live after upload; pin approximate, times 14/10 assumed, no owner phone, unpublished) written 21 Dec – not yet run. 0077 (Harizma Lux, Banja Vrujci: two cabins for 4 as units, €40 every night, summer 15 Jun–14 Sep 2027 €60 as a holiday price per cabin, holidays €60–80 only in rules text, times 13/10, deposit 30 %; destination divcibare; 20 owner photos in public/images/houses/harizma-lux/ – only live after upload; pin at Banja Vrujci centre, no owner phone, unpublished) written 21 Dec – not yet run. 0078 (houses.one_offer = "Kuća se izdaje samo cela – gost bira jednu ponudu": the units are offers of one whole house; booking box radio buttons, server refuses 2+, search quotes single units, house page "Ponuda"; admin checkbox under Delovi objekta saved by a separate update – works before 0078; preview function redefined from 0057; on for Kuća za odmor Lipa) written 21 Dec – not yet run. 0079 (owner phone may be empty again – the 6–40 check refused drafts without a phone; Zov Golije €69 → €71 = net €60 ÷ 0.85) written 21 Dec – not yet run. 0080 (Divčibarski kutak, Divčibare: house for 8, €100 = Booking price for 6, 17 photos from Booking, no owner phone, unpublished; new destination "Loznica i Banja Koviljača" (id loznica) with photo loznica.jpg + story, no places yet) run (checked 23 Dec: destination exists). Its first version also added a draft of Planinske kuće Beserovac – taken out, a colleague adds that house. (Checked 23 Dec: 0078 has run.) 0081 (Villa Bella Kosmaj, Rogača: new house for 4, €120, 19 owner photos in public/images/houses/villa-bella-kosmaj/ – only live after upload; no owner phone, unpublished; and Vila Avramović: owner's prices are net → €59 / €48 / €36, half board €42, kitchenettes, pets, parties when the whole place is rented) written 23 Dec – not yet run. 0082 (23 places for destinations and houses with none or almost none: 9 for Loznica, plus Gornji Milanovac, Banja Vrujci, Novi Pazar, Ivanjica, Vrnjačka Banja, Ždrelo, Berkasovo; 20 Commons photos in public/images/places/ – only live after upload; also fills the 8 Pirot photos, since 0073 has run without them (checked 31 Dec)) written 31 Dec – not yet run. Net prices corrected in admin 21 Dec: Ruža vetrova 12 h weekdays €475, 6 h and birthday €355; Marković house €36 pp. Checked 14 Dec: houses.address is not readable with the public key, and no published house text names a street. 0055 (guide round 5: 36 places with owner-chosen photos for Homolje, Deliblatska peščara, Fruška Gora/Novi Sad, Vrnjačka Banja, Durmitor, Vlasina; credits in PHOTO_CREDITS.md) run 12 Dec. Old slugs redirect via `MERGED_DESTINATIONS` in lib/destinations.ts. **Rule from the owner: a new destination always gets a photo (free licence, credited) and a story at once; places too, or at least a to-do in LAUNCH_CHECKLIST.** Guide photos skip Vercel image resizing (`skipResize` in lib/images.ts) since the free plan ran out of resizes (402).** Tables of note:
`houses`, `house_units`, `house_price_tiers`, `house_photos`, `booking_requests` (with `details`,
`party_guests`), `reviews` (0013: token link per confirmed booking, approved before public), `owner_applications`, `rate_limits`, `destinations` (id = URL slug, fixed after
creation). **Address privacy:** the public site never reads `houses.address` (lib/data.ts reads named
`PUBLIC_HOUSE_COLUMNS`, never `*`); maps show the exact pin but no address, Google link or directions.
After 0023 the anon key has a column-level grant on `houses`: a new house column the public site reads
must be added to that grant.
Save function: `admin_save_house(jsonb)` – redefine it fully in any migration that adds
house/unit fields. Storage bucket: `house-photos`.

## Environment

`.env.local` (never committed): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY` + `VAPID_PRIVATE_KEY` + `PUSH_SECRET` (team app push, 0041), optional `ORS_API_KEY` (OpenRouteService, real travel times), optional `NEXT_PUBLIC_SITE_URL` (default https://vikendly.com).
The same must exist in Vercel. Template: `.env.example`.

## How to check work (do all before saying "done")

1. `npx tsc --noEmit`
2. `npx jest` (90 tests at last count; add tests for new price/booking rules in `__tests__/`)
3. `npx next build --experimental-build-mode compile`
4. Browser: preview server `vikendly` from `.claude/launch.json` (port 3000). Check desktop (1280×800)
   **and phone (375×812)**, Serbian and English, no sideways scroll
   (`document.documentElement.scrollWidth === innerWidth`). Reset the viewport afterwards.

## Known traps (learned the hard way)

- **Shell quoting on Windows breaks regexes and `\n`** in inline `node -e`/`sed` edits (backslashes
  vanish; `\|` became alternation and wrote into the wrong place). Use the Edit/Write tools, or put
  edit scripts in the scratchpad as `.cjs` files. Re-read the result. Files may have CRLF endings.
- A `'use client'` file can't export plain values to server components (they become client
  references) – shared constants/types go in a normal module (e.g. `lib/search.ts`).
- next-intl sends only the namespaces listed in `lib/client-messages.ts` to the browser. A new
  `useTranslations('x')` in a `'use client'` component needs `'x'` added there (test checks paths).
  Check texts in the rendered DOM. ICU plurals: Serbian needs `one/few/other`.
- When the preview pane is hidden or tiny: `requestAnimationFrame` doesn't run, so Suspense sections
  (the booking box) don't hydrate and view transitions stall – show the pane (`show_pane preview`),
  and use DOM checks instead of screenshots if the pane is very small.
- `proxy.ts` matcher must keep skipping files with a dot and `apple-icon`.
- `next/image`: **all pictures are sent as they are** (`images.unoptimized: true` in `next.config.mjs`, 9 Dec 2026):
  Vercel's free plan ran out of image resizes and new photos failed with 402. Keep photos web-sized (~1600 px,
  under ~1 MB). On Vercel Pro, remove that line to get resizing back (`isVector`/`skipResize` in `lib/images.ts` stay).
- To preview a feature that needs DB data that doesn't exist yet, a temporary override in
  `lib/data.ts` marked `// TEMP-PREVIEW` is OK – **remove it and re-run checks before finishing**
  (watch for a lost trailing comma).
- Dev server logs keep old errors; reload the page and read fresh output before chasing them.

## Next session – start here

1. Open `LAUNCH_CHECKLIST.md` → "Open – to do next".
2. Ask the owner which items they want, and collect any content listed under "Needs content or a
   decision" (About us text, Instagram, commission %, legal entity).
3. All code items from the review are done (13 Nov 2026). Check that 0013 ran. Admin pages
   (applications, WhatsApp/Viber, "kuća iz prijave", review links, Ocene) were not yet seen in the
   browser: the owner must log in in the preview first.
4. After each group: run the checks above, update `LAUNCH_CHECKLIST.md` (move items to "Done" by
   editing the rows directly), then offer "save and upload".
