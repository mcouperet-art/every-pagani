/* Everything the parts of the film share. Positions run from 0 to 1 across the canvas. */
export const state = {
  width: 1,
  height: 1,
  pixelRatio: 1,
  /** Lowered on slow machines, which draws the film with fewer pixels. */
  quality: 1,
  isReady: false,
  isVisible: true,

  /** Seconds of drawing so far. */
  clock: 0,
  /** Seconds into the film. It repeats every LOOP_LENGTH seconds. */
  filmTime: 0,

  // Set by the scroll position.
  scroll: 0,
  dissolve: 0,
  wide: 0,

  // Set by the visitor.
  gust: 0,
  pointerX: 0.5,
  pointerY: 0.42,
  pointerTargetX: 0.5,
  pointerTargetY: 0.42,
  pointerPresence: 0,

  carVisibility: 0,
  sandCalm: 0,
};

/** The sand gathering into the car, once, before the film starts. */
export const intro = { isPlaying: false, time: 0 };

/** Seconds into the intro at which the sand starts to gather, how long it takes, and the end. */
export const INTRO = { gatherAt: 0.55, gatherTime: 2.5, end: 4.5 };
