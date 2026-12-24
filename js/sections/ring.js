/* Twelve cars on a turning ring that can be spun by hand. */
import { versions } from '../data/versions.js';
import { byId, reducedMotion } from '../lib/dom.js';
import { html, setHtml } from '../lib/html.js';
import { clamp, lerp } from '../lib/math.js';
import { cutoutUrl, tintOf } from '../lib/pictures.js';
import { onDrag, releaseDrag } from '../lib/pointer.js';
import { showCars } from './browse.js';

const NAMES = [
  'Huayra Roadster',
  'Zonda 760',
  'Utopia',
  'Huayra BC',
  'Zonda F',
  'Imola',
  'Huayra Roadster BC',
  'Zonda Tricolore',
  'Huayra',
  'Utopia Roadster',
  'Huayra R',
  'Zonda S',
];
const NAME_CHANGE_INTERVAL = 1700;
const DRAG_THRESHOLD = 6;

const section = byId('ring');
const stage = byId('ring-stage');
const title = byId('ring-name');
const ringVersions = NAMES.map((name) => versions.find((version) => version.name === name));

let tiles = [];
let named = 0;
let isPointed = false;
let spin = 0;
let velocity = 0;
let lastChange = 0;
let wasDragged = false;
let drag;

const setNamed = (index) => {
  named = index;
  title.textContent = NAMES[index];
};

const tile = ({ name, photos: [photo] }) =>
  html`<button class="ring-car" aria-label="Show ${name}">
    <span class="studio" style="--tint:${tintOf(photo)}"></span>
    <img class="cutout" src="${cutoutUrl(photo, { small: true })}" alt="" draggable="false" />
    <em>${name}</em>
  </button>`;

export const setUpRing = () => {
  const holder = document.createElement('template');
  setHtml(holder, ringVersions.map(tile));
  tiles = [...holder.content.children];
  stage.append(...tiles);

  tiles.forEach((element, index) => {
    element.addEventListener('pointerenter', () => {
      isPointed = true;
      setNamed(index);
    });
    element.addEventListener('pointerleave', () => (isPointed = false));
    element.addEventListener('focus', () => setNamed(index));
    element.addEventListener('click', () => {
      if (!wasDragged) showCars({ version: NAMES[index] });
    });
  });
  byId('ring-button').addEventListener('click', () => showCars({ version: NAMES[named] }));

  drag = onDrag(stage, {
    threshold: DRAG_THRESHOLD,
    start: () => (wasDragged = false),
    move({ step, y }) {
      // Pushing the far side of the ring turns it the other way, like a real one.
      velocity = step * 0.0032 * (y < window.innerHeight / 2 ? 1 : -1);
      spin += velocity;
    },
    end() {
      wasDragged = stage.classList.contains('is-dragging');
      releaseDrag(stage, 30);
    },
  });
  setNamed(0);
};

export const ringScene = {
  element: section,
  update({ y, viewport, elapsed, time }) {
    if (!drag.isActive()) {
      spin += velocity;
      velocity *= Math.exp(-elapsed / 520);
    }
    const progress = clamp((y - section.offsetTop) / (section.offsetHeight - viewport));
    const drift = reducedMotion ? 0 : time * 0.00006;
    const start = progress * 3.4 + spin + drift;
    const radiusX = Math.min(window.innerWidth * 0.4, 900);
    const radiusY = viewport * 0.36;

    tiles.forEach((element, index) => {
      const angle = start + (index / tiles.length) * Math.PI * 2;
      const closeness = 0.5 - 0.5 * Math.cos(angle + 0.6);
      const x = Math.cos(angle) * radiusX;
      const top = Math.sin(angle) * radiusY;
      element.style.transform = `translate(${x}px, ${top}px) scale(${lerp(0.42, 1.06, closeness)})`;
      element.style.zIndex = Math.round(closeness * 2);
    });

    if (!isPointed && !reducedMotion && time - lastChange > NAME_CHANGE_INTERVAL) {
      lastChange = time;
      setNamed((named + 1) % NAMES.length);
    }
  },
};
