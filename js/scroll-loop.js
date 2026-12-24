/* One animation loop for the whole page. Sections only work while they are on screen. */
import { reducedMotion } from './lib/dom.js';
import { easing, lerp } from './lib/math.js';

/** The longest step an animation may take, so nothing jumps after the tab was in the background. */
const LONGEST_FRAME = 50;
const SETTLE_TIME = 95;

/**
 * @typedef {object} Frame
 * @property {number} y scroll position, eased
 * @property {number} viewport height of the window
 * @property {number} time milliseconds since the page opened
 * @property {number} elapsed milliseconds since the last frame
 *
 * @typedef {object} Scene
 * @property {HTMLElement} element
 * @property {(frame: Frame) => void} update
 */

const easeScroll = (y, viewport, elapsed) => {
  const { scrollY } = window;
  const distance = Math.abs(scrollY - y);
  const isJump = distance > viewport * 3; // a menu link or the End key
  if (reducedMotion || distance < 0.3 || isJump) return scrollY;
  return lerp(y, scrollY, easing(elapsed, SETTLE_TIME));
};

/**
 * @param {((frame: Frame) => void)[]} everyFrame things that always need updating
 * @param {Scene[]} scenes things that only need updating while near the screen
 */
export const startScrollLoop = (everyFrame, scenes) => {
  let y = window.scrollY;
  let lastTime = 0;
  let isFirst = true;

  const tick = (time) => {
    const elapsed = Math.min(LONGEST_FRAME, time - lastTime || 16);
    const viewport = window.innerHeight;
    lastTime = time;
    y = easeScroll(y, viewport, elapsed);

    const frame = { y, viewport, time, elapsed };
    for (const update of everyFrame) update(frame);
    for (const { element, update } of scenes) {
      const top = element.offsetTop;
      if (isFirst || (y + viewport > top && y < top + element.offsetHeight)) update(frame);
    }
    isFirst = false;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
