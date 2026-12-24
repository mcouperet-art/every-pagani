/*
 * The opening film, drawn live. Blowing sand gathers into the car. Then the car sits in the dark
 * while wind flows over it, light bars travel along the body and the headlights wake up.
 * The pointer carries its own light.
 */
import { byId, reducedMotion } from '../lib/dom.js';
import { clamp, easing, lerp, smoothstep } from '../lib/math.js';
import { LOOP_LENGTH, WIDE_SHOT_START, frameCar, wideBox } from './camera.js';
import { createCar } from './car.js';
import { createSand } from './sand.js';
import * as sound from './sound.js';
import { INTRO, intro, state } from './state.js';
import { loadImage } from './webgl.js';
import { createWind } from './wind.js';

const IMAGES = ['assets/film/car.webp', 'assets/film/light-map.webp'];
const LONGEST_FRAME = 50;
/** Scrolling this long after the intro starts skips it, even without a wheel or touch. */
const INTRO_PROTECTION = 4000;
/** Average frame time, in milliseconds, above which the film is drawn with fewer pixels. */
const SLOW_FRAME = 24;
const SPEED_SAMPLE = 50;

const root = document.documentElement;
const section = byId('top');
const canvas = byId('film');
const wind = createWind(byId('wind'));

let gl = null;
let drawCar = null;
let sand = null;
let frameRequest = 0;
let lastTime = 0;
let introStarted = performance.now();
let hasTriedToScroll = false;
const speed = { frames: 0, total: 0 };

const resize = () => {
  state.width = canvas.clientWidth || window.innerWidth;
  state.height = canvas.clientHeight || window.innerHeight;
  state.pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5) * state.quality;
  canvas.width = state.width * state.pixelRatio;
  canvas.height = state.height * state.pixelRatio;
  gl?.viewport(0, 0, canvas.width, canvas.height);
  wind.resize();
};

const finishIntro = () => {
  if (!intro.isPlaying) return;
  intro.isPlaying = false;
  sand?.release();
  state.filmTime = Math.max(WIDE_SHOT_START + 8.8, state.filmTime);
  root.classList.add('is-ready');
};

const advanceIntro = (elapsed) => {
  intro.time += elapsed / 1000;
  state.sandCalm = 0.6 * smoothstep(1.4, 3, intro.time);
  state.filmTime = WIDE_SHOT_START + Math.max(0.5, intro.time - INTRO.end + 9.4);
  state.carVisibility = smoothstep(INTRO.gatherAt + 1.75, INTRO.end - 0.35, intro.time);
  if (intro.time > INTRO.end) finishIntro();
};

const advance = (elapsed) => {
  state.clock += elapsed / 1000;
  if (intro.isPlaying) {
    advanceIntro(elapsed);
  } else {
    state.carVisibility = lerp(state.carVisibility, 1, easing(elapsed, 420));
    // Hold the wide shot for as long as the engine runs.
    const isHeld = sound.isPlaying() && state.filmTime % LOOP_LENGTH > 25;
    if (!isHeld) state.filmTime += elapsed / 1000;
  }
  const follow = easing(elapsed, 140);
  state.pointerX = lerp(state.pointerX, state.pointerTargetX, follow);
  state.pointerY = lerp(state.pointerY, state.pointerTargetY, follow);
  state.gust *= Math.exp(-elapsed / 900);
};

/** Trades sharpness for smoothness when the machine cannot keep up. */
const watchSpeed = (elapsed) => {
  if (state.clock < 3) return;
  speed.frames++;
  speed.total += elapsed;
  if (speed.frames < SPEED_SAMPLE) return;
  if (speed.total / speed.frames > SLOW_FRAME && state.quality > 0.45) {
    state.quality *= 0.72;
    resize();
  }
  speed.frames = 0;
  speed.total = 0;
};

const updateSound = () =>
  sound.updateSound(state.isVisible ? sound.presenceOf(section.getBoundingClientRect().bottom) : 0);

const drawFrame = (time) => {
  const elapsed = Math.min(LONGEST_FRAME, time - lastTime || 16);
  lastTime = time;
  frameRequest = 0;
  if (!reducedMotion) advance(elapsed);

  const shot = frameCar();
  if (!gl.isContextLost()) {
    drawCar(shot);
    sand?.draw(elapsed);
  }
  updateSound();
  if (reducedMotion) return;
  wind.draw(elapsed, shot.box);
  watchSpeed(elapsed);
  if (state.isVisible) frameRequest = requestAnimationFrame(drawFrame);
};

const wake = () => {
  if (!state.isReady || frameRequest) return;
  lastTime = performance.now();
  frameRequest = requestAnimationFrame(drawFrame);
};

const maySkipIntro = () => hasTriedToScroll || performance.now() - introStarted > INTRO_PROTECTION;

const setVisible = (isVisible) => {
  state.isVisible = isVisible;
  if (isVisible) wake();
  else updateSound();
};

const listen = () => {
  for (const type of ['wheel', 'touchmove', 'keydown']) {
    window.addEventListener(type, () => (hasTriedToScroll = true), { passive: true });
  }
  window.addEventListener(
    'scroll',
    () => {
      if (!intro.isPlaying || window.scrollY < state.height * 0.1) return;
      if (maySkipIntro()) finishIntro();
      else window.scrollTo(0, 0); // the browser restoring an old position, not the visitor
    },
    { passive: true },
  );
  window.addEventListener(
    'pointermove',
    (event) => {
      const { left, top, width, height } = canvas.getBoundingClientRect();
      state.pointerTargetX = clamp((event.clientX - left) / width);
      state.pointerTargetY = clamp((event.clientY - top) / height);
      state.pointerPresence = lerp(state.pointerPresence, 1, 0.12);
    },
    { passive: true },
  );
  new ResizeObserver(() => {
    resize();
    wake();
  }).observe(byId('opening-stage'));
  new IntersectionObserver(([entry]) =>
    setVisible(entry.isIntersecting && !document.hidden),
  ).observe(section);
  document.addEventListener('visibilitychange', () =>
    setVisible(!document.hidden && section.getBoundingClientRect().bottom > 0),
  );
};

/** Links such as #cars go straight there, so the intro would only be in the way. */
const opensElsewhere = () => {
  const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
  return target !== null && target !== section;
};

const prepare = async () => {
  gl = canvas.getContext('webgl', {
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
  });
  if (!gl) throw new Error('This browser cannot draw with WebGL.');
  const [photo, lightMap] = await Promise.all(IMAGES.map(loadImage));
  resize();
  drawCar = createCar(gl, photo, lightMap);
  if (!reducedMotion) sand = createSand(gl, photo);
};

export const startFilm = async () => {
  intro.isPlaying = !reducedMotion && !opensElsewhere();
  if (intro.isPlaying) {
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  } else {
    state.carVisibility = 1;
    root.classList.add('is-ready');
  }
  resize();
  listen();

  try {
    await prepare();
    state.isReady = true;
    root.classList.add('film-ready');
    wake();
  } catch (error) {
    // The page works without the film: a photo takes its place.
    console.warn('The opening film could not start.', error);
    intro.isPlaying = false;
    root.classList.add('film-failed', 'is-ready');
  }
  sound.setUpSound();
};

/** What the rest of the page may do with the film. */
export const film = {
  sound,
  wideBox,
  stopEngine: sound.stopEngine,

  setScroll({ progress, dissolve, wide }) {
    if (progress > 0.012 && maySkipIntro()) finishIntro();
    state.scroll = progress;
    state.dissolve = dissolve;
    state.wide = wide;
  },

  rev() {
    state.gust = Math.min(1.4, state.gust + 1);
    sound.playRev();
  },

  runEngine(whenDone) {
    const time = state.filmTime % LOOP_LENGTH;
    if (time < 20 || time > 30) state.filmTime = 21;
    sound.playRun(whenDone);
  },

  replayIntro() {
    if (!sand) return;
    introStarted = performance.now();
    hasTriedToScroll = false;
    intro.isPlaying = true;
    intro.time = 0;
    state.carVisibility = 0;
    root.classList.remove('is-ready');
    wake();
  },
};
