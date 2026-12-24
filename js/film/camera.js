/* Where the car sits on screen, and how it is lit, at any moment of the film. */
import { reducedMotion } from '../lib/dom.js';
import { clamp, lerp, smoothstep } from '../lib/math.js';
import { intro, state } from './state.js';

export const LOOP_LENGTH = 34;
/** The close-ups end here and the wide shot begins. */
export const WIDE_SHOT_START = 12.6;
/** Width / height of the car picture. */
const CAR_RATIO = 1.8215;
const NO_LIGHT = -9;

/** Moments shown when motion is not welcome. */
const STILL_CAMERA_TIME = 20;
export const STILL_LIGHT_TIME = 24;

/** Close-ups. x and y are the point of the car held at the centre of the screen. */
const CLOSE_UPS = [
  {
    start: 0,
    end: 4.6,
    from: { x: 0.4, y: 0.4, zoom: 2.35 },
    to: { x: 0.56, y: 0.47, zoom: 2.05 },
  },
  {
    start: 4.6,
    end: 8.8,
    from: { x: 0.86, y: 0.56, zoom: 2.25 },
    to: { x: 0.74, y: 0.6, zoom: 2 },
  },
  {
    start: 8.8,
    end: 12.6,
    from: { x: 0.62, y: 0.17, zoom: 2.1 },
    to: { x: 0.47, y: 0.24, zoom: 1.85 },
  },
];
const [HEADLIGHT_SHOT, REAR_SHOT] = CLOSE_UPS;

const loopTime = () => (reducedMotion ? STILL_CAMERA_TIME : state.filmTime % LOOP_LENGTH);
const closeUpAt = (time) => CLOSE_UPS.find(({ start, end }) => time >= start && time < end);
const progressOf = ({ start, end }, time) => (time - start) / (end - start);

/** The whole car, in CSS pixels. */
export const wideBox = () => {
  const { width: screenWidth, height: screenHeight, dissolve, pointerX, pointerY } = state;
  const isPortrait = screenWidth < screenHeight;
  const fitted = isPortrait
    ? screenWidth * 1.32
    : Math.min(screenWidth * 0.86, screenHeight * 1.42);
  const width = fitted * (1 + dissolve * 0.5);
  const height = width / CAR_RATIO;
  return {
    x: screenWidth * (isPortrait ? 0.47 : 0.5) - width / 2 - (pointerX - 0.5) * screenWidth * 0.018,
    y:
      screenHeight * (isPortrait ? 0.42 : 0.445) -
      height / 2 -
      (pointerY - 0.5) * screenHeight * 0.014,
    width,
    height,
  };
};

/** The car box for this frame, and how much to blur it along the camera move. */
export const frameCar = () => {
  const wide = wideBox();
  const time = loopTime();
  const shot = intro.isPlaying ? null : closeUpAt(time);
  if (!shot) return { box: wide, motionBlur: 0 };

  const progress = progressOf(shot, time);
  const at = (key) => lerp(shot.from[key], shot.to[key], progress);
  const closeness = 1 - state.wide;
  const width = wide.width * at('zoom');
  const height = width / CAR_RATIO;
  const x = state.width * 0.5 - width * at('x') - (state.pointerX - 0.5) * 30;
  const y = state.height * 0.46 - height * at('y') - (state.pointerY - 0.5) * 20;

  return {
    box: {
      x: lerp(wide.x, x, closeness),
      y: lerp(wide.y, y, closeness),
      width: lerp(wide.width, width, closeness),
      height: lerp(wide.height, height, closeness),
    },
    motionBlur: (shot.to.x - shot.from.x) * closeness * 0.0028,
  };
};

/** Exposure: dips to black around each cut and at both ends of the loop. */
export const exposure = () => {
  if (intro.isPlaying) return 1;
  const time = loopTime();
  const cuts = CLOSE_UPS.map(({ end }) => smoothstep(0.02, 0.42, Math.abs(time - end)));
  const ends = smoothstep(0, 1.2, time) * (1 - smoothstep(LOOP_LENGTH - 1.2, LOOP_LENGTH, time));
  return lerp(Math.min(1, ...cuts) * ends, 1, state.wide);
};

const closeUpLights = (time) => {
  const shot = closeUpAt(time);
  const progress = progressOf(shot, time);
  const barA = shot === REAR_SHOT ? NO_LIGHT : lerp(0, 1.15, progress);
  if (state.wide > 0.5) {
    return { barA, barB: NO_LIGHT, barC: NO_LIGHT, key: 0.62, headlights: 1, backlight: 1 };
  }
  // The headlights flicker before they catch.
  const flicker =
    smoothstep(0.62, 0.66, progress) * (1 - 0.7 * smoothstep(0.67, 0.7, progress)) +
    smoothstep(0.72, 0.86, progress);
  return {
    barA,
    barB: shot === REAR_SHOT ? lerp(1.25, 0.35, progress) : NO_LIGHT,
    barC: NO_LIGHT,
    key: 0.05,
    headlights: shot === HEADLIGHT_SHOT ? flicker : 0,
    backlight: 0.5,
  };
};

const wideLights = (time) => {
  const flicker =
    smoothstep(7.6, 7.75, time) * (1 - 0.8 * smoothstep(7.8, 7.95, time)) +
    smoothstep(8.2, 8.8, time);
  return {
    barA: lerp(-0.6, 1.9, smoothstep(0.2, 6, time)),
    barB: lerp(1.8, -0.8, smoothstep(5, 11, time)),
    barC: lerp(-0.6, 1.8, smoothstep(13, 20, time)),
    key: Math.max(0.1 + 0.55 * smoothstep(7, 10.5, time), state.wide * 0.62),
    headlights: Math.max(flicker * (1 - smoothstep(19.5, 21, time)), state.wide),
    backlight: Math.max(0.4 + 0.6 * smoothstep(1, 5, time), state.wide),
  };
};

/**
 * Light levels for this moment. `barA`, `barB` and `barC` are positions of the light bars
 * that travel along the car, from 0 at the nose to 1 at the tail.
 */
export const lightsAt = (filmTime) => {
  const time = filmTime % LOOP_LENGTH;
  const isCloseUp = time < WIDE_SHOT_START && state.wide < 0.999;
  return isCloseUp ? closeUpLights(time) : wideLights(time - WIDE_SHOT_START);
};

/** True while the whole car is in view and not fading at either end of the loop. */
export const isWideShot = () => {
  const time = state.filmTime % LOOP_LENGTH;
  return state.wide > 0.5 || (time > 13 && time < LOOP_LENGTH - 1);
};

export const introProgress = ({ gatherAt, gatherTime }) =>
  clamp((intro.time - gatherAt) / gatherTime);
