/* The layers behind the film panel: a dot per car, the outline of the body, then the V12. */
import { carOutline } from '../data/generated/car-outline.js';
import { cars, countFamily, families } from '../data/cars.js';
import { film } from '../film/film.js';
import { byId, fitCanvas, reducedMotion, smallScreen } from '../lib/dom.js';
import { carTitle } from '../lib/format.js';
import { formatMillions } from '../lib/currency.js';
import { html, setHtml } from '../lib/html.js';
import { clamp, lerp, smoothstep, toRadians } from '../lib/math.js';
import { pointer } from '../lib/pointer.js';
import { createProjection } from '../lib/projection.js';
import { isDialogOpen } from './car-dialog.js';

const TAU = Math.PI * 2;
const GOLDEN_RATIO = 0.61803;
const CURVE_STEPS = 12;
const POINTER_REACH = 22;

/** Where each family gathers (share of the height from the centre) and its colour. */
const HUBS = {
  Zonda: { y: -0.27, colour: '120, 165, 255' },
  Huayra: { y: 0, colour: '255, 150, 105' },
  Utopia: { y: 0.27, colour: '120, 235, 200' },
};
const HUB_X = 0.06;

const FIRING_ORDER = [1, 12, 5, 8, 3, 10, 6, 7, 2, 11, 4, 9];
const CYLINDERS = FIRING_ORDER.length;

const canvas = byId('layers');
const context = canvas.getContext('2d');
const panel = byId('film-panel');
const label = byId('dot-label');

/** Shuffled the same way on every visit, so families are mixed but the picture is stable. */
const shuffledCars = families
  .flatMap((family) => cars.filter((car) => car.family === family))
  .sort((a, b) => ((a.index * 37) % 97) - ((b.index * 37) % 97));

let stage;
let width = 1;
let height = 1;
let hovered = -1;

const ease = (t) => t * t * (3 - 2 * t);
const rgba = (colour, alpha) => `rgba(${colour}, ${alpha})`;

const strokePath = (points, style, lineWidth) => {
  context.beginPath();
  for (const [x, y] of points) context.lineTo(x, y);
  context.strokeStyle = style;
  context.lineWidth = lineWidth;
  context.stroke();
};

const fillDot = (x, y, radius, style) => {
  context.beginPath();
  context.arc(x, y, radius, 0, TAU);
  context.fillStyle = style;
  context.fill();
};

const sample = (steps, pointAt) =>
  Array.from({ length: steps + 1 }, (_, index) => pointAt(index / steps));

/** A rounded rectangle the size of the panel, at some depth. */
const drawFrame = (project, z, scale, alpha) => {
  const radius = 27 / scale;
  const x = width / 2 - radius;
  const y = height / 2 - radius;
  const corners = [
    [x, -y, -90],
    [x, y, 0],
    [-x, y, 90],
    [-x, -y, 180],
  ];
  const outline = corners.flatMap(([cornerX, cornerY, from]) =>
    sample(5, (t) => {
      const angle = toRadians(from + t * 90);
      return project(cornerX + Math.cos(angle) * radius, cornerY + Math.sin(angle) * radius, z);
    }),
  );
  strokePath([...outline, outline[0]], rgba('255, 255, 255', alpha), 1.2);
};

const showLabel = (car) => {
  const price = car.price ? formatMillions(car.price) : 'Price on request';
  setHtml(
    label,
    html`${carTitle(car)}<small
        >${[price, car.country].filter(Boolean).join(', ')}. Click to open</small
      >`,
  );
};

const setHovered = (index) => {
  if (index !== hovered && index >= 0) showLabel(shuffledCars[index]);
  hovered = index;
  label.style.opacity = index >= 0 ? 1 : 0;
  stage.style.cursor = index >= 0 ? 'pointer' : '';
  if (index < 0) return;
  const x = Math.min(pointer.x + 18, width - label.offsetWidth - 12);
  label.style.transform = `translate(${x}px, ${pointer.y - 22}px)`;
};

/** Every car is a dot on the front layer, with a light running back to its family. */
const drawCarDots = ({ project, front, back, time, visible }) => {
  const total = shuffledCars.length;
  let nearest = -1;
  let nearestDistance = POINTER_REACH;

  shuffledCars.forEach((car, index) => {
    const drawn = clamp(visible * 2 - index / total);
    if (drawn <= 0) return;
    const { colour, y: hubY } = HUBS[car.family];
    const isHovered = index === hovered;
    const x = (((index * GOLDEN_RATIO + 0.13) % 1) - 0.5) * width * 0.86;
    const y = ((index + 0.5) / total - 0.5) * height * 0.8;
    const pointAt = (t) => {
      const eased = ease(t);
      return project(
        lerp(x, width * HUB_X, eased ** 2.2),
        lerp(y, hubY * height, eased),
        lerp(front, back, t),
      );
    };

    strokePath(
      sample(CURVE_STEPS, (t) => pointAt(t * drawn)),
      rgba(colour, (isHovered ? 0.95 : 0.2) * visible),
      isHovered ? 1.8 : 0.8,
    );
    const [lightX, lightY] = pointAt(((time * 0.00022 + index * 0.137) % 1) * drawn);
    fillDot(lightX, lightY, 1.5, rgba(colour, 0.9 * visible));

    const [dotX, dotY, size] = project(x, y, front);
    const radius = (isHovered ? 7 : 3.1) * size;
    fillDot(dotX, dotY, radius * 2.4, rgba(colour, 0.22 * visible));
    fillDot(dotX, dotY, radius * 0.8, rgba('255, 255, 255', visible));

    const distance = Math.hypot(pointer.x - dotX, pointer.y - dotY);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = index;
    }
  });

  context.font = '500 18px "Host Grotesk", Inter, sans-serif';
  context.textAlign = 'left';
  context.textBaseline = 'middle';
  for (const [family, { y, colour }] of Object.entries(HUBS)) {
    const [hubX, hubY] = project(width * HUB_X, y * height, back);
    fillDot(hubX, hubY, 5, rgba(colour, visible));
    context.fillStyle = rgba('255, 255, 255', visible);
    context.fillText(`${countFamily(family)} ${family}`, hubX + 13, hubY);
  }

  setHovered(visible > 0.6 && !isDialogOpen() ? nearest : -1);
};

/** The body as thin lines, repeated on three layers. */
const drawOutline = ({ project, front, visible }) => {
  const box = film.wideBox();
  const paths = carOutline.slice(0, Math.ceil(carOutline.length * clamp(visible * 1.25)));
  for (const [depth, alpha] of [
    [1, 0.95],
    [0.78, 0.3],
    [0.55, 0.14],
  ]) {
    context.beginPath();
    for (const path of paths) {
      for (let i = 0; i < path.length; i += 2) {
        const [x, y] = project(
          box.x + path[i] * box.width - width / 2,
          box.y + path[i + 1] * box.height - height / 2,
          front * depth,
        );
        if (i) context.lineTo(x, y);
        else context.moveTo(x, y);
      }
      context.closePath();
    }
    context.strokeStyle = rgba('255, 236, 214', alpha * visible);
    context.lineWidth = 0.9;
    context.stroke();
  }
};

/** Twelve cylinders lighting up in firing order, all driving one crank at the back. */
const drawEngine = ({ project, front, back, time, visible }) => {
  const step = (time * 0.006) % CYLINDERS;
  const cylinderRadius = height * 0.085;
  const crankRadius = height * 0.12;
  const circle = (steps, centreX, centreY, radius, z) =>
    sample(steps, (t) =>
      project(centreX + Math.cos(t * TAU) * radius, centreY + Math.sin(t * TAU) * radius, z),
    );

  for (let index = 0; index < CYLINDERS; index++) {
    const x = ((index % 6) - 2.5) * width * 0.135;
    const y = (index < 6 ? -1 : 1) * height * 0.2;
    const sinceFired = (step - FIRING_ORDER.indexOf(index + 1) + CYLINDERS) % CYLINDERS;
    const glow = reducedMotion ? 0.4 : Math.exp(-sinceFired * 0.75);

    strokePath(
      circle(26, x, y, cylinderRadius, front),
      rgba('255, 255, 255', (0.35 + 0.65 * glow) * visible),
      1.2 + glow * 1.6,
    );
    context.fillStyle = rgba('255, 150, 70', glow * 0.75 * visible);
    context.fill();

    const rod = sample(CURVE_STEPS, (t) => {
      const eased = ease(t);
      return project(lerp(x, 0, eased), lerp(y, 0, eased ** 0.8), lerp(front, back, t));
    });
    const heat = `255, ${Math.trunc(190 - 60 * glow)}, ${Math.trunc(150 - 80 * glow)}`;
    strokePath(rod, rgba(heat, (0.18 + 0.8 * glow) * visible), 1 + glow * 1.4);
  }

  const crankStyle = rgba('255, 255, 255', 0.7 * visible);
  strokePath(circle(40, 0, 0, crankRadius, back), crankStyle, 1.4);
  const angle = time * 0.0031;
  const arm = project(Math.cos(angle) * crankRadius, Math.sin(angle) * crankRadius, back);
  strokePath([project(0, 0, back), arm], crankStyle, 1.4);
};

export const dotUnderPointer = () => shuffledCars[hovered];

export const setUpLayers = (stageElement) => {
  stage = stageElement;
  const fit = () => ({ width, height } = fitCanvas(canvas, context, 1.5));
  new ResizeObserver(fit).observe(canvas);
  fit();
};

/** Tilts the film panel and draws whatever layers belong to this moment of the timeline. */
export const drawLayers = (progress, time) => {
  const open = smoothstep(0.055, 0.15, progress) * (1 - smoothstep(0.655, 0.735, progress));
  const dots = smoothstep(0.12, 0.17, progress) * (1 - smoothstep(0.31, 0.345, progress));
  const outline = smoothstep(0.34, 0.385, progress) * (1 - smoothstep(0.485, 0.52, progress));
  const engine = smoothstep(0.51, 0.555, progress) * (1 - smoothstep(0.64, 0.675, progress));

  const isNarrow = width < 760;
  const turn = lerp(-36, 36, smoothstep(0.24, 0.56, progress));
  const turnY = (turn + (reducedMotion ? 0 : pointer.tiltX * 9)) * open;
  const turnX = (-7 - (reducedMotion ? 0 : pointer.tiltY * 7)) * open;
  const scale = lerp(1, smallScreen.matches && isNarrow ? 0.56 : 0.49, open);
  const lift = -height * (isNarrow ? 0.2 : 0.185) * open;

  panel.style.transform =
    open > 0.001
      ? `translateY(${lift}px) rotateX(${turnX}deg) rotateY(${turnY}deg) scale(${scale})`
      : 'none';
  panel.style.borderRadius = `${open * 30}px`;
  panel.style.opacity = 1 - 0.45 * Math.max(outline, engine);

  context.clearRect(0, 0, width, height);
  if (dots <= 0.01 && hovered >= 0) setHovered(-1);
  if (open < 0.01) return;

  const project = createProjection({ width, height, turnX, turnY, scale, lift });
  const depth = Math.min(width, height * 1.6) * 0.36 * open;
  const front = turnY < 0 ? depth : -depth;
  const back = -front;

  context.lineCap = 'round';
  drawFrame(project, back, scale, 0.22 * open);
  drawFrame(project, front * 0.55, scale, 0.22 * open);
  drawFrame(project, front * 0.78, scale, 0.3 * open);
  drawFrame(project, front, scale, 0.85 * open);

  const layer = { project, front, back, time };
  if (dots > 0.01) drawCarDots({ ...layer, visible: dots });
  if (outline > 0.01) drawOutline({ ...layer, visible: outline });
  if (engine > 0.01) drawEngine({ ...layer, visible: engine });
};
