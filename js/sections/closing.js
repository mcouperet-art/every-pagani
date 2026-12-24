/* The end of the page: auction results, credits, footer and the figures inside the text. */
import { cars, countries, listings } from '../data/cars.js';
import { photos } from '../data/photos.js';
import { formatMillions, onCurrency } from '../lib/currency.js';
import { byId, queryAll, reducedMotion } from '../lib/dom.js';
import { longDate } from '../lib/format.js';
import { html, setHtml } from '../lib/html.js';
import { clamp } from '../lib/math.js';
import { onceVisible } from '../lib/reveal.js';
import { showCars } from './browse.js';

const AUCTIONS = [
  { price: 11.09e6, car: '2014 Zonda LM Roadster', sale: 'RM Sotheby’s, December 2024' },
  { price: 10.13e6, car: '2006 Zonda Riviera', sale: 'RM Sotheby’s Abu Dhabi, December 2025' },
  {
    price: 8.04e6,
    car: '2024 Huayra Roadster “Executor”',
    sale: 'RM Sotheby’s Monterey, August 2026',
  },
];
const AUCTION_SOURCE = 'https://sportscardigest.com/market/pagani-market/';
const COUNT_UP_TIME = 1900;
const GLOW_RADIUS = 210;

const link = (url, text) => html`<a href="${url}" target="_blank" rel="noopener">${text}</a>`;

const auction = ({ price, car, sale }) =>
  html`<div>
    <strong>${formatMillions(price)}</strong>${link(AUCTION_SOURCE, car)}
    <p>${sale}</p>
  </div>`;

/** Runs the auction prices up from zero, in whichever currency is showing. */
const countUp = (label) => {
  const { price } = AUCTIONS[queryAll('#sold-list strong').indexOf(label)];
  const started = performance.now();
  const step = (now) => {
    const progress = clamp((now - started) / COUNT_UP_TIME);
    label.textContent = formatMillions(price * (1 - (1 - progress) ** 4));
    if (progress < 1 && label.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

const licence = (name) => {
  if (name === 'CC0') return name;
  const version = name.split(' ').at(-1);
  return link(`https://creativecommons.org/licenses/by-sa/${version}/`, name);
};

const photoCredit = ({ file, author, licence: name }) => {
  const page = encodeURIComponent(file.replaceAll(' ', '_'));
  return html`<li>
    ${link(`https://commons.wikimedia.org/wiki/File:${page}.jpg`, file)}, ${author},
    ${licence(name)}
  </li>`;
};

const otherCredits = html`<li>
    Engine sound:
    ${link(
      'https://commons.wikimedia.org/wiki/File:Pagani_Huayra_-_engine_and_exhaust_sound_(YouTube_FbglaI_pVV8).opus',
      'Pagani Huayra BC Roadster',
    )},
    TvdL Films (YouTube), ${link('https://creativecommons.org/licenses/by/3.0/', 'CC BY 3.0')}, cut
    and levelled
  </li>
  <li>
    All photos from Wikimedia Commons, resized and cropped. In the studio views and the opening film
    the background was removed and small gaps retouched; those versions carry the same licence.
  </li>`;

/** Lifts and warms the letters of the footer title near the pointer. */
const setUpGlowingTitle = (title) => {
  for (const word of queryAll('.word > span', title)) {
    setHtml(
      word,
      [...word.textContent].map((letter) => html`<b>${letter}</b>`),
    );
  }
  const letters = queryAll('b', title);
  title.addEventListener('pointermove', (event) => {
    const boxes = letters.map((letter) => letter.getBoundingClientRect());
    letters.forEach((letter, index) => {
      const { left, top, width, height } = boxes[index];
      const distance = Math.hypot(
        event.clientX - left - width / 2,
        event.clientY - top - height / 2,
      );
      const glow = clamp(1 - distance / GLOW_RADIUS);
      letter.style.transform = glow ? `translateY(${-glow * 0.16}em)` : '';
      letter.style.color =
        glow > 0.05 ? `color-mix(in srgb, #e0b070 ${Math.round(glow * 100)}%, #fff)` : '';
    });
  });
  title.addEventListener('pointerleave', () => {
    for (const letter of letters) letter.removeAttribute('style');
  });
};

/** Fills in the totals and the date that appear in the middle of sentences. */
export const setUpFigures = () => {
  const fill = (selector, text) => {
    for (const element of queryAll(selector)) element.textContent = text;
  };
  fill('.car-total', cars.length);
  fill('.country-total', countries.length);
  fill('.checked-date', longDate(listings.checked));
};

/** Call after the headings are split into words, because the title effect needs the words. */
export const setUpClosing = () => {
  const list = byId('sold-list');
  onCurrency(() => setHtml(list, AUCTIONS.map(auction)));
  setHtml(byId('credits'), [...Object.values(photos).map(photoCredit), otherCredits]);

  byId('saved-button').addEventListener('click', () => showCars({ onlySaved: true }));
  for (const button of queryAll('footer [data-family]')) {
    button.addEventListener('click', () => showCars({ family: button.dataset.family }));
  }

  if (reducedMotion) return;
  setUpGlowingTitle(byId('footer-title'));
  const observer = onceVisible(countUp, { threshold: 0.6 });
  for (const label of queryAll('strong', list)) observer.observe(label);
};
