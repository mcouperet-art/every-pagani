/* What the visitor is searching for, and the cars that match. */
import { cars } from '../data/cars.js';
import { hasChanged } from '../data/visits.js';
import { readJson, readText, writeJson, writeText } from '../lib/storage.js';
import { findCars } from './find-cars.js';

const SAVED_KEY = 'pagani-saved';
const KILOMETRES_KEY = 'pagani-km';

const defaults = {
  search: '',
  family: 'All',
  version: '',
  country: '',
  sort: 'price-down',
  onlyPriced: false,
  onlySaved: false,
  onlyChanged: false,
  showAll: false,
};

export const filters = { ...defaults };
export const resetFilters = (chosen) => Object.assign(filters, defaults, chosen);

const stored = readJson(SAVED_KEY, []);
const savedUrls = new Set(Array.isArray(stored) ? stored : []);
export const savedCount = () => savedUrls.size;
export const isSaved = (car) => savedUrls.has(car.url);

/** Saves a car or removes it, and says whether it is saved now. */
export const toggleSaved = (car) => {
  if (!savedUrls.delete(car.url)) savedUrls.add(car.url);
  writeJson(SAVED_KEY, [...savedUrls]);
  return isSaved(car);
};

let kilometres = readText(KILOMETRES_KEY) === '1';
export const usesKilometres = () => kilometres;
export const toggleKilometres = () => {
  kilometres = !kilometres;
  writeText(KILOMETRES_KEY, kilometres ? '1' : '0');
};

export const matchingCars = () => findCars(cars, filters, { isSaved, hasChanged });
