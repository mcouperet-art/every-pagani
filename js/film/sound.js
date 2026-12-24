/* The wind, and a recorded Huayra. Browsers stay silent until the first click, tap or key. */
import { revLoudness, runLoudness } from '../data/generated/engine-loudness.js';
import { clamp, smoothstep } from '../lib/math.js';
import { readText, writeText } from '../lib/storage.js';
import { state } from './state.js';

const STORAGE_KEY = 'pagani-mute';
const VOLUME = 0.9;
const LOUDNESS_RATE = 20;
const RECORDINGS = {
  run: { url: 'assets/sound/engine-run.mp3', loudness: runLoudness, volume: 1 },
  rev: { url: 'assets/sound/engine-rev.mp3', loudness: revLoudness, volume: 0.8 },
};

let muted = readText(STORAGE_KEY) === '1';
/** Everything that exists once the audio system has started. */
let audio = null;
let loading = null;
/** The recording playing now. */
let playing = null;
/** Told when the long engine run stops for any reason. */
let onRunEnd = null;

const createGain = (context, value) => {
  const gain = context.createGain();
  gain.gain.value = value;
  return gain;
};

const createFilter = (context, sharpness, frequency) => {
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = sharpness;
  filter.frequency.value = frequency;
  return filter;
};

/** Three seconds of soft noise, the raw material for wind. */
const createNoise = (context) => {
  const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
  const samples = buffer.getChannelData(0);
  let level = 0;
  for (let i = 0; i < samples.length; i++) {
    level = level * 0.97 + (Math.random() * 2 - 1) * 0.03;
    samples[i] = level * 9;
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
};

const fetchRecording = async (context, { url }) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return context.decodeAudioData(await response.arrayBuffer());
};

const start = async () => {
  const context = new AudioContext();
  const compressor = context.createDynamicsCompressor();
  compressor.threshold.value = -10;
  compressor.ratio.value = 3;
  const output = createGain(context, muted ? 0 : VOLUME);
  compressor.connect(output).connect(context.destination);

  // Two bands of the same noise: a low rush, and a thin whistle above it.
  const noise = createNoise(context);
  const createBand = (sharpness, frequency) => {
    const filter = createFilter(context, sharpness, frequency);
    const gain = createGain(context, 0);
    noise.connect(filter).connect(gain).connect(compressor);
    return { frequency: filter.frequency, gain: gain.gain };
  };
  const rush = createBand(0.6, 350);
  const whistle = createBand(2.2, 900);
  noise.start();

  const engine = createGain(context, 0);
  engine.connect(compressor);
  audio = { context, output, rush, whistle, engine, recordings: null };

  const [run, rev] = await Promise.all(
    [RECORDINGS.run, RECORDINGS.rev].map((recording) => fetchRecording(context, recording)),
  );
  audio.recordings = { run, rev };
};

/** Starts loading once, and tries again next time if it failed. */
const load = () => {
  loading ??= start().catch((error) => {
    console.warn('The sound could not be loaded.', error);
    audio?.context.close();
    audio = null;
    loading = null;
  });
  return loading;
};

const wake = () => {
  load();
  if (!muted && audio?.context.state === 'suspended') audio.context.resume();
};

const fadeOut = ({ gain, source }, settleTime, stopAfter) => {
  const now = audio.context.currentTime;
  gain.gain.setTargetAtTime(0, now, settleTime);
  source.stop(now + stopAfter);
};

const tellRunEnded = () => {
  const listener = onRunEnd;
  onRunEnd = null;
  listener?.();
};

const play = (name) => {
  const { context, engine, recordings } = audio;
  const { volume, loudness } = RECORDINGS[name];
  if (playing) fadeOut(playing, 0.06, 0.43);

  const source = context.createBufferSource();
  source.buffer = recordings[name];
  const gain = createGain(context, volume);
  source.connect(gain).connect(engine);
  const startedAt = context.currentTime + 0.03;
  source.start(startedAt);

  const current = { name, source, gain, startedAt, loudness };
  playing = current;
  source.onended = () => {
    if (playing !== current) return;
    playing = null;
    tellRunEnded();
  };
};

const isReady = async () => {
  await load();
  if (!audio?.recordings) return false;
  audio.context.resume();
  return true;
};

export const isPlaying = () => playing !== null;
export const isMuted = () => muted;

export const setMuted = (value) => {
  if (value === muted) return;
  muted = value;
  writeText(STORAGE_KEY, muted ? '1' : '0');
  audio?.output.gain.setTargetAtTime(muted ? 0 : VOLUME, audio.context.currentTime, 0.12);
  if (!muted) wake();
};

/** Plays the long run. `whenDone` is called once, however it ends. */
export const playRun = async (whenDone) => {
  onRunEnd = null;
  if (!(await isReady())) return whenDone();
  play('run');
  onRunEnd = whenDone;
};

export const playRev = async () => {
  if (muted || !(await isReady())) return;
  play('rev');
  tellRunEnded();
};

export const stopEngine = () => {
  onRunEnd = null;
  if (!playing) return;
  fadeOut(playing, 0.09, 0.6);
  playing = null;
};

/** Matches the sound to the picture. `presence` is 1 with the opening in view and 0 past it. */
export const updateSound = (presence) => {
  if (!audio) return;
  const { context, rush, whistle, engine } = audio;
  const now = context.currentTime;

  // The recording's own loudness drives the wind and the headlights.
  if (playing) {
    const loudness = playing.loudness[Math.floor((now - playing.startedAt) * LOUDNESS_RATE)] ?? 0;
    state.gust = Math.max(state.gust, loudness * 1.45);
  }

  const { clock } = state;
  const gust = Math.min(1.4, state.gust);
  const storm = Math.sin(Math.PI * state.dissolve);
  const swell = 0.5 + 0.5 * Math.sin(clock * 0.53) * Math.sin(clock * 0.19 + 1);
  const howl = Math.max(0, Math.sin(clock * 0.31 + 2)) ** 3;
  const follow = (parameter, value, settleTime) =>
    parameter.setTargetAtTime(value, now, settleTime);

  follow(rush.frequency, 240 + 230 * swell + gust * 520 + storm * 420, 0.3);
  follow(rush.gain, presence * (0.17 + 0.1 * swell + gust * 0.14 + storm * 0.2), 0.25);
  follow(whistle.frequency, 700 + 500 * swell + gust * 700 + storm * 600, 0.4);
  follow(whistle.gain, presence * (0.05 + 0.12 * howl + gust * 0.1 + storm * 0.16), 0.35);
  const engineLevel = playing?.name === 'rev' ? 1 : clamp(1 - state.scroll * 3.2);
  follow(engine.gain, presence * engineLevel, 0.06);
};

export const presenceOf = (bottomEdge) => smoothstep(0.06, 0.85, bottomEdge / state.height);

export const setUpSound = () => {
  for (const type of ['pointerdown', 'pointerup', 'keydown', 'touchend']) {
    window.addEventListener(type, wake, { passive: true });
  }
  load(); // decoded early, so the first click revs at once
};
