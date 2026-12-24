/* The list of cars: search, filters, saved cars and the cards. */
import { cars, countries, families } from '../data/cars.js';
import { changedCount, isNew, previousPrice } from '../data/visits.js';
import { onCurrency } from '../lib/currency.js';
import { byId, reducedMotion, scrollToElement } from '../lib/dom.js';
import { briefPrice, carTitle, countOf, formatDistance, shortDate } from '../lib/format.js';
import { html, setHtml } from '../lib/html.js';
import { cutoutUrl, tintOf } from '../lib/pictures.js';
import { reveal } from '../lib/reveal.js';
import {
  filters,
  isSaved,
  matchingCars,
  resetFilters,
  savedCount,
  toggleKilometres,
  toggleSaved,
  usesKilometres,
} from './browse-state.js';
import { openCar } from './car-dialog.js';
import { UNKNOWN_COUNTRY } from './find-cars.js';

const FIRST_PAGE = 12;
const CARDS_PER_WAVE = 4;

const search = byId('search');
const country = byId('country');
const sort = byId('sort');
const filterBar = byId('filters');
const grid = byId('car-grid');
const showMore = byId('show-more');

const bookmark = html`<svg viewBox="0 0 24 24" aria-hidden="true">
  <path d="M6 3.5h12v17l-6-4.6-6 4.6z" />
</svg>`;

const badgeText = (car) => {
  if (car.isExactCar) return 'This exact car';
  if (isNew(car)) return 'New';
  const before = previousPrice(car);
  if (!before) return '';
  return car.price < before ? 'Price cut' : 'Price up';
};

const cardDetails = (car) =>
  [
    car.country || 'Country not shown',
    car.miles === null ? 'mileage not shown' : formatDistance(car.miles, usesKilometres()),
    car.added && `added ${shortDate(car.added)}`,
  ]
    .filter(Boolean)
    .join(', ');

const card = (car) => {
  const [photo] = car.photos;
  const badge = badgeText(car);
  const alt = car.isExactCar ? 'This Pagani Zonda Nero' : `Example of a Pagani ${car.version.name}`;
  return html`<li>
    <button class="car-open" data-open="${car.index}">
      <figure class="studio" style="--tint:${tintOf(photo)}" data-cursor="Open">
        <img
          class="cutout"
          src="${cutoutUrl(photo, { small: true })}"
          alt="${alt}"
          loading="lazy"
        />
        ${badge && html`<span class="badge">${badge}</span>`}
      </figure>
      <h3><span>${carTitle(car)}</span><b>${briefPrice(car)}</b></h3>
      <p>${cardDetails(car)}</p>
    </button>
    <button
      class="save-button"
      data-save="${car.index}"
      aria-pressed="${isSaved(car)}"
      aria-label="Save ${carTitle(car)}"
    >
      ${bookmark}
    </button>
  </li>`;
};

const emptyMessage = () =>
  html`<li class="empty is-on">
    ${
      filters.onlySaved && !savedCount()
        ? 'Nothing saved yet. Tap the bookmark on a car to keep it here.'
        : 'No car matches those filters.'
    }
  </li>`;

/** What each filter button does. The key is the button's data-filter value. */
const actions = {
  ...Object.fromEntries(
    ['All', ...families].map((family) => [
      family,
      () => Object.assign(filters, { family, version: '' }),
    ]),
  ),
  version: () => (filters.version = ''),
  priced: () => (filters.onlyPriced = !filters.onlyPriced),
  saved: () => (filters.onlySaved = !filters.onlySaved),
  changed: () => (filters.onlyChanged = !filters.onlyChanged),
  kilometres: toggleKilometres,
};

const savedLabel = () => `Saved ${savedCount() || ''}`.trim();

const drawFilters = (matchCount) => {
  const chip = (key, label, isPressed) =>
    html`<button data-filter="${key}" aria-pressed="${isPressed}">${label}</button> `;
  setHtml(filterBar, [
    ...['All', ...families].map((family) =>
      chip(family, family, filters.family === family && !filters.version),
    ),
    filters.version && chip('version', `${filters.version} ×`, true),
    chip('priced', 'Price shown', filters.onlyPriced),
    chip('saved', savedLabel(), filters.onlySaved),
    changedCount > 0 &&
      chip('changed', `New since your last visit ${changedCount}`, filters.onlyChanged),
    chip('kilometres', 'Show km', usesKilometres()),
    html`<span aria-live="polite">${countOf(matchCount, 'car')}</span>`,
  ]);
};

/** @param {{ animate?: boolean }} [options] */
const draw = ({ animate = false } = {}) => {
  const matches = matchingCars();
  const visible = filters.showAll ? matches : matches.slice(0, FIRST_PAGE);
  const canAnimate = animate && !reducedMotion;

  if (search.value !== filters.search) search.value = filters.search;
  country.value = filters.country;
  sort.value = filters.sort;
  drawFilters(matches.length);

  setHtml(grid, visible.length ? visible.map(card) : emptyMessage());
  grid.classList.toggle('reveal-cards', canAnimate);
  if (canAnimate) {
    [...grid.children].forEach((item, index) => {
      item.style.setProperty('--delay', `${(index % CARDS_PER_WAVE) * 0.08}s`);
      reveal(item);
    });
  }

  showMore.style.display = visible.length < matches.length ? '' : 'none';
  showMore.textContent = `Show all ${countOf(matches.length, 'car')}`;
};

/** Clears the filters, applies the given ones and scrolls to the list. */
export const showCars = (chosen) => {
  resetFilters(chosen);
  draw({ animate: true });
  scrollToElement(byId('cars'));
};

const onFilterClick = (event) => {
  const key = event.target.closest('button')?.dataset.filter;
  if (!key) return;
  actions[key]();
  draw({ animate: key !== 'kilometres' });
  // The buttons were just replaced, so give keyboard users their place back.
  filterBar.querySelector(`[data-filter="${key}"]`)?.focus({ preventScroll: true });
};

const onGridClick = (event) => {
  const saveButton = event.target.closest('[data-save]');
  if (saveButton) {
    const saved = toggleSaved(cars[saveButton.dataset.save]);
    if (filters.onlySaved) return draw();
    saveButton.setAttribute('aria-pressed', saved);
    filterBar.querySelector('[data-filter="saved"]').textContent = savedLabel();
    return;
  }
  const openButton = event.target.closest('[data-open]');
  if (openButton) openCar(Number(openButton.dataset.open));
};

export const setUpBrowse = () => {
  setHtml(country, [
    html`<option value="">All countries</option>`,
    ...countries.map((name) => html`<option>${name}</option>`),
    cars.some((car) => !car.country) &&
      html`<option value="${UNKNOWN_COUNTRY}">Country not shown</option>`,
  ]);

  search.addEventListener('input', () => {
    filters.search = search.value;
    draw();
  });
  for (const menu of [country, sort]) {
    menu.addEventListener('change', () => {
      filters[menu.id] = menu.value;
      draw({ animate: true });
    });
  }
  filterBar.addEventListener('click', onFilterClick);
  grid.addEventListener('click', onGridClick);
  showMore.addEventListener('click', () => {
    filters.showAll = true;
    draw();
  });

  onCurrency(() => draw());
  draw({ animate: true });
};
