/* Three full-screen cards, one per model, that stack as you scroll. */
import { countFamily } from '../data/cars.js';
import { byId, queryAll, reducedMotion } from '../lib/dom.js';
import { html, setHtml } from '../lib/html.js';
import { clamp } from '../lib/math.js';
import { cutoutUrl, ratioOf } from '../lib/pictures.js';
import { lightWords, splitForLight } from '../lib/reveal.js';
import { showCars } from './browse.js';

const MODELS = [
  {
    family: 'Zonda',
    photo: 'zcin',
    tint: '#233a30',
    text: 'The one that started it, built from 1999 to 2019. No turbos, just an AMG V12 and four exhausts bunched in the middle.',
  },
  {
    family: 'Huayra',
    photo: 'h1',
    tint: '#5a1a1e',
    text: 'Arrived in 2011 with twin turbos and flaps that move as you drive, like a wing reading the air.',
  },
  {
    family: 'Utopia',
    photo: 'u3',
    tint: '#2c5060',
    text: 'The current car, revealed in 2022. 864 hp, and you can have it with a proper manual gearbox.',
  },
];

const section = byId('models');
let cards = [];

const model = ({ family, photo, tint, text }) => {
  const count = countFamily(family);
  return html`<article class="model studio" style="--tint:${tint};--ratio:${ratioOf(photo)}">
    <span class="model-count" aria-hidden="true">${count}</span>
    <img class="cutout" src="${cutoutUrl(photo)}" alt="Pagani ${family}" />
    <div>
      <h2>${count} ${family}s are listed for sale.</h2>
      <p>${text}</p>
      <button class="button" data-family="${family}">See every ${family}</button>
    </div>
  </article>`;
};

export const setUpModels = () => {
  setHtml(section, MODELS.map(model));
  section.addEventListener('click', (event) => {
    const family = event.target.closest('[data-family]')?.dataset.family;
    if (family) showCars({ family });
  });
  cards = queryAll('.model', section).map((element) => ({
    element,
    words: reducedMotion ? [] : splitForLight(element.querySelector('p')),
  }));
};

export const modelsScene = {
  element: section,
  update({ viewport }) {
    if (reducedMotion) return;
    const tops = cards.map(({ element }) => element.getBoundingClientRect().top);
    cards.forEach(({ element, words }, index) => {
      const nextTop = tops[index + 1] ?? viewport;
      const covered = clamp((viewport - nextTop) / (viewport - 20));
      element.style.transform = `scale(${1 - 0.09 * covered})`;
      element.style.opacity = 1 - 0.92 * covered ** 2;
      lightWords(words, clamp((viewport * 0.7 - tops[index]) / (viewport * 0.6)), 5, 0.12);
    });
  },
};
