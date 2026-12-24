import { photos } from '../data/photos.js';
import { html } from './html.js';

export const photoUrl = (id, { small = false } = {}) => `img/${id}${small ? '-s' : ''}.webp`;
export const cutoutUrl = (id, { small = false } = {}) => `c/${id}${small ? '-s' : ''}.webp`;
export const tintOf = (id) => photos[id].studio.tint;
export const ratioOf = (id) => photos[id].studio.ratio;

/** A cut-out car standing in a lit studio. */
export const studio = (id, size) =>
  html`<span class="studio" style="--tint:${tintOf(id)}"
    ><img class="cutout" src="${cutoutUrl(id, size)}" alt=""
  /></span>`;
