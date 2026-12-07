/**
 * Drawings (.svg) are sent as they are; photos go through Next.js image resizing,
 * which serves each visitor a version sized for their screen (phones get small files).
 */
export const isVector = (src: string) => /\.svg($|\?)/i.test(src);

/**
 * Pictures sent as they are, without Vercel's resizing: drawings, and the guide's place photos
 * (`/images/places/`, all already small, under 600 KB). Vercel's free plan resizes only a limited
 * number of new pictures a month; when that runs out, new photos fail with 402 (Dec 2026).
 */
export const skipResize = (src: string) => isVector(src) || src.startsWith('/images/places/');
