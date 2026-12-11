# Plan: Vikendly Tim – admin "aplikacija" na telefonu

Dogovoreno 11. dec 2026: kolega ima iPhone, vlasnik Android; Telegram ostaje kao rezerva; Meta je već
povezana; u Fazi 3 ne treba „ja sam ovde“ pin; Faza 4 = što veća statistika. **Faza 1 napravljena 11. dec.**

## Ideja u jednoj rečenici

Admin deo sajta postaje **aplikacija na telefonu** (instalira se sa sajta na početni ekran, bez
App Store-a), sa **obaveštenjima**, jednim **zajedničkim sandučetom** za sve koji se jave
(sajt + Meta reklame), bez duplih poruka, i sa lakšim pravljenjem kuća sa telefona.

## Kako "samo nas dvojica" radi

- Tehnički je to PWA (sajt koji se ponaša kao aplikacija): ikonica na početnom ekranu, otvara se preko
  celog ekrana, šalje obaveštenja (push).
- Niko drugi ne može da je koristi: pre ulaska je prijava, a pustimo samo naloge iz tabele `admins`
  (već tako radi). Stranica se ne pojavljuje na Guglu.
- Android: radi odmah (Chrome → "Instaliraj aplikaciju").
  iPhone: radi od iOS 16.4, ali **samo kad se doda na početni ekran** (Safari → Podeli → "Dodaj na
  početni ekran"); tek tada stižu obaveštenja.

## Faze

### Faza 1 – Sanduče + obaveštenja (najveća korist, radimo prvo)

1. **Aplikacija na telefonu**: ikonica, ime "Vikendly Tim", donji meni na telefonu
   (Sanduče · Kuće · Dodaj · Još), veća dugmad, sve jednom rukom.
2. **Push obaveštenja** na oba telefona: novi upit za kuću, nova prijava vlasnika, nova ocena,
   podsetnik "pozovi ponovo". Klik na obaveštenje otvara baš tog čoveka.
   Telegram ostaje kao rezerva (može da se isključi kasnije).
3. **Jedno sanduče** umesto odvojenih "Upiti" i "Prijave": svaki čovek je jedna kartica
   (ime, telefon, šta traži, odakle je došao: sajt / Meta reklama).
   - Statusi: Novo → Zvali smo → Čeka odgovor vlasnika → Potvrđeno / Odustao.
   - **Ko je na tome** (ti ili kolega) – da se ne zovete obojica istog čoveka.
   - **Beleške** posle razgovora i **podsetnik** ("pozovi sutra u 10") koji stiže kao obaveštenje.
   - Dugmad: Pozovi · WhatsApp · Viber · SMS, sa već spremljenim tekstom.
   - Filteri: "Moje", "Niko ne radi", "Danas zvati", "Zakasnelo".
4. **Bez duplih**: ako se isti broj telefona (ili email) javi ponovo – preko sajta ili preko reklame –
   ne pravi se nova kartica, nego se doda u istu ("javio se ponovo, i preko reklame").
   Obaveštenje stiže samo prvi put; za ponovno javljanje samo tiha oznaka na kartici.
   Brojevi se porede posle sređivanja (`064 123 4567` = `+381641234567`).

### Faza 2 – Meta (Facebook/Instagram) lead reklame automatski

- Kad neko popuni formular u reklami, Meta javi našem sajtu (webhook), sajt preuzme ime/telefon/
  odgovore i ubaci u isto sanduče → obaveštenje, sa istim pravilom protiv duplih.
- Oznaka na kartici: koja reklama / koji formular ("Vlasnici – kampanja 3").
- **Šta treba od vas**: pristup Facebook stranici i Business Manageru kao admin; napravimo
  "Meta aplikaciju" (besplatno, 10–15 min zajedno) koja ima dozvolu da čita lidove samo sa naše stranice.
  Meta ponekad traži proveru firme/aplikacije – ako zapne, privremeno rešenje je Zapier/Make
  (plaćen, prosleđuje lidove nama) dok se provera ne završi.
- Lidovi koji su stigli pre ovoga: jednokratni uvoz iz CSV fajla iz Meta-e.

### Faza 3 – Kuće sa telefona

- **Prijava vlasnika → kuća** u par koraka (vodič korak po korak: osnovno, cene, šta kuća ima,
  slike, pin na mapi), sa čuvanjem nacrta usput.
- **Slike direktno iz kamere/galerije**: telefon ih sam smanji (~1600 px) pre slanja, prevlačenje za
  redosled, izbor naslovne.
- Lista "šta fali" za svaku kuću (već postoji ocena popunjenosti) kao spisak za obilazak.

### Faza 4 – Statistika (što više brojki)

- Prijave vlasnika: koliko po nedelji/mesecu, odakle (sajt / Meta reklama / koja kampanja), koliko je
  obiđeno i objavljeno, koliko dana od prijave do objave.
- Upiti gostiju: koliko po danu/nedelji/mesecu, koliko potvrđeno/odbijeno, procenat potvrde,
  vrednost potvrđenih (i provizija), koliko brzo smo se javili.
- Po kući: upiti, potvrde, zarada, ocene; po destinaciji; po mesecu dolaska; veličina grupe; žurke.
- Po članu tima: ko je koliko ljudi vodio i potvrdio.
- Jutarnji pregled u 9h: "danas zvati 4, novih 2".
- Gotovi tekstovi poruka (šabloni) koje oba koristite.

## Tehnički (za Claude)

- PWA: `app/admin/manifest` (scope `/admin`), service worker samo za push i otvaranje kartice.
- Push: Web Push + VAPID ključevi (env `VAPID_PUBLIC_KEY`/`VAPID_PRIVATE_KEY`), biblioteka `web-push`,
  tabela `push_subscriptions` (admin, endpoint, ključevi, uređaj). Slanje iz `lib/actions.ts` pored Telegrama.
- Sanduče: tabela `contacts` (normalizovan telefon, email, ime) + `contact_events` (upit, prijava,
  Meta lid, beleška, poziv) + `assigned_to`, `next_call_at`. Postojeće `booking_requests` i
  `owner_applications` ostaju, samo se vežu za `contacts` (migracija popuni stare).
- Meta: ruta `app/api/meta/leads/route.ts` (provera potpisa `X-Hub-Signature-256`, verify token),
  Graph API `/{leadgen_id}` sa tokenom stranice (env, samo server). Tabela `meta_leads` (sirovi podaci).
- Podsetnici: Vercel Cron svakih 15 min šalje push za `next_call_at`.

## Pitanja za vlasnika pre početka

1. Ko ste "vas dvojica" – da li i kolega već ima admin nalog? iPhone ili Android?
2. Meta lead formulari – za vlasnike kuća, za goste, ili oboje? Imate li admin pristup stranici i
   Business Manageru?
3. Telegram – zadržati kao rezervu ili ugasiti kad proradi push?
4. Krećemo od Faze 1?
