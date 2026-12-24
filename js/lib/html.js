const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

class SafeHtml {
  constructor(markup) {
    this.markup = markup;
  }
  toString() {
    return this.markup;
  }
}

const render = (value) => {
  if (value instanceof SafeHtml) return value.markup;
  if (Array.isArray(value)) return value.map(render).join('');
  if (value === null || value === undefined || value === false) return '';
  return String(value).replace(/[&<>"']/g, (character) => ENTITIES[character]);
};

/**
 * Builds markup from a template. Every inserted value is escaped, so text copied from a
 * seller's website can never run as code. Nested `html` results and arrays pass through.
 */
export const html = (strings, ...values) =>
  new SafeHtml(
    strings.reduce((markup, string, index) => markup + render(values[index - 1]) + string),
  );

/** Replaces the contents of an element with an `html` result. */
export const setHtml = (element, content) => {
  element.innerHTML = render(content);
};
