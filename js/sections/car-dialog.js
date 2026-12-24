/* The window with everything known about one car. */
import { cars, listings } from '../data/cars.js';
import { sources } from '../data/parse-listings.js';
import { byId, queryAll } from '../lib/dom.js';
import { carTitle, formatDistance, fullPrice, longDate, shortDate } from '../lib/format.js';
import { formatPrice } from '../lib/currency.js';
import { html, setHtml } from '../lib/html.js';
import { cutoutUrl, photoUrl, studio, tintOf } from '../lib/pictures.js';
import { priceLine } from '../lib/price-line.js';
import { usesKilometres } from './browse-state.js';

const dialog = byId('car-dialog');
const studioView = byId('dialog-studio');
const cutout = byId('dialog-cutout');
const photo = byId('dialog-photo');
const thumbs = byId('dialog-thumbs');

export const isDialogOpen = () => dialog.open;

/** Picture 0 is the studio view; the photos follow. */
const showPicture = (car, position) => {
  studioView.hidden = position > 0;
  photo.hidden = position === 0;
  if (position === 0) {
    studioView.style.setProperty('--tint', tintOf(car.photos[0]));
    cutout.src = cutoutUrl(car.photos[0]);
    cutout.alt = `Example of a Pagani ${car.version.name}`;
  } else {
    photo.src = photoUrl(car.photos[position - 1]);
    photo.alt = `Photo of a Pagani ${car.version.name}`;
  }
  queryAll('button', thumbs).forEach((button, index) =>
    button.setAttribute('aria-current', index === position),
  );
};

const thumbButtons = (car) => [
  html`<button data-picture="0" aria-label="Studio view">
    ${studio(car.photos[0], { small: true })}
  </button>`,
  ...car.photos.map(
    (id, index) =>
      html`<button data-picture="${index + 1}" aria-label="Photo ${index + 1}">
        <img src="${photoUrl(id, { small: true })}" alt="" />
      </button>`,
  ),
];

const priceHistory = ({ priceHistory: history }) => {
  if (!history.length) return '';
  const [firstDate, firstPrice] = history[0];
  if (history.length === 1) {
    return html`<div class="price-history">
      <h3>Price history</h3>
      <p>
        ${formatPrice(firstPrice)} on ${longDate(firstDate)}, our first record. Changes will show
        here.
      </p>
    </div>`;
  }
  const { path, end } = priceLine(history.map(([, price]) => price));
  return html`<div class="price-history">
    <h3>Price history</h3>
    <svg viewBox="0 0 300 60" aria-hidden="true">
      <path d="${path}" />
      <circle cx="${end.x}" cy="${end.y}" r="4" />
    </svg>
    <ul>
      ${history
        .toReversed()
        .map(
          ([date, price]) =>
            html`<li><span>${longDate(date)}</span><b>${formatPrice(price)}</b></li>`,
        )}
    </ul>
  </div>`;
};

const facts = (car) =>
  [
    ['Mileage', formatDistance(car.miles, usesKilometres())],
    ['Country', car.country || 'Not shown'],
    ['Seller', car.seller || 'See listing'],
    ['Found on', `${sources[car.source].name}, checked ${shortDate(listings.checked)}`],
    ['First seen', car.added && longDate(car.added)],
    ['Notes', car.note],
  ].filter(([, value]) => value);

const pictureNote = (car) =>
  car.isExactCar
    ? 'Every picture here is this exact car, a one-off. The seller has more.'
    : `The picture here is another ${car.version.name}, so you know the shape. Colour and details will differ.`;

const details = (car) => {
  const price = fullPrice(car);
  return html`<h2 id="dialog-title">${carTitle(car)}</h2>
    <p class="dialog-price">${price === 'On request' ? 'Price on request' : price}</p>
    <dl>
      ${facts(car).map(
        ([label, value]) =>
          html`<dt>${label}</dt>
            <dd>${value}</dd>`,
      )}
    </dl>
    ${priceHistory(car)}
    <p>${car.version.description}</p>
    <a class="button" href="${car.url}" target="_blank" rel="noopener"
      >See this car’s real photos</a
    >
    <small>${pictureNote(car)}</small>`;
};

let shownCar = null;

export const openCar = (index) => {
  shownCar = cars[index];
  setHtml(thumbs, thumbButtons(shownCar));
  setHtml(byId('dialog-details'), details(shownCar));
  showPicture(shownCar, 0);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
};

export const setUpCarDialog = () => {
  thumbs.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button) showPicture(shownCar, Number(button.dataset.picture));
  });
  byId('dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close(); // a click on the dark area around it
  });
};
