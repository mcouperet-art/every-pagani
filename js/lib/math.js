/** Keeps a value between two limits. */
export const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));

/** Blends from one number to another. An amount of 0 gives `from`, 1 gives `to`. */
export const lerp = (from, to, amount) => from + (to - from) * amount;

/** Climbs from 0 to 1 between two edges, with a soft start and a soft landing. */
export const smoothstep = (start, end, value) => {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
};

/**
 * How far to move towards a target this frame. Easing with this instead of a fixed
 * fraction gives the same motion on 60 Hz and 144 Hz screens.
 *
 * @param {number} elapsed milliseconds since the last frame
 * @param {number} settleTime milliseconds to cover about two thirds of the distance
 */
export const easing = (elapsed, settleTime) => 1 - Math.exp(-elapsed / settleTime);

export const toRadians = (degrees) => (degrees * Math.PI) / 180;
