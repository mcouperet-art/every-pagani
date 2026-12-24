/* Draws the car, its lights and the smoke. */
import { reducedMotion } from '../lib/dom.js';
import { lerp } from '../lib/math.js';
import { STILL_LIGHT_TIME, exposure, introProgress, lightsAt } from './camera.js';
import { carFragmentShader, carVertexShader } from './shaders.js';
import { INTRO, intro, state } from './state.js';
import { bindTexture, createBuffer, createProgram, toDevicePixels, useBuffer } from './webgl.js';

/** Colour of the air while the sand gathers, at the start and at the end. */
const INTRO_TINTS = [
  [0.07, 0.08, 0.12],
  [0.06, 0.07, 0.12],
];

const introTint = () => {
  const strength = intro.isPlaying ? 1 - state.carVisibility : 0;
  const [from, to] = INTRO_TINTS;
  return from.map((value, index) => lerp(value, to[index], introProgress(INTRO)) * strength);
};

export const createCar = (gl, photo, lightMap) => {
  const program = createProgram(gl, carVertexShader, carFragmentShader, ['position']);
  /** One triangle that covers the screen. */
  const screen = createBuffer(gl, new Float32Array([-1, -1, 3, -1, -1, 3]));
  bindTexture(gl, 0, photo);
  bindTexture(gl, 1, lightMap);
  program.use();
  program.setTexture('photo', 0);
  program.setTexture('lightMap', 1);

  return ({ box, motionBlur }) => {
    const { headlights, backlight, ...lights } = lightsAt(
      reducedMotion ? STILL_LIGHT_TIME : state.filmTime,
    );
    program.use();
    useBuffer(gl, 0, screen, 2);
    program.set({
      ...lights,
      headlights: Math.min(1.6, headlights + state.gust * 0.9),
      backlight: backlight * (0.12 + 0.88 * state.carVisibility),
      box: toDevicePixels(box, state.pixelRatio),
      motionBlur,
      exposure: exposure(),
      introTint: introTint(),
      resolution: [gl.canvas.width, gl.canvas.height],
      pointer: [state.pointerX, state.pointerY],
      pointerPresence: state.pointerPresence,
      time: reducedMotion ? STILL_LIGHT_TIME : state.clock,
      dissolve: state.dissolve,
      gust: state.gust,
      carVisibility: reducedMotion ? 1 : state.carVisibility,
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
};
