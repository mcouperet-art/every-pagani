import { toRadians } from './math.js';

/** Distance from the eye to the page in pixels. Must match `perspective` in css/opening.css. */
const EYE_DISTANCE = 1600;

/**
 * Projects 3D points to canvas pixels the way CSS does for
 * `translateY(lift) rotateX(turnX) rotateY(turnY) scale(scale)`,
 * so lines drawn on a canvas line up with an element that has that transform.
 *
 * @returns {(x: number, y: number, z: number) => [x: number, y: number, size: number]}
 */
export const createProjection = ({ width, height, turnX, turnY, scale, lift }) => {
  const cosY = Math.cos(toRadians(turnY));
  const sinY = Math.sin(toRadians(turnY));
  const cosX = Math.cos(toRadians(turnX));
  const sinX = Math.sin(toRadians(turnX));

  return (x, y, z) => {
    const sx = x * scale;
    const sy = y * scale;
    const sz = z * scale;
    const turnedX = sx * cosY + sz * sinY;
    const turnedZ = -sx * sinY + sz * cosY;
    const finalY = sy * cosX - turnedZ * sinX;
    const finalZ = sy * sinX + turnedZ * cosX;
    const size = EYE_DISTANCE / (EYE_DISTANCE - finalZ);
    return [width / 2 + turnedX * size, height / 2 + (finalY + lift) * size, size];
  };
};
