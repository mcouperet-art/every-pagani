/* Prices are stored in US dollars. Other currencies use the dated rate in listings.js. */
import { listings } from '../data/cars.js';
import { queryAll } from './dom.js';
import { html, setHtml } from './html.js';
import { readText, writeText } from './storage.js';

const STORAGE_KEY = 'pagani-cur';

export const currencies = {
  USD: { symbol: '$', name: 'US dollars', rate: 1 },
  CAD: { symbol: 'CA$', name: 'Canadian dollars', rate: listings.rates.CAD },
  EUR: { symbol: '€', name: 'Euros', rate: listings.rates.EUR },
  GBP: { symbol: '£', name: 'Pounds', rate: listings.rates.GBP },
};

const saved = readText(STORAGE_KEY);
let code = Object.hasOwn(currencies, saved ?? '') ? saved : 'USD';
const listeners = [];

export const isDollars = () => code === 'USD';

/** Short form for tight spaces, such as $5.99M. */
export const formatMillions = (dollars) => {
  const { symbol, rate } = currencies[code];
  return `${symbol}${((dollars * rate) / 1e6).toFixed(2)}M`;
};

/** Full form. Converted prices are rounded to the thousand and marked as approximate. */
export const formatPrice = (dollars) => {
  const { symbol, rate } = currencies[code];
  if (isDollars()) return symbol + dollars.toLocaleString('en-US');
  const rounded = Math.round((dollars * rate) / 1000) * 1000;
  return `≈ ${symbol}${rounded.toLocaleString('en-US')}`;
};

/** Runs now, and again each time the visitor picks another currency. */
export const onCurrency = (listener) => {
  listeners.push(listener);
  listener();
};

export const setUpCurrencyMenus = () => {
  const menus = queryAll('select.currency');
  for (const menu of menus) {
    setHtml(
      menu,
      Object.entries(currencies).map(
        ([key, { name }]) => html`<option value="${key}">${name}</option>`,
      ),
    );
    menu.value = code;
    menu.addEventListener('change', () => {
      code = menu.value;
      writeText(STORAGE_KEY, code);
      for (const other of menus) other.value = code;
      for (const listener of listeners) listener();
    });
  }
};
