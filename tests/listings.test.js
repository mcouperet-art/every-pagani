import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { parseListings, sources } from '../js/data/parse-listings.js';
import { photos } from '../js/data/photos.js';
import { versions } from '../js/data/versions.js';

globalThis.window = globalThis;
await import('../listings.js');
const { LISTINGS: listings } = globalThis;
const cars = parseListings(listings);

test('every row of listings.js becomes a valid car', () => {
  assert.equal(cars.length, listings.rows.trim().split('\n').length);
  for (const car of cars) {
    assert.ok(car.name, `car ${car.index} has no name`);
    assert.ok(URL.canParse(car.url), `${car.name}: bad link ${car.url}`);
    assert.ok(Number.isInteger(car.price) && car.price >= 0, `${car.name}: bad price`);
    assert.ok(car.miles === null || car.miles >= 0, `${car.name}: bad mileage`);
    assert.ok(Object.hasOwn(sources, car.source), `${car.name}: bad source`);
    assert.ok(car.photos.length > 0, `${car.name}: no photo`);
  }
});

test('the price history ends with the price on the page', () => {
  for (const car of cars.filter(({ priceHistory }) => priceHistory.length)) {
    assert.equal(car.priceHistory.at(-1)[1], car.price, `${car.year} ${car.name}`);
  }
});

test('every price history belongs to a car on the list', () => {
  const links = new Set(listings.rows.split('\n').map((row) => row.split('|')[5]));
  for (const link of Object.keys(listings.prices)) assert.ok(links.has(link), link);
});

test('zero miles is kept apart from unknown miles', () => {
  const rows = '2024|Utopia|100|0|Italy|a|L\n2024|Utopia|||Italy|b|L';
  const [unused, unknown] = parseListings({ rows, prices: {} });
  assert.equal(unused.miles, 0);
  assert.equal(unknown.miles, null);
});

test('a mistake in listings.js is reported with its line', () => {
  const parse = (rows) => () => parseListings({ rows, prices: {} });
  assert.throws(parse('2024|Utopia||||a|L\n2024|Ferrari||||b|L'), /line 2: no version/);
  assert.throws(parse('2024|Utopia||||a|Z'), /line 1: unknown source "Z"/);
});

test('specific versions win over general ones', () => {
  const versionOf = (name) =>
    parseListings({ rows: `2020|${name}||||a|L`, prices: {} })[0].version.name;
  assert.equal(versionOf('Huayra Roadster BC'), 'Huayra Roadster BC');
  assert.equal(versionOf('Huayra Roadster'), 'Huayra Roadster');
  assert.equal(versionOf('Huayra Tempesta'), 'Huayra Tempesta');
  assert.equal(versionOf('Huayra'), 'Huayra');
  assert.equal(versionOf('Zonda Riviera'), 'Zonda 760');
});

test('every photo exists in both sizes', () => {
  const folders = (photo) => (photo.studio ? ['img', 'c'] : ['img']);
  for (const [id, photo] of Object.entries(photos)) {
    for (const folder of folders(photo)) {
      for (const size of ['', '-s']) {
        const path = `${folder}/${id}${size}.webp`;
        assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), `missing ${path}`);
      }
    }
  }
  for (const { name, photos: ids } of versions) {
    assert.ok(photos[ids[0]]?.studio, `${name}: the first photo needs a studio cut-out`);
  }
});
