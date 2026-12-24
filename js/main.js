/* Starts the page: fills every section with cars, then hands over to the scroll loop. */
import { startFilm } from './film/film.js';
import { setUpCurrencyMenus } from './lib/currency.js';
import { queryAll } from './lib/dom.js';
import { easePointer, setUpPointer } from './lib/pointer.js';
import { setUpReveals } from './lib/reveal.js';
import { startScrollLoop } from './scroll-loop.js';
import { setUpBrowse } from './sections/browse.js';
import { setUpCarDialog } from './sections/car-dialog.js';
import { setUpClosing, setUpFigures } from './sections/closing.js';
import { setUpCursorLabel, updateCursorLabel } from './sections/cursor-label.js';
import { setUpMap } from './sections/map.js';
import { setUpMenu, updateMenu } from './sections/menu.js';
import { modelsScene, setUpModels } from './sections/models.js';
import { openingScene, setUpOpening } from './sections/opening.js';
import { pricesScene, setUpPrices, updatePricePreview } from './sections/prices.js';
import { ringScene, setUpRing } from './sections/ring.js';
import { setUpVersions } from './sections/versions.js';

const HEADINGS = [
  '#prices h2',
  '.model h2',
  '#versions h2',
  '#cars h2',
  '#sold h2',
  '#method h2',
  '#end h2',
  '#footer-title',
].join(', ');

startFilm();
setUpFigures();
setUpCurrencyMenus();
setUpPointer();
setUpMenu();
setUpOpening();
setUpPrices();
setUpModels();
setUpVersions();
setUpRing();
setUpMap();
setUpBrowse();
setUpCarDialog();
setUpReveals(queryAll(HEADINGS));
setUpClosing();
setUpCursorLabel();

startScrollLoop(
  [easePointer, updateCursorLabel, updatePricePreview, updateMenu],
  [openingScene, pricesScene, modelsScene, ringScene],
);
