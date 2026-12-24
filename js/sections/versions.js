/* The slideshow of every version. */
import { countVersion } from '../data/cars.js';
import { versions } from '../data/versions.js';
import { byId, queryAll, reducedMotion } from '../lib/dom.js';
import { html, setHtml } from '../lib/html.js';
import { clamp } from '../lib/math.js';
import { cutoutUrl, ratioOf, studio, tintOf } from '../lib/pictures.js';
import { onDrag, releaseDrag } from '../lib/pointer.js';
import { showCars } from './browse.js';

const DRAG_SPEED = 1.2;
/** Pixels of drag that count as "next slide" even when the slide has not passed the middle. */
const FLICK_DISTANCE = 60;
const SNAP_TIME = 520;

const strip = byId('version-slides');
const thumbs = byId('version-thumbs');
const counter = byId('version-count');
const behavior = reducedMotion ? 'auto' : 'smooth';
let slides = [];
let current = -1;

const spec = (value, label) => html`<div><strong>${value}</strong>${label}</div>`;

const slide = (version, index) => {
  const { name, photos, description, specs } = version;
  const count = countVersion(version);
  const [photo] = photos;
  return html`<article
    class="studio"
    aria-label="${name}"
    style="--tint:${tintOf(photo)};--ratio:${ratioOf(photo)};--letters:${name.length + 1}"
  >
    <span class="slide-name">${name}</span>
    <img class="cutout" src="${cutoutUrl(photo)}" alt="Pagani ${name}" draggable="false" />
    <div class="slide-text">
      <p>${description}</p>
      <div class="specs">
        ${specs && [spec(`${specs.horsepower} hp`, 'Power'), spec(specs.built, 'Built')]}
        ${spec(count, 'Listed now')}
        <button class="button" data-version="${index}">See ${count === 1 ? 'it' : 'them'}</button>
      </div>
    </div>
  </article>`;
};

const thumb = ({ name, photos }, index) =>
  html`<button data-slide="${index}">${studio(photos[0], { small: true })}${name}</button>`;

/** Pixels between the middle of a slide and the middle of the strip. */
const offsetOf = (element) =>
  element.offsetLeft +
  element.clientWidth / 2 -
  strip.scrollLeft -
  strip.clientWidth / 2 -
  strip.offsetLeft;

const goTo = (index) => {
  const target = slides[(index + slides.length) % slides.length];
  strip.scrollTo({ left: strip.scrollLeft + offsetOf(target), behavior });
};

const setCurrent = (index) => {
  if (index === current) return;
  current = index;
  counter.textContent = `${index + 1} of ${versions.length}`;
  queryAll('button', thumbs).forEach((button, position) =>
    button.setAttribute('aria-current', position === index),
  );
  const active = thumbs.children[index];
  thumbs.scrollTo({
    left: active.offsetLeft + active.clientWidth / 2 - thumbs.clientWidth / 2,
    behavior,
  });
};

/** Finds the slide in the middle, and slides the big names a little for depth. */
export const updateSlides = () => {
  const width = strip.clientWidth;
  const offsets = slides.map(offsetOf);
  if (!reducedMotion) {
    offsets.forEach((offset, index) => {
      if (Math.abs(offset) >= width * 1.3) return;
      slides[index].firstElementChild.style.setProperty('--shift', `${(offset / width) * 190}px`);
    });
  }
  const distances = offsets.map(Math.abs);
  setCurrent(distances.indexOf(Math.min(...distances)));
};

const setUpDragging = () => {
  let startScroll = 0;
  let startSlide = 0;
  onDrag(strip, {
    threshold: 4,
    accepts: (event) => event.pointerType === 'mouse' && !event.target.closest('button'),
    start() {
      startScroll = strip.scrollLeft;
      startSlide = current;
    },
    move({ total }) {
      strip.scrollLeft = startScroll - total * DRAG_SPEED;
    },
    end(total) {
      if (!strip.classList.contains('is-dragging')) return;
      const flick = Math.abs(total) > FLICK_DISTANCE ? Math.sign(total) : 0;
      goTo(clamp(current === startSlide ? current - flick : current, 0, versions.length - 1));
      releaseDrag(strip, SNAP_TIME);
    },
  });
};

export const setUpVersions = () => {
  setHtml(strip, versions.map(slide));
  setHtml(thumbs, versions.map(thumb));
  slides = [...strip.children];

  strip.addEventListener('scroll', updateSlides, { passive: true });
  byId('version-previous').addEventListener('click', () => goTo(current - 1));
  byId('version-next').addEventListener('click', () => goTo(current + 1));
  strip.addEventListener('keydown', (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step || event.target !== strip) return;
    event.preventDefault();
    goTo(current + step);
  });
  thumbs.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button) goTo(Number(button.dataset.slide));
  });
  strip.addEventListener('click', (event) => {
    const button = event.target.closest('[data-version]');
    if (button) showCars({ version: versions[button.dataset.version].name });
  });
  setUpDragging();
  updateSlides();
};
