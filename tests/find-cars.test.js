import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseListings } from '../js/data/parse-listings.js';
import { findCars, UNKNOWN_COUNTRY } from '../js/sections/find-cars.js';

const cars = parseListings({
  rows: [
    '2019|Huayra Roadster|400|31|Germany|a|L',
    '2024|Utopia||150|United States|b|L||Miller Motorcars|',
    '2010|Zonda F|900||Italy|c|C',
    '2022|Utopia|100|0||d|L',
  ].join('\n'),
  prices: {},
});
const everything = {
  search: '',
  family: 'All',
  version: '',
  country: '',
  sort: 'price-down',
  onlyPriced: false,
  onlySaved: false,
  onlyChanged: false,
};
const checks = { isSaved: (car) => car.index === 1, hasChanged: (car) => car.index === 2 };
const find = (chosen) =>
  findCars(cars, { ...everything, ...chosen }, checks).map((car) => car.index);

test('sorting puts cars without the value last, both ways', () => {
  assert.deepEqual(find({ sort: 'price-down' }), [2, 0, 3, 1]);
  assert.deepEqual(find({ sort: 'price-up' }), [3, 0, 2, 1]);
  assert.deepEqual(find({ sort: 'miles-up' }), [3, 0, 1, 2]);
  assert.deepEqual(find({ sort: 'miles-down' }), [1, 0, 3, 2]);
  assert.deepEqual(find({ sort: 'year-down' }), [1, 3, 0, 2]);
});

test('search needs every word, in any field and any case', () => {
  assert.deepEqual(find({ search: 'MILLER utopia' }), [1]);
  assert.deepEqual(find({ search: 'classic driver' }), [2]);
  assert.deepEqual(find({ search: 'miller zonda' }), []);
});

test('filters combine', () => {
  assert.deepEqual(find({ family: 'Utopia' }), [3, 1]);
  assert.deepEqual(find({ family: 'Utopia', onlyPriced: true }), [3]);
  assert.deepEqual(find({ version: 'Zonda F' }), [2]);
  assert.deepEqual(find({ country: 'Germany' }), [0]);
  assert.deepEqual(find({ country: UNKNOWN_COUNTRY }), [3]);
  assert.deepEqual(find({ onlySaved: true }), [1]);
  assert.deepEqual(find({ onlyChanged: true }), [2]);
});
