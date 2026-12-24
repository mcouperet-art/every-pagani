/* The world as a field of dots, with a beam of light standing wherever cars are for sale. */
import { cars } from '../data/cars.js';
import { countryPositions } from '../data/country-positions.js';
import { mapCountries, mapDots } from '../data/generated/map-dots.js';
import { onCurrency } from '../lib/currency.js';
import { byId, fitCanvas, reducedMotion } from '../lib/dom.js';
import { briefPrice, carTitle, countOf } from '../lib/format.js';
import { html, setHtml } from '../lib/html.js';
import { clamp, easing, lerp, toRadians } from '../lib/math.js';
import { showCars } from './browse.js';
import { openCar } from './car-dialog.js';

const TAU = Math.PI * 2;
const PHONE_WIDTH = 760;
const POINTER_REACH = 34;
const RISE_TIME = 1600;
const COLOURS = { land: '#2b2d34', hasCars: '#565a66', inFocus: '#c9a477' };
const LAND = 0;
const HAS_CARS = 1;

const canvas = byId('map-canvas');
const context = canvas.getContext('2d');
const card = byId('map-card');
const list = byId('map-countries');

/** Miller projection: keeps familiar shapes without blowing up the far north. */
const mapY = (latitude) =>
  (-1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * toRadians(latitude))) * 180) / Math.PI;

const places = Object.entries(Object.groupBy(cars, (car) => car.country))
  .filter(([name]) => name)
  .map(([name, carsHere]) => {
    const position = countryPositions[name];
    return {
      name,
      cars: carsHere.toSorted((a, b) => b.price - a.price || b.year - a.year),
      dotNumber: mapCountries.indexOf(name) + 1,
      hasLight: Boolean(position),
      longitude: position?.[0] ?? 0,
      latitude: position?.[1] ?? 0,
      mapY: position ? mapY(position[1]) : 0,
      glow: 0,
      screenX: 0,
      screenY: 0,
      height: 0,
    };
  })
  .sort((a, b) => b.cars.length - a.cars.length);

/** North first, so beams further south are drawn in front. */
const lights = places.filter((place) => place.hasLight).sort((a, b) => b.latitude - a.latitude);

const numbersWithCars = new Set(places.map((place) => place.dotNumber).filter(Boolean));
const dots = Array.from({ length: mapDots.length / 3 }, (_, index) => {
  const [longitude, latitude, country] = mapDots.slice(index * 3, index * 3 + 3);
  return {
    x: longitude / 10,
    y: mapY(latitude / 10),
    country,
    kind: numbersWithCars.has(country) ? HAS_CARS : LAND,
  };
});

let width = 1;
let height = 1;
let selected = null;
let hovered = null;
let isVisible = false;
let frameRequest = 0;
let lastTime = 0;
let shownAt = 0;
const view = { x: 12, y: -26, zoom: 1 };
const target = { ...view };

const isPhone = () => width < PHONE_WIDTH;
const baseScale = () => Math.max(width / 318, height / 150);
const inFocus = () => hovered ?? selected;

const lookAtWorld = () =>
  Object.assign(target, isPhone() ? { x: -20, y: -36, zoom: 1 } : { x: 14, y: -30, zoom: 1 });

const zoomFor = ({ name, longitude, latitude }) => {
  const isEurope = longitude > -12 && longitude < 20 && latitude > 35 && latitude < 62;
  if (isEurope) return 3.6;
  return name === 'United States' ? 1.6 : 2.3;
};

/** Moves a country aside (or up, on a phone) to leave room for its card. */
const lookAtPlace = (place) => {
  const zoom = zoomFor(place) * (isPhone() ? 1.15 : 1);
  const scale = baseScale() * zoom;
  Object.assign(target, {
    zoom,
    x: place.longitude + (isPhone() ? 0 : (width * 0.13) / scale),
    y: place.mapY + (isPhone() ? (height * 0.3) / scale : 0),
  });
};

const drawDots = (scale) => {
  const radius = Math.max(0.7, scale * (0.5 - 0.045 * (view.zoom - 1)));
  const focusNumber = inFocus()?.dotNumber || null;
  const paths = { land: new Path2D(), hasCars: new Path2D(), inFocus: new Path2D() };

  for (const { x, y, country, kind } of dots) {
    const screenX = width / 2 + (x - view.x) * scale;
    const screenY = height * 0.56 + (y - view.y) * scale;
    const isOutside = screenX < -4 || screenY < -4 || screenX > width + 4 || screenY > height + 4;
    if (isOutside) continue;
    const isFocused = focusNumber !== null && country === focusNumber;
    const path = isFocused ? paths.inFocus : kind === HAS_CARS ? paths.hasCars : paths.land;
    path.moveTo(screenX + radius, screenY);
    path.arc(screenX, screenY, radius, 0, TAU);
  }
  for (const [name, path] of Object.entries(paths)) {
    context.fillStyle = COLOURS[name];
    context.fill(path);
  }
};

const drawPulse = ({ screenX: x, screenY: y, longitude, glow }, time) => {
  const pulse = reducedMotion ? 0 : (time * 0.0006 + longitude * 0.03 + 9) % 1;
  const radius = 4 + pulse * 18;
  context.beginPath();
  context.ellipse(x, y, radius, radius / 2, 0, 0, TAU);
  context.strokeStyle = `rgba(201, 164, 119, ${(1 - pulse) * (0.35 + 0.4 * glow)})`;
  context.lineWidth = 1;
  context.stroke();
};

const drawBeam = ({ screenX: x, screenY: y, height: beam, glow, cars: carsHere }) => {
  const fade = context.createLinearGradient(0, y - beam, 0, y);
  fade.addColorStop(0, 'rgba(255, 240, 216, 0.95)');
  fade.addColorStop(1, 'rgba(201, 164, 119, 0.15)');
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x, y - beam);
  context.strokeStyle = fade;
  context.lineWidth = 2 + glow * 1.5;
  context.stroke();

  context.beginPath();
  context.arc(x, y - beam, 2.6 + Math.min(3, carsHere.length * 0.06) + glow * 1.5, 0, TAU);
  context.fillStyle = '#fff3dd';
  context.shadowColor = '#ffd9a0';
  context.shadowBlur = 14 + 16 * glow;
  context.fill();
  context.shadowBlur = 0;
};

/** Small countries only get a number once the map is zoomed in. */
const drawLabel = (place) => {
  const count = place.cars.length;
  const isFocused = place === inFocus();
  if (!isFocused && count < 4 && view.zoom < 1.6) return;

  const y = place.screenY - place.height - 14;
  context.font = `500 ${isFocused ? 17 : 14}px "Host Grotesk", Inter, sans-serif`;
  if (!isFocused) {
    context.fillStyle = '#e9e2d6';
    context.fillText(count, place.screenX, y + 4);
    return;
  }
  const text = `${place.name}, ${count}`;
  const labelWidth = context.measureText(text).width + 16;
  const left = clamp(place.screenX - labelWidth / 2, 8, width - labelWidth - 8);
  context.beginPath();
  context.roundRect(left, y - 19, labelWidth, 27, 7);
  context.fillStyle = '#fff';
  context.fill();
  context.fillStyle = '#000';
  context.fillText(text, left + labelWidth / 2, y);
};

const draw = (time) => {
  const elapsed = Math.min(50, time - lastTime || 16);
  lastTime = time;
  shownAt ||= time;
  const risen = reducedMotion ? 1 : clamp((time - shownAt) / RISE_TIME);
  const follow = (settleTime) => (reducedMotion ? 1 : easing(elapsed, settleTime));

  for (const key of Object.keys(view)) view[key] = lerp(view[key], target[key], follow(260));
  const scale = baseScale() * view.zoom;
  context.clearRect(0, 0, width, height);
  drawDots(scale);

  for (const place of lights) {
    place.glow = lerp(place.glow, place === inFocus() ? 1 : 0, follow(120));
    place.screenX = width / 2 + (place.longitude - view.x) * scale;
    place.screenY = height * 0.56 + (place.mapY - view.y) * scale;
    place.height =
      (18 + Math.sqrt(place.cars.length) * (isPhone() ? 11 : 17)) *
      risen *
      (1 + 0.18 * place.glow) *
      Math.min(1.5, Math.sqrt(view.zoom));
    drawPulse(place, time);
    drawBeam(place);
  }

  context.textAlign = 'center';
  context.globalAlpha = risen;
  lights.forEach(drawLabel);
  context.globalAlpha = 1;
};

/** Draws once with reduced motion, and keeps going otherwise while the map is on screen. */
const requestDraw = () => {
  frameRequest ||= requestAnimationFrame((time) => {
    frameRequest = 0;
    draw(time);
    if (isVisible && !reducedMotion) requestDraw();
  });
};

/** The light nearest the pointer, counting its foot, its tip and the beam between them. */
const lightAt = (event) => {
  const { left, top } = canvas.getBoundingClientRect();
  const x = event.clientX - left;
  const y = event.clientY - top;
  let nearest = null;
  let nearestDistance = POINTER_REACH;
  for (const place of lights) {
    const sideways = Math.abs(place.screenX - x);
    const tip = place.screenY - place.height;
    const isBesideBeam = sideways < 12 && y > tip && y < place.screenY;
    const distance = isBesideBeam
      ? sideways
      : Math.min(Math.hypot(sideways, place.screenY - y), Math.hypot(sideways, tip - y));
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = place;
    }
  }
  return nearest;
};

const placeCard = ({ name, cars: carsHere }) => {
  const count = carsHere.length;
  return html`<button class="close-button" aria-label="Back to the world map">×</button>
    <h3>${name}</h3>
    <p>${countOf(count, 'car')} listed</p>
    <ul>
      ${carsHere.slice(0, isPhone() ? 3 : 5).map(
        (car) =>
          html`<li>
            <button data-open="${car.index}">
              <span>${carTitle(car)}</span
              ><b>${car.source === 'M' && !car.price ? 'Auction' : briefPrice(car)}</b>
            </button>
          </li>`,
      )}
    </ul>
    <button class="button" data-show-all>
      ${count === 1 ? 'Show it in the list' : `Show all ${count} in the list`}
    </button>`;
};

const select = (place) => {
  selected = place;
  for (const button of list.children) {
    button.setAttribute('aria-pressed', button.dataset.country === place?.name);
  }
  card.classList.toggle('is-on', place !== null);
  if (place) {
    lookAtPlace(place);
    setHtml(card, placeCard(place));
  } else {
    lookAtWorld();
  }
  requestDraw();
};

const setHovered = (place) => {
  hovered = place;
  canvas.style.cursor = place ? 'pointer' : '';
  requestDraw();
};

const placeOf = (event) => {
  const name = event.target.closest('button')?.dataset.country;
  return places.find((place) => place.name === name) ?? null;
};

const listenToMap = () => {
  canvas.addEventListener('pointermove', (event) => setHovered(lightAt(event)));
  canvas.addEventListener('pointerleave', () => setHovered(null));
  canvas.addEventListener('click', (event) => {
    const place = lightAt(event);
    select(place === selected ? null : place);
  });
  card.addEventListener('click', (event) => {
    if (event.target.closest('.close-button')) return select(null);
    const car = event.target.closest('[data-open]');
    if (car) return openCar(Number(car.dataset.open));
    if (event.target.closest('[data-show-all]')) showCars({ country: selected.name });
  });
};

const listenToList = () => {
  list.addEventListener('click', (event) => {
    const place = placeOf(event);
    if (!place) return;
    if (place.hasLight) return select(place === selected ? null : place);
    select(null);
    showCars({ country: place.name }); // a country we have no position for yet
  });
  list.addEventListener('pointerover', (event) => {
    const place = placeOf(event);
    setHovered(place?.hasLight ? place : null);
  });
  list.addEventListener('pointerleave', () => setHovered(null));
};

export const setUpMap = () => {
  const [busiest] = places;
  const where = busiest.name === 'United States' ? 'the United States' : busiest.name;
  byId('map-summary').textContent =
    `${busiest.cars.length} of the ${cars.length} cars are in ${where}. Pick a light to see what’s there.`;
  setHtml(
    list,
    places.map(
      ({ name, cars: carsHere }) =>
        html`<button data-country="${name}" aria-pressed="false">
          ${name}<small>${carsHere.length}</small>
        </button>`,
    ),
  );

  listenToMap();
  listenToList();
  onCurrency(() => selected && setHtml(card, placeCard(selected)));

  new ResizeObserver(() => {
    ({ width, height } = fitCanvas(canvas, context, 1.75));
    if (!selected) {
      lookAtWorld();
      Object.assign(view, target);
    }
    requestDraw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    if (isVisible) requestDraw();
  }).observe(canvas);
};
