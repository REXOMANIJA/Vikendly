import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['sr', 'en'],
  defaultLocale: 'sr',
  // Serbian has no prefix (vikendly.com, vikendly.com/kuce/…); English lives under /en.
  // Old /sr/… links redirect to the same page without /sr.
  localePrefix: 'as-needed',
  // Everyone starts on the Serbian site, whatever their browser language;
  // the SR / EN switch in the header moves to English
  localeDetection: false,
  // Internal route (folder name) → URL shown to visitors in each language.
  // Always link with the internal name, e.g. { pathname: '/houses/[slug]', params: { slug } }.
  pathnames: {
    '/': '/',
    // Old /sr/search links redirect to /pretraga (next.config.mjs)
    '/search': {
      sr: '/pretraga',
      en: '/search',
    },
    '/destinations': {
      sr: '/destinacije',
      en: '/destinations',
    },
    // Destination guide: story, places worth seeing, houses (migration 0032)
    '/destinations/[slug]': {
      sr: '/destinacije/[slug]',
      en: '/destinations/[slug]',
    },
    // One place of the guide (viewpoint, river, trail…) with the houses near it
    '/places/[slug]': {
      sr: '/mesta/[slug]',
      en: '/places/[slug]',
    },
    '/houses/[slug]': {
      sr: '/kuce/[slug]',
      en: '/houses/[slug]',
    },
    // Holiday offer (admin → Praznici)
    '/holidays/[slug]': {
      sr: '/praznici/[slug]',
      en: '/holidays/[slug]',
    },
    // Free places to stay for families from Barič (lib/aid.ts, migration 0065)
    '/help': {
      sr: '/pomoc-baric',
      en: '/help-baric',
    },
    '/owners': {
      sr: '/za-vlasnike',
      en: '/for-owners',
    },
    '/contact': {
      sr: '/kontakt',
      en: '/contact',
    },
    '/faq': {
      sr: '/cesta-pitanja',
      en: '/faq',
    },
    '/saved': {
      sr: '/sacuvane',
      en: '/saved',
    },
    // Private review link a guest gets after a confirmed stay (not in the sitemap)
    '/review/[token]': {
      sr: '/ocena/[token]',
      en: '/review/[token]',
    },
    // Private preview of a house, also before it is published (admin → house → "Link za pregled")
    '/preview/[token]': {
      sr: '/pregled/[token]',
      en: '/preview/[token]',
    },
    '/terms': {
      sr: '/uslovi-koriscenja',
      en: '/terms',
    },
    '/privacy': {
      sr: '/privatnost',
      en: '/privacy',
    },
  },
});

export const locales = routing.locales;
export type Locale = (typeof routing.locales)[number];
