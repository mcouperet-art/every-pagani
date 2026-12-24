/* Text and blocks that come into focus when they scroll into view. */
import { queryAll, reducedMotion } from './dom.js';
import { html, setHtml } from './html.js';

/** Calls back once per element, the first time it is on screen. */
export const onceVisible = (callback, options) => {
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      callback(target);
    }
  }, options);
  return observer;
};

const observer = reducedMotion
  ? null
  : onceVisible((element) => element.classList.add('is-on'), { rootMargin: '0px 0px -7% 0px' });

/** Shows an element now, or when it scrolls into view if motion is welcome. */
export const reveal = (element) => {
  if (observer) observer.observe(element);
  else element.classList.add('is-on');
};

/**
 * Wraps each word in a span so words can move or light up one at a time.
 * Screen readers still get the sentence whole.
 */
const splitWords = (element, wrapWord) => {
  const text = element.textContent.trim().replace(/\s+/g, ' ');
  element.setAttribute('aria-label', text);
  setHtml(
    element,
    text
      .split(' ')
      .flatMap((word, index) => (index ? [' ', wrapWord(word, index)] : [wrapWord(word, index)])),
  );
};

/** Prepares a paragraph whose words light up while scrolling, and returns the words. */
export const splitForLight = (element) => {
  splitWords(element, (word) => html`<span aria-hidden="true">${word}</span>`);
  element.setAttribute('role', 'text');
  return [...element.children];
};

/** Lights the words from first to last as progress goes from 0 to 1. `spread` is how many glow at once. */
export const lightWords = (words, progress, spread, dimmest = 0) => {
  words.forEach((word, index) => {
    const lit = Math.min(1, Math.max(0, (progress * (words.length + spread) - index) / spread));
    word.style.setProperty('--lit', dimmest + (1 - dimmest) * lit);
  });
};

export const setUpReveals = (headings) => {
  queryAll('.focus-in').forEach(reveal);
  if (reducedMotion) return;
  for (const heading of headings) {
    splitWords(
      heading,
      (word, index) =>
        html`<span class="word" aria-hidden="true" style="--delay:${index * 0.065}s"
          ><span>${word}</span></span
        >`,
    );
    heading.classList.add('rise-in');
    reveal(heading);
  }
};
