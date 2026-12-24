/** Finds an element that must exist. A typo fails here, by name, and not later as "null". */
export const byId = (id) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`The page has no element with the id "${id}"`);
  return element;
};

export const queryAll = (selector, root = document) => [...root.querySelectorAll(selector)];

const matches = (query) => window.matchMedia(query);

/** True when the visitor asked their device for less motion. Read once, at load. */
export const reducedMotion = matches('(prefers-reduced-motion: reduce)').matches;
export const canHover = matches('(hover: hover)').matches;

/** Live query: check `.matches` each time, because the window can be resized. */
export const smallScreen = matches('(max-width: 760px), (max-height: 620px)');

export const scrollToElement = (element) =>
  element.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });

/** Sizes a canvas for sharp drawing in CSS pixels, and returns that size. */
export const fitCanvas = (canvas, context, maxPixelRatio) => {
  const { clientWidth: width, clientHeight: height } = canvas;
  const ratio = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { width, height };
};
