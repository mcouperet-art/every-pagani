/* Wind, as in a tunnel: threads of smoke that follow the bodywork. */
import { clamp, lerp, smoothstep } from '../lib/math.js';
import { intro, state } from './state.js';
import { windGuides } from './wind-guides.js';

const START = -0.7;
const END = 1.9;
const SPAN = END - START;
const SAMPLES = 208;
const RODS = 34;
const THREAD_POINTS = 11;
const COLOURS = ['196, 212, 255', '255, 220, 178'];

/** Three overlapping strokes per thread, so both ends fade into the air. */
const STROKES = [
  { from: 0, to: THREAD_POINTS, opacity: 0.3, width: 1 },
  { from: 2, to: THREAD_POINTS - 1, opacity: 0.38, width: 1.15 },
  { from: 5, to: THREAD_POINTS - 2, opacity: 0.46, width: 1.3 },
];

/** Turns the few points of a guide into a smooth, evenly spaced list of heights. */
const sampleGuide = (points) => {
  const last = points.length - 1;
  const slopes = points.map((_, index) => {
    const [x0, y0] = points[Math.max(0, index - 1)];
    const [x1, y1] = points[Math.min(last, index + 1)];
    return (y1 - y0) / (x1 - x0 || 1);
  });

  let segment = 0;
  const heights = Float32Array.from({ length: SAMPLES }, (_, index) => {
    const x = START + (SPAN * index) / (SAMPLES - 1);
    while (segment < last - 1 && x > points[segment + 1][0]) segment++;
    const [x0, y0] = points[segment];
    const [x1, y1] = points[segment + 1];
    const length = x1 - x0;
    const t = (x - x0) / length;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * y0 +
      (t3 - 2 * t2 + t) * length * slopes[segment] +
      (3 * t2 - 2 * t3) * y1 +
      (t3 - t2) * length * slopes[segment + 1]
    );
  });

  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < SAMPLES - 1; i++) {
      heights[i] = (heights[i - 1] + 2 * heights[i] + heights[i + 1]) / 4;
    }
  }
  return heights;
};

const guides = windGuides.map(sampleGuide);
const lastGuide = guides.length - 1;

/** Height of the wind at x, for a thread that may run between two guides. */
const flowHeight = (x, guide) => {
  const position = clamp((x - START) / SPAN) * (SAMPLES - 1.001);
  const index = Math.floor(position);
  const heightOn = (number) => {
    const heights = guides[clamp(number, 0, lastGuide)];
    return lerp(heights[index], heights[index + 1], position - index);
  };
  const base = Math.min(lastGuide - 1, Math.floor(guide));
  const t = guide - base;
  const [a, b, c, d] = [base - 1, base, base + 1, base + 2].map(heightOn);
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
};

const createThread = (startAnywhere) => {
  const rod = Math.floor(Math.random() * RODS);
  return {
    guide: ((rod + 0.5) / RODS) * lastGuide + (Math.random() - 0.5) * 0.07,
    x: startAnywhere ? START + Math.random() * SPAN : START - Math.random() * 0.5,
    speed: 0.82 + Math.random() * 0.36,
    length: 0.16 + Math.random() * 0.34,
    phase: Math.random() * Math.PI * 2,
    opacity: 0.35 + 0.65 * Math.random() ** 1.5,
    colour: COLOURS[rod % 5 === 0 ? 1 : 0],
  };
};

export const createWind = (canvas) => {
  const context = canvas.getContext('2d');
  let threads = [];

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.25);
    canvas.width = state.width * ratio;
    canvas.height = state.height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    threads = Array.from({ length: state.width < 700 ? 120 : 270 }, () => createThread(true));
  };

  /** One point of a thread: on its path, loose behind the car, pushed aside by the pointer. */
  const pointOn = (thread, x, box, strength) => {
    const time = state.clock;
    const wake = smoothstep(0.98, 1.75, x);
    const flutter =
      Math.sin(x * 9 - time * 4.2 + thread.phase) * 0.02 +
      Math.sin(x * 21 - time * 7 + thread.phase * 2) * 0.008;
    const y =
      flowHeight(x, thread.guide) +
      wake * flutter * (1 + strength * 0.6) +
      Math.sin(x * 3.1 - time * 0.8 + thread.phase) * 0.0022;

    const screenX = box.x + x * box.width;
    const screenY = box.y + y * box.height;
    const awayX = screenX - state.pointerX * state.width;
    const awayY = screenY - state.pointerY * state.height;
    const reach = Math.min(state.width, state.height) * 0.17;
    const push = Math.exp(-(awayX ** 2 + awayY ** 2) / reach ** 2) * state.pointerPresence;
    return [screenX + awayX * push * 0.1, screenY + awayY * push * 0.62];
  };

  const strokeThread = (points, colour, opacity) => {
    for (const stroke of STROKES) {
      context.beginPath();
      context.moveTo(...points[stroke.from]);
      for (let i = stroke.from + 1; i < stroke.to; i++) {
        const [x, y] = points[i];
        const [nextX, nextY] = points[i + 1];
        context.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
      }
      context.lineTo(...points[stroke.to]);
      context.strokeStyle = `rgba(${colour}, ${opacity * stroke.opacity})`;
      context.lineWidth = stroke.width;
      context.stroke();
    }
  };

  const draw = (elapsed, box) => {
    context.clearRect(0, 0, state.width, state.height);
    const strength = Math.min(1.6, state.gust + state.dissolve * 1.1);
    const visible =
      (intro.isPlaying ? smoothstep(0.55, 1, state.carVisibility) : 1) *
      (1 - 0.75 * state.dissolve) *
      (0.44 + 0.3 * Math.min(1, strength));
    if (visible < 0.01) return;

    const speed = elapsed * 0.00034 * (1 + strength * 1.9);
    context.globalCompositeOperation = 'lighter';
    context.lineCap = 'round';
    context.lineJoin = 'round';

    threads.forEach((thread, index) => {
      // Air speeds up over the top of the car.
      const lift = 0.5 * Math.exp(-(((thread.x - 0.5) * 2.6) ** 2)) * (thread.guide < 6 ? 1 : 0.45);
      thread.x += speed * thread.speed * (1 + lift);
      const length = thread.length * (1 + strength * 0.5);
      if (thread.x - length > END) {
        threads[index] = createThread(false);
        return;
      }

      const points = Array.from({ length: THREAD_POINTS + 1 }, (_, point) =>
        pointOn(thread, thread.x - length * (1 - point / THREAD_POINTS), box, strength),
      );
      if (points.at(-1)[0] < -60 || points[0][0] > state.width + 60) return;

      const ends =
        smoothstep(START, START + 0.45, thread.x) *
        (1 - smoothstep(1.35, END, thread.x - length * 0.4));
      strokeThread(points, thread.colour, ends * thread.opacity * visible);
    });
  };

  return { draw, resize };
};
