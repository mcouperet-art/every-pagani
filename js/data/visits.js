/* What changed since this browser last opened the page. */
import { readJson, writeJson } from '../lib/storage.js';
import { cars } from './cars.js';

const STORAGE_KEY = 'pagani-known';

/** @type {Record<string, number> | null} the price of every car at the last visit, by link */
const lastVisit = readJson(STORAGE_KEY, null);
writeJson(STORAGE_KEY, Object.fromEntries(cars.map((car) => [car.url, car.price])));

export const isNew = (car) => lastVisit !== null && !Object.hasOwn(lastVisit, car.url);

/** The price at the last visit if it was different, otherwise 0. */
export const previousPrice = (car) => {
  const before = lastVisit?.[car.url];
  return before && car.price && before !== car.price ? before : 0;
};

export const hasChanged = (car) => isNew(car) || previousPrice(car) > 0;
export const changedCount = cars.filter(hasChanged).length;
