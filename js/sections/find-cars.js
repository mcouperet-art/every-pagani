/* Search and sorting. Pure functions, covered by tests/find-cars.test.js. */
import { sources } from '../data/parse-listings.js';

/** The country filter's value for cars whose country is not shown. */
export const UNKNOWN_COUNTRY = '?';

const isUnknown = {
  price: (car) => !car.price,
  year: (car) => !car.year,
  miles: (car) => car.miles === null,
};

const searchText = (car) =>
  [car.year, car.name, car.family, car.country, car.seller, car.note, sources[car.source].name]
    .join(' ')
    .toLowerCase();

/** Compares by one field. Cars that lack it always go last, whichever way the list runs. */
const compareBy = (sort) => {
  const [field, direction] = sort.split('-');
  const sign = direction === 'up' ? 1 : -1;
  return (a, b) => {
    const missing = isUnknown[field](a) - isUnknown[field](b);
    if (missing) return missing;
    const difference = isUnknown[field](a) ? 0 : (a[field] - b[field]) * sign;
    return difference || b.year - a.year;
  };
};

/**
 * @param {import('../data/parse-listings.js').Car[]} cars
 * @param {object} filters see `defaults` in browse-state.js
 * @param {{ isSaved: (car) => boolean, hasChanged: (car) => boolean }} checks
 */
export const findCars = (cars, filters, { isSaved, hasChanged }) => {
  const words = filters.search.toLowerCase().split(/\s+/).filter(Boolean);
  const country = filters.country === UNKNOWN_COUNTRY ? '' : filters.country;

  return cars
    .filter(
      (car) =>
        (filters.family === 'All' || car.family === filters.family) &&
        (!filters.version || car.version.name === filters.version) &&
        (!filters.country || car.country === country) &&
        (!filters.onlyPriced || car.price > 0) &&
        (!filters.onlyChanged || hasChanged(car)) &&
        (!filters.onlySaved || isSaved(car)) &&
        words.every((word) => searchText(car).includes(word)),
    )
    .sort(compareBy(filters.sort));
};
