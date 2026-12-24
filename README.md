# Every Pagani for sale

Every Pagani publicly listed for sale around the world, in one place.

**Live site: https://mcouperet-art.github.io/every-pagani/**

Plain HTML, CSS and JavaScript modules. No framework, no build step and nothing to install to run it.

## How it is organised

| Path                | What is in it                                                                    |
| ------------------- | -------------------------------------------------------------------------------- |
| `listings.js`       | **The cars.** The only file to change when a listing changes                     |
| `index.html`        | The page. Sections are filled in by JavaScript                                   |
| `css/`              | One stylesheet per section                                                       |
| `js/main.js`        | Starts everything, in order                                                      |
| `js/scroll-loop.js` | The one animation loop. Sections only work while they are on screen              |
| `js/data/`          | Listings turned into car objects, versions, photos and credits                   |
| `js/sections/`      | One module per section: price board, map, ring, car list and so on               |
| `js/film/`          | The opening film: camera, shaders, sand, wind and sound                          |
| `js/lib/`           | Small shared helpers with no knowledge of the page                               |
| `img/`, `c/`        | Photos, and the same cars cut out of their background. `-s` marks the small size |
| `tests/`            | Automatic checks                                                                 |

## Changing a listing

Each line of `rows` in `listings.js` is one car:

```
year|name|price in US dollars|miles|country|link|source|date added|seller|note
```

When a price changes, also add a line to that car in `prices`. If you make a mistake, such as an unknown
source, the tests name the line.

## Working on it

JavaScript modules need a web server, so opening `index.html` directly will not work.

```sh
npm install     # once, for the tools below
npm start       # serve the site on your computer
npm run check   # lint, formatting and tests
```

GitHub runs the same checks on every change.

## Design choices

- **Text from listings is always escaped.** The `html` helper does it, so a seller's text can never run as code.
- **Motion is optional.** With "reduce motion" switched on, the film becomes a still and nothing slides.
- **The film adapts.** It draws fewer pixels on slow machines, and a photo replaces it if WebGL is missing.
- **Same speed on every screen.** Movement depends on time passed, not on frames drawn.

## Credits

Photos are from Wikimedia Commons, and the engine sound is by TvdL Films. The licences and authors are at the
bottom of the site and in `js/data/photos.js`.

Independent project. Not affiliated with Pagani Automobili or any seller.

## Copyright

© 2026 mcouperet-art. All rights reserved.

You are welcome to look at this code. You may not copy, reuse, republish or sell it, or any part of it, without
written permission. See [LICENSE](LICENSE). The photos and the engine sound are not covered by this: they belong
to their authors and keep their own licences.
