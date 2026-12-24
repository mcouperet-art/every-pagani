/* The cars on the page, and what can be worked out from them. */
import '../../listings.js';
import { parseListings } from './parse-listings.js';

export const listings = window.LISTINGS;
export const cars = parseListings(listings);

export const families = ['Zonda', 'Huayra', 'Utopia'];
export const countries = [...new Set(cars.map((car) => car.country).filter(Boolean))].sort();

export const countFamily = (family) => cars.filter((car) => car.family === family).length;
export const countVersion = (version) => cars.filter((car) => car.version === version).length;
