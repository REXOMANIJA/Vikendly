/**
 * Credits for destination photos that need attribution (CC BY / CC BY-SA from Wikimedia Commons).
 * Keyed by the image path saved in `destinations.image_url`. Unsplash photos need none.
 * Full list with links: PHOTO_CREDITS.md.
 */
export const destinationPhotoCredits: Record<string, string> = {
  '/images/destinations/novi-sad.jpg': 'BojanPavlukovic, CC BY-SA 4.0, Wikimedia Commons',
  '/images/destinations/valjevo.jpg': 'Thruserbia, CC BY-SA 4.0, Wikimedia Commons',
  '/images/destinations/vrnjacka-banja.jpg': 'Ванилица, CC BY-SA 4.0, Wikimedia Commons',
  '/images/destinations/golija.jpg': 'Marko Randjic, CC BY-SA 4.0, Wikimedia Commons',
};

export function destinationPhotoCredit(imageUrl: string | undefined | null): string | undefined {
  return imageUrl ? destinationPhotoCredits[imageUrl] : undefined;
}
