import { formatMillions, formatPrice } from './currency.js';

const KM_PER_MILE = 1.609344;

const formatDate = (isoDate, options) =>
  new Date(`${isoDate}T12:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });

/** 23 December 2026 */
export const longDate = (isoDate) =>
  formatDate(isoDate, { day: 'numeric', month: 'long', year: 'numeric' });

/** 23 December */
export const shortDate = (isoDate) => formatDate(isoDate, { day: 'numeric', month: 'long' });

export const formatDistance = (miles, inKilometres) => {
  if (miles === null) return 'Mileage not shown';
  const distance = inKilometres ? Math.round(miles * KM_PER_MILE) : miles;
  return `${distance.toLocaleString('en-US')} ${inKilometres ? 'km' : 'mi'}`;
};

/** "1 car", "97 cars" */
export const countOf = (count, noun) => `${count} ${noun}${count === 1 ? '' : 's'}`;

export const carTitle = (car) => (car.year ? `${car.year} ${car.name}` : car.name);

const withoutPrice = (car) => (car.source === 'M' ? 'At auction' : 'On request');
export const fullPrice = (car) => (car.price ? formatPrice(car.price) : withoutPrice(car));
export const briefPrice = (car) => (car.price ? formatMillions(car.price) : withoutPrice(car));
