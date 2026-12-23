/**
 * Credits for destination photos that need attribution (CC BY / CC BY-SA from Wikimedia Commons).
 * Keyed by the image path saved in `destinations.image_url`. Unsplash photos need none.
 * Full list with links: PHOTO_CREDITS.md.
 */
export const destinationPhotoCredits: Record<string, string> = {
  '/images/destinations/vrnjacka-banja.jpg': 'Ванилица, CC BY-SA 4.0, Wikimedia Commons',
  '/images/destinations/golija.jpg': 'Marko Randjic, CC BY-SA 4.0, Wikimedia Commons',
  '/images/destinations/cacak.jpg': 'Svjetlopis, CC BY-SA 4.0, Wikimedia Commons',
  '/images/destinations/vlasina.jpg': 'Jenny Poole, CC BY 2.0, Wikimedia Commons',
  '/images/destinations/homolje.jpg': 'Тајга, CC BY-SA 3.0, Wikimedia Commons',
  '/images/destinations/deliblatska-pescara.jpg': 'Milena Arsenic, CC BY-SA 4.0, Wikimedia Commons',
  '/images/destinations/pirot.jpg': 'Marko.vl, CC BY-SA 4.0, Wikimedia Commons',
  '/images/destinations/loznica.jpg': 'Rasevic, CC BY-SA 3.0, Wikimedia Commons',
};

export function destinationPhotoCredit(imageUrl: string | undefined | null): string | undefined {
  return imageUrl ? destinationPhotoCredits[imageUrl] : undefined;
}
