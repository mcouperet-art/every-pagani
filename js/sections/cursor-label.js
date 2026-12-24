/* The small label that travels with the pointer and says what a click or drag will do. */
import { canHover } from '../lib/dom.js';
import { pointer } from '../lib/pointer.js';
import { openingProgress } from './opening.js';

const OPENING_STAGE = 'opening-stage';
/** Past this point the opening is no longer a car you can rev. */
const REV_LIMIT = 0.04;

const label = document.createElement('div');
let owner = null;

const setOwner = (element) => {
  owner = element;
  if (owner) label.textContent = owner.dataset.cursor;
  label.classList.toggle('is-on', owner !== null);
};

const canRev = () => openingProgress() <= REV_LIMIT;

const labelledElement = (target) => {
  if (target.closest?.('button:not(.car-open), a, input, nav')) return null;
  const element = target.closest?.('[data-cursor]') ?? null;
  return element?.id === OPENING_STAGE && !canRev() ? null : element;
};

export const setUpCursorLabel = () => {
  label.id = 'cursor-label';
  label.setAttribute('aria-hidden', 'true');
  document.body.append(label);
  if (!canHover) return;
  window.addEventListener('pointermove', (event) => setOwner(labelledElement(event.target)), {
    passive: true,
  });
};

export const updateCursorLabel = ({ viewport }) => {
  if (owner?.id === OPENING_STAGE && window.scrollY > viewport * 0.25) setOwner(null);
  if (owner) label.style.transform = `translate(${pointer.trailX}px, ${pointer.trailY}px)`;
};
