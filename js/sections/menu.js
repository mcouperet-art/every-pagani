/* The top bar: the car menu, and how the bar reacts to scrolling. */
import { families, countVersion } from '../data/cars.js';
import { versions } from '../data/versions.js';
import { byId, canHover, queryAll } from '../lib/dom.js';
import { html, setHtml } from '../lib/html.js';
import { cutoutUrl, studio, tintOf } from '../lib/pictures.js';
import { showCars } from './browse.js';

const CLOSE_DELAY = 260;
const nav = byId('nav');
const panel = byId('mega-menu');
const button = byId('menu-button');
let closeTimer = 0;

const setOpen = (isOpen) => {
  clearTimeout(closeTimer);
  panel.classList.toggle('is-on', isOpen);
  nav.classList.toggle('is-open', isOpen);
  button.setAttribute('aria-expanded', isOpen);
};

const versionButton = (version) =>
  html`<button data-version="${versions.indexOf(version)}">
    ${version.name}<small>${countVersion(version)}</small>
  </button>`;

const familyColumn = (family) =>
  html`<div>
    <h3>${family}</h3>
    ${versions.filter((version) => version.family === family).map(versionButton)}
  </div>`;

const versionAt = (event) => versions[event.target.closest('[data-version]')?.dataset.version];

export const setUpMenu = () => {
  setHtml(panel, [...families.map(familyColumn), studio('hbc')]);

  const preview = panel.querySelector('.studio');
  const showPreview = (event) => {
    const photo = versionAt(event)?.photos[0];
    if (!photo) return;
    preview.style.setProperty('--tint', tintOf(photo));
    preview.firstElementChild.src = cutoutUrl(photo);
  };
  panel.addEventListener('pointerover', showPreview);
  panel.addEventListener('focusin', showPreview);
  panel.addEventListener('click', (event) => {
    const version = versionAt(event);
    if (!version) return;
    setOpen(false);
    showCars({ version: version.name });
  });

  button.addEventListener('click', (event) => {
    // A mouse has already opened the menu by hovering, so its click must not close it again.
    const isHovering = canHover && event.pointerType === 'mouse';
    setOpen(isHovering || !panel.classList.contains('is-on'));
  });
  if (canHover) {
    button.addEventListener('pointerenter', () => setOpen(true));
    nav.addEventListener('pointerenter', () => clearTimeout(closeTimer));
    nav.addEventListener('pointerleave', () => {
      closeTimer = setTimeout(() => setOpen(false), CLOSE_DELAY);
    });
  }
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
  for (const link of queryAll('nav > a')) link.addEventListener('click', () => setOpen(false));
};

const sections = queryAll('section');
const opening = byId('top');
let lastTurn = window.scrollY;

/** Hides the bar on the way down, brings it back on the way up, and matches light sections. */
export const updateMenu = ({ viewport }) => {
  const { scrollY } = window;
  const current = sections.findLast((section) => section.offsetTop <= scrollY + 40) ?? opening;
  nav.classList.toggle('on-light', current.dataset.nav === 'light');
  nav.classList.toggle('is-scrolled', scrollY > viewport * 0.3 && current !== opening);

  if (Math.abs(scrollY - lastTurn) <= 6) return;
  const isTucked = scrollY > lastTurn && scrollY > viewport * 0.5;
  nav.classList.toggle('is-tucked', isTucked);
  if (isTucked) setOpen(false);
  lastTurn = scrollY;
};
