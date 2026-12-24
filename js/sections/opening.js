/* The opening, driven by scroll: the film lifts off, splits into layers, folds back, then blows away. */
import { film } from '../film/film.js';
import { byId, queryAll, reducedMotion } from '../lib/dom.js';
import { clamp, smoothstep } from '../lib/math.js';
import { lightWords, splitForLight } from '../lib/reveal.js';
import { openCar } from './car-dialog.js';
import { dotUnderPointer, drawLayers, setUpLayers } from './opening-layers.js';

/** When each caption fades in and out: [in from, in to, out from, out to]. */
const CAPTION_TIMES = [
  [0.13, 0.165, 0.3, 0.33],
  [0.35, 0.385, 0.475, 0.505],
  [0.525, 0.56, 0.63, 0.66],
];
/** The wind taking the car apart gets a third of the whole scroll, so it can be watched. */
const WIND_START = 0.548;
const WIND_LENGTH = 0.325;
const WIND_END = WIND_START + WIND_LENGTH;

const section = byId('top');
const stage = byId('opening-stage');
const title = byId('opening-title');
const controls = byId('opening-controls');
const quote = byId('quote');
const captions = queryAll('.caption');
const quoteWords = splitForLight(quote.firstElementChild);

let progress = 0;
export const openingProgress = () => progress;

/** Maps the scroll to the timeline, which runs slowly while the wind blows. */
const timelineAt = (scrolled) => {
  if (scrolled < WIND_START) return (scrolled / WIND_START) * 0.735;
  if (scrolled < WIND_END) return 0.735 + ((scrolled - WIND_START) / WIND_LENGTH) * 0.095;
  return 0.83 + ((scrolled - WIND_END) / (1 - WIND_END)) * 0.17;
};

/** How much of the car is gone. The first and last bits go quickly, the middle takes its time. */
const dissolveAt = (scrolled) => {
  const wind = clamp((scrolled - WIND_START) / WIND_LENGTH);
  if (wind < 0.12) return (wind / 0.12) * 0.3;
  if (wind < 0.87) return 0.3 + ((wind - 0.12) / 0.75) * 0.5;
  return 0.8 + ((wind - 0.87) / 0.13) * 0.2;
};

const setOpacity = (element, opacity, threshold = 0) => {
  element.style.opacity = opacity;
  element.style.visibility = opacity > threshold ? 'visible' : 'hidden';
};

const moveTitle = (viewport) => {
  setOpacity(title, 1 - smoothstep(0.012, 0.05, progress));
  title.style.transform = `translateY(${-progress * viewport * 1.6}px)`;

  if (progress > 0.004) {
    controls.style.animation = 'none';
    controls.style.opacity = 1 - smoothstep(0.01, 0.04, progress);
  } else if (controls.style.opacity) {
    controls.style.opacity = 1;
  }
  controls.style.visibility = progress > 0.04 ? 'hidden' : 'visible';
};

const moveCaptions = () => {
  captions.forEach((caption, index) => {
    const [inFrom, inTo, outFrom, outTo] = CAPTION_TIMES[index];
    const entered = smoothstep(inFrom, inTo, progress);
    const left = smoothstep(outFrom, outTo, progress);
    const visible = entered * (1 - left);
    setOpacity(caption, visible, 0.01);
    caption.style.filter =
      visible < 0.99 && !reducedMotion ? `blur(${(1 - visible) * 16}px)` : 'none';
    caption.style.transform = `translateY(${(entered < 1 ? 1 - entered : -left) * 40}px)`;
  });
};

const moveQuote = () => {
  const reading = clamp((progress - 0.822) / 0.105);
  quote.style.visibility = reading > 0 ? 'visible' : 'hidden';
  quote.style.opacity = 1 - smoothstep(0.965, 1, progress);
  lightWords(quoteWords, reading, 4);
};

export const openingScene = {
  element: section,
  update({ y, viewport, time }) {
    const scrolled = clamp((y - section.offsetTop) / (section.offsetHeight - viewport));
    progress = timelineAt(scrolled);

    film.setScroll({
      progress,
      dissolve: dissolveAt(scrolled),
      wide: smoothstep(0.03, 0.1, progress),
    });
    moveTitle(viewport);
    moveCaptions();
    moveQuote();
    drawLayers(progress, time);
  },
};

const setUpEngineButton = () => {
  const button = byId('engine-button');
  const mute = byId('mute-button');
  let isPlaying = false;

  const showPlaying = (value) => {
    isPlaying = value;
    button.setAttribute('aria-pressed', value);
    button.textContent = value ? 'Turn it off' : 'Hear the Huayra';
  };
  const setMuted = (value) => {
    film.sound.setMuted(value);
    mute.setAttribute('aria-pressed', value);
    mute.setAttribute('aria-label', value ? 'Turn sound on' : 'Mute sound');
    mute.title = value ? 'Turn sound on' : 'Mute sound';
  };

  button.addEventListener('click', () => {
    showPlaying(!isPlaying);
    if (!isPlaying) return film.stopEngine();
    if (film.sound.isMuted()) setMuted(false);
    film.runEngine(() => showPlaying(false));
  });
  mute.addEventListener('click', () => setMuted(!film.sound.isMuted()));
  setMuted(film.sound.isMuted());
};

export const setUpOpening = () => {
  setUpLayers(stage);
  setUpEngineButton();
  stage.addEventListener('click', (event) => {
    if (event.target.closest('a, button')) return;
    const car = dotUnderPointer();
    if (car) openCar(car.index);
    else film.rev();
  });
  byId('replay-opening').addEventListener('click', () => {
    window.scrollTo(0, 0);
    film.replayIntro();
  });
};
