/* Thousands of grains of light: blowing sand that gathers into the car, and dust in a gust. */
import { clamp, lerp, smoothstep } from '../lib/math.js';
import { introProgress, isWideShot, wideBox } from './camera.js';
import { sandFragmentShader, sandVertexShader } from './shaders.js';
import { INTRO, intro, state } from './state.js';
import { createBuffer, createProgram, toDevicePixels, useBuffer } from './webgl.js';

const SAMPLE_WIDTH = 1000;
const SAND_COLOUR = [228, 184, 128];
const ATTRIBUTES = ['sandPosition', 'carPosition', 'sandColour', 'carColour', 'seed'];

const scatterSand = (count) => {
  const positions = new Float32Array(count * 2);
  const colours = new Uint8Array(count * 4);
  for (let i = 0; i < count; i++) {
    const brightness = 0.12 + 0.88 * Math.random() ** 2.2;
    positions.set([Math.random() * 1.2 - 0.1, Math.random()], i * 2);
    colours.set([...SAND_COLOUR.map((channel) => channel * brightness), 255], i * 4);
  }
  return { positions, colours };
};

const readPixels = (image, width, height) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, width, height);
  return context.getImageData(0, 0, width, height).data;
};

/** First index whose running total reaches the target. */
const searchTotals = (totals, target) => {
  let low = 0;
  let high = totals.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (totals[middle] < target) low = middle + 1;
    else high = middle;
  }
  return low;
};

/** Places grains on the car, with more of them on bright parts and along edges. */
const tracePicture = (image, count) => {
  const width = SAMPLE_WIDTH;
  const height = Math.round((width * image.naturalHeight) / image.naturalWidth);
  const pixels = readPixels(image, width, height);

  const luminance = new Float32Array(width * height);
  for (let i = 0; i < luminance.length; i++) {
    const [red, green, blue, alpha] = pixels.subarray(i * 4, i * 4 + 4);
    luminance[i] = (((red * 0.3 + green * 0.55 + blue * 0.15) / 255) * alpha) / 255;
  }

  const totals = new Float32Array(width * height);
  let total = 0;
  for (let i = 0; i < totals.length; i++) {
    if (pixels[i * 4 + 3] > 120) {
      const hasNeighbours = i % width > 0 && i >= width;
      const edge = hasNeighbours
        ? Math.abs(luminance[i] - luminance[i - 1]) + Math.abs(luminance[i] - luminance[i - width])
        : 0;
      total += 0.035 + luminance[i] * 0.6 + edge * 2.4;
    }
    totals[i] = total;
  }

  const positions = new Float32Array(count * 2);
  const colours = new Uint8Array(count * 4);
  for (let i = 0; i < count; i++) {
    const pixel = searchTotals(totals, Math.random() * total);
    const x = ((pixel % width) + Math.random()) / width;
    const y = (Math.floor(pixel / width) + Math.random()) / height;
    const [red, green, blue] = pixels.subarray(pixel * 4, pixel * 4 + 3);
    positions.set([x, y], i * 2);
    // Lifted towards blue, so dark paint still shows as points of light.
    colours.set(
      [red * 0.95 + 56, green * 0.95 + 66.5, blue * 0.95 + 105, 255].map((v) => Math.min(255, v)),
      i * 4,
    );
  }
  return { positions, colours };
};

export const createSand = (gl, carImage) => {
  const count = Math.min(state.width, state.height) < 620 ? 20000 : 46000;
  const program = createProgram(gl, sandVertexShader, sandFragmentShader, ATTRIBUTES);
  const sand = scatterSand(count);
  const car = tracePicture(carImage, count);
  const buffers = {
    sandPositions: createBuffer(gl, sand.positions),
    carPositions: createBuffer(gl, car.positions),
    sandColours: createBuffer(gl, sand.colours),
    carColours: createBuffer(gl, car.colours),
    seeds: createBuffer(gl, Float32Array.from({ length: count * 4 }, Math.random)),
  };
  let wind = 0;
  /** 1 as the intro ends, then down to 0 while the last loose sand blows away. */
  let remaining = 0;

  const strengthNow = () => {
    if (intro.isPlaying) {
      const fadeIn = smoothstep(0, 0.5, intro.time);
      return lerp(1.25, 0.7, smoothstep(INTRO.gatherAt + 2.4, INTRO.end, intro.time)) * fadeIn;
    }
    if (!isWideShot()) return 0;
    const dust = Math.max(remaining, clamp(state.gust * 1.1 - 0.12));
    return 0.6 * (1 - smoothstep(0, 0.4, state.dissolve)) * dust;
  };

  const draw = (elapsed) => {
    wind += (elapsed / 1000) * (1 + state.gust * 3 + (intro.isPlaying ? 0 : 0.6));
    if (!intro.isPlaying) remaining = Math.max(0, remaining - elapsed / 1500);
    const strength = strengthNow();
    if (strength < 0.01) return;

    const { width, height, pixelRatio } = state;
    program.use();
    useBuffer(gl, 0, buffers.sandPositions, 2);
    useBuffer(gl, 1, buffers.carPositions, 2);
    useBuffer(gl, 2, buffers.sandColours, 4, gl.UNSIGNED_BYTE);
    useBuffer(gl, 3, buffers.carColours, 4, gl.UNSIGNED_BYTE);
    useBuffer(gl, 4, buffers.seeds, 4);
    program.set({
      sandBox: toDevicePixels({ x: 0, y: 0, width, height }, pixelRatio),
      carBox: toDevicePixels(wideBox(), pixelRatio),
      resolution: [gl.canvas.width, gl.canvas.height],
      pointer: [state.pointerX, state.pointerY],
      pointerPresence: state.pointerPresence * (intro.isPlaying ? 1 : 0.3),
      gathered: intro.isPlaying ? introProgress(INTRO) : 1,
      time: state.clock,
      wind,
      calm: state.sandCalm,
      strength,
      blowing: intro.isPlaying ? 0 : 1,
      grainSize: pixelRatio * Math.max(0.8, Math.min(height, width * 1.2) / 800),
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.drawArrays(gl.POINTS, 0, intro.isPlaying ? count : Math.floor(count * 0.45));
    gl.disable(gl.BLEND);
    for (let index = 1; index < ATTRIBUTES.length; index++) gl.disableVertexAttribArray(index);
  };

  return { draw, release: () => (remaining = 1) };
};
