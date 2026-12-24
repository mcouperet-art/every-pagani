/* The price board: every car whose seller names a price, on a panel that swings into place. */
import { cars, listings } from '../data/cars.js';
import { formatMillions, isDollars, onCurrency } from '../lib/currency.js';
import { byId, queryAll, reducedMotion, smallScreen } from '../lib/dom.js';
import { carTitle, longDate } from '../lib/format.js';
import { html, setHtml } from '../lib/html.js';
import { clamp, lerp, smoothstep } from '../lib/math.js';
import { cutoutUrl } from '../lib/pictures.js';
import { pointer } from '../lib/pointer.js';
import { openCar } from './car-dialog.js';

const FAMILY_COLOURS = { Huayra: '#8a4a32', Utopia: '#3f7466', Zonda: '#3e5a94' };

const section = byId('prices');
const board = byId('price-board');
const rows = byId('price-rows');
const preview = byId('price-preview');
const ghosts = queryAll('.price-ghost', board);
const priced = cars.filter((car) => car.price).sort((a, b) => b.price - a.price);

let isPreviewing = false;
const setPreviewing = (value) => {
  isPreviewing = value;
  preview.style.opacity = value ? 1 : 0;
};

const row = (car) =>
  html`<button data-open="${car.index}">
    <img src="${cutoutUrl(car.photos[0], { small: true })}" alt="" />
    <span>${carTitle(car)}</span>
    <span class="row-country">${car.country}</span>
    <i style="--share:${car.price / priced[0].price};--colour:${FAMILY_COLOURS[car.family]}"></i>
  </button>`;

const drawPrices = () => {
  queryAll('i', rows).forEach((label, index) => {
    label.textContent = formatMillions(priced[index].price);
  });
  byId('price-note').textContent = isDollars()
    ? 'US dollars, as shown or converted by the listing site.'
    : `Converted from US dollars at the rate of ${longDate(listings.rates.date)}, so treat these as close, not exact.`;
};

export const setUpPrices = () => {
  byId('prices-title').textContent = `Only ${priced.length} of ${cars.length} sellers name a price`;
  setHtml(rows, priced.map(row));
  onCurrency(drawPrices);

  const picture = preview.firstElementChild;
  rows.addEventListener('pointerover', (event) => {
    const button = event.target.closest('[data-open]');
    if (!button) return;
    picture.src = cutoutUrl(cars[button.dataset.open].photos[0]);
    setPreviewing(true);
  });
  rows.addEventListener('pointerleave', () => setPreviewing(false));
  window.addEventListener('scroll', () => isPreviewing && setPreviewing(false), { passive: true });
  rows.addEventListener('click', (event) => {
    const button = event.target.closest('[data-open]');
    if (!button) return;
    setPreviewing(false);
    openCar(Number(button.dataset.open));
  });
};

/** Keeps the floating picture beside the pointer, leaning into the movement. */
export const updatePricePreview = () => {
  if (!isPreviewing) return;
  const { trailX, trailY, x } = pointer;
  const lean = clamp((x - trailX) * 0.03, -9, 9);
  preview.style.transform = `translate(${trailX}px, ${trailY}px) rotate(${lean}deg)`;
};

export const pricesScene = {
  element: section,
  update({ y, viewport }) {
    if (smallScreen.matches || reducedMotion) return;
    const settled = smoothstep(0, 1, (y - section.offsetTop + viewport * 0.45) / (viewport * 1.5));
    const away = 1 - settled;
    const turn = -34 * away + pointer.tiltX * 6 * settled;
    const lean = 13 * away - pointer.tiltY * 5 * settled;

    board.style.transform = `rotateY(${turn}deg) rotateX(${lean}deg) scale(${lerp(0.78, 1, settled)})`;
    ghosts[0].style.transform = `translate3d(${-90 * away}px, ${-24 * away}px, ${120 * away}px)`;
    ghosts[1].style.transform = `translate3d(${90 * away}px, ${20 * away}px, ${-160 * away}px)`;
    for (const ghost of ghosts) ghost.style.opacity = clamp(away * 3);
    rows.style.setProperty('--grow', clamp((settled - 0.25) / 0.7));
    rows.style.filter = settled < 0.99 ? `brightness(${lerp(0.5, 1, settled)})` : 'none';
  },
};
