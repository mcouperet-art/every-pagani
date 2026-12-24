/* Turns the plain rows of listings.js into car objects. No page needed, so it is easy to test. */
import { photos } from './photos.js';
import { versions } from './versions.js';

/** Where each listing was found. The letter is what listings.js uses. */
export const sources = {
  L: { name: 'LuxuryPulse', url: (path) => `https://luxurypulse.com/en/car/${path}/` },
  C: {
    name: 'Classic Driver',
    url: (path) => `https://www.classicdriver.com/en/car/pagani/${path}`,
  },
  D: {
    name: 'duPont Registry',
    url: (path) => `https://www.dupontregistry.com/car/pagani/huayra/${path}`,
  },
  M: { name: 'Mecum', url: (path) => path },
  P: { name: 'Prestige Imports', url: (path) => path },
};

/** One-off cars we have photos of, and cars whose shape needs a particular photo. */
const SPECIAL_PHOTOS = [
  { pattern: /Nero/, photos: ['nero', 'nx4', 'nx1', 'nx2', 'nx3'] },
  { pattern: /Clubsport/, photos: ['zf', 'zfcs'] },
];

/** Starts the studio photos at a different one for each car, so neighbours do not look the same. */
const choosePhotos = (name, version, position) => {
  const special = SPECIAL_PHOTOS.find(({ pattern }) => pattern.test(name));
  if (special) return special.photos;
  const studio = version.photos.filter((id) => photos[id].studio);
  const others = version.photos.filter((id) => !photos[id].studio);
  const start = position % studio.length;
  return [...studio.slice(start), ...studio.slice(0, start), ...others];
};

const numberOr = (text, fallback) => (text ? Number(text) : fallback);

/**
 * @typedef {object} Car
 * @property {number} index position in the list, used to point at a car from the page
 * @property {number} year 0 when unknown
 * @property {string} name
 * @property {import('./versions.js').Version} version
 * @property {string} family Zonda, Huayra or Utopia
 * @property {string[]} photos photo ids, studio cut-outs first
 * @property {number} price in US dollars, 0 when the seller does not name one
 * @property {number | null} miles
 * @property {string} country empty when unknown
 * @property {string} url
 * @property {keyof typeof sources} source
 * @property {string} added ISO date, empty for cars on the first list
 * @property {[date: string, price: number][]} priceHistory oldest first
 * @property {string} seller
 * @property {string} note
 * @property {boolean} isExactCar true when the photos show this very car
 */

/** @returns {Car[]} */
export const parseListings = ({ rows, prices }) => {
  const seenPerVersion = new Map();

  return rows
    .trim()
    .split('\n')
    .map((row, index) => {
      const [year, name, price, miles, country, link, source, added, seller, note] = row.split('|');
      const version = versions.find(({ pattern }) => pattern.test(name));
      if (!version) throw new Error(`listings.js line ${index + 1}: no version matches "${name}"`);
      if (!Object.hasOwn(sources, source ?? '')) {
        throw new Error(`listings.js line ${index + 1}: unknown source "${source}"`);
      }

      const position = seenPerVersion.get(version) ?? 0;
      seenPerVersion.set(version, position + 1);

      return {
        index,
        year: numberOr(year, 0),
        name,
        version,
        family: version.family,
        photos: choosePhotos(name, version, position),
        price: numberOr(price, 0),
        miles: numberOr(miles, null),
        country: country ?? '',
        url: link.startsWith('http') ? link : sources[source].url(link),
        source,
        added: added ?? '',
        priceHistory: prices[link] ?? [],
        seller: seller ?? '',
        note: note ?? '',
        isExactCar: /Zonda Nero/.test(name),
      };
    });
};
