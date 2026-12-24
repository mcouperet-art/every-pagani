/* Browser storage throws in private windows and when it is full. The site works without it. */

export const readText = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const writeText = (key, text) => {
  try {
    localStorage.setItem(key, text);
  } catch {
    // Nothing to do: the choice simply is not remembered.
  }
};

export const readJson = (key, fallback) => {
  try {
    return JSON.parse(readText(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export const writeJson = (key, value) => writeText(key, JSON.stringify(value));
