// Destinations live in the database in en, ar, fr and es. This module adds what
// the database does not hold: the credit of the photos stored in public/destinations.
import { DEST_PHOTOS } from './dest-photos.js';

/** Copy of a destinations row, with the photo credit its licence requires. */
export function localizeDest(d) {
  if (!d || !d.slug) return d;
  const photo = DEST_PHOTOS[d.slug];
  return photo && photo.src === d.image_url ? { ...d, image_credit: photo } : d;
}

/** "Egypt" instead of "Egypt, Egypt" when the destination is the country itself. */
export function destTitle(name, country, guide, lang) {
  const place = country && country !== name ? `${name}${lang === 'ar' ? '،' : ','} ${country}` : name;
  return `${place} — ${guide}`;
}
