/* One place that knows where the pointer is, for every effect that follows it. */
import { lerp } from './math.js';

export const pointer = {
  x: window.innerWidth / 2,
  y: window.innerHeight / 2,
  /** Slightly behind the real pointer, for things that trail it. */
  trailX: window.innerWidth / 2,
  trailY: window.innerHeight / 2,
  /** Eased distance from the centre of the window, from -0.5 to 0.5. */
  tiltX: 0,
  tiltY: 0,
};

/** Moves the eased values one frame closer to the pointer. */
export const easePointer = () => {
  pointer.trailX = lerp(pointer.trailX, pointer.x, 0.2);
  pointer.trailY = lerp(pointer.trailY, pointer.y, 0.2);
  pointer.tiltX = lerp(pointer.tiltX, pointer.x / window.innerWidth - 0.5, 0.07);
  pointer.tiltY = lerp(pointer.tiltY, pointer.y / window.innerHeight - 0.5, 0.07);
};

const setStudioLight = (studio, { left, top, width, height }) => {
  const x = (pointer.x - left) / width;
  const y = (pointer.y - top) / height;
  studio.style.setProperty('--light-x', `${x * 100}%`);
  studio.style.setProperty('--light-y', `${y * 100}%`);
  studio.style.setProperty('--tilt-x', x - 0.5);
  studio.style.setProperty('--tilt-y', y - 0.5);
};

export const setUpPointer = () => {
  let litStudio = null;

  window.addEventListener(
    'pointermove',
    (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;

      const studio = event.target.closest?.('.studio') ?? null;
      if (litStudio && litStudio !== studio) {
        litStudio.style.setProperty('--tilt-x', 0);
        litStudio.style.setProperty('--tilt-y', 0);
      }
      litStudio = studio;
      if (studio) setStudioLight(studio, studio.getBoundingClientRect());
    },
    { passive: true },
  );
};

/**
 * Calls back with the horizontal distance while the visitor drags across an element.
 * The element has the class `is-dragging` once the drag is clearly not a click.
 */
export const onDrag = (element, { accepts = () => true, threshold, start, move, end }) => {
  let drag = null;

  element.addEventListener('pointerdown', (event) => {
    if (!accepts(event)) return;
    drag = { startX: event.clientX, lastX: event.clientX, travelled: 0 };
    start?.();
  });
  window.addEventListener('pointermove', (event) => {
    if (!drag) return;
    const step = event.clientX - drag.lastX;
    drag.lastX = event.clientX;
    drag.travelled += Math.abs(step);
    if (drag.travelled > threshold) element.classList.add('is-dragging');
    move({ step, total: event.clientX - drag.startX, y: event.clientY });
  });
  for (const type of ['pointerup', 'pointercancel']) {
    window.addEventListener(type, () => {
      if (!drag) return;
      const total = drag.lastX - drag.startX;
      drag = null;
      end(total);
    });
  }

  return { isActive: () => drag !== null };
};

export const releaseDrag = (element, delay) =>
  setTimeout(() => element.classList.remove('is-dragging'), delay);
