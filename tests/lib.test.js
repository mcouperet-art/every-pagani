import assert from 'node:assert/strict';
import { test } from 'node:test';
import { html } from '../js/lib/html.js';
import { clamp, easing, lerp, smoothstep } from '../js/lib/math.js';
import { priceLine } from '../js/lib/price-line.js';
import { createProjection } from '../js/lib/projection.js';

test('html escapes values but not nested templates', () => {
  const attack = '<img src=x onerror="alert(1)">';
  assert.equal(
    String(html`<b title="${attack}">${html`<i>${'a & b'}</i>`}</b>`),
    '<b title="&lt;img src=x onerror=&quot;alert(1)&quot;&gt;"><i>a &amp; b</i></b>',
  );
});

test('html joins lists, keeps zero and skips empty values', () => {
  assert.equal(String(html`${[1, 2].map((n) => html`<li>${n}</li>`)}`), '<li>1</li><li>2</li>');
  assert.equal(String(html`[${0}${null}${undefined}${false}]`), '[0]');
});

test('number helpers', () => {
  assert.equal(clamp(5), 1);
  assert.equal(clamp(-5, -2, 2), -2);
  assert.equal(lerp(10, 20, 0.25), 12.5);
  assert.deepEqual(
    [-1, 0, 0.5, 1, 2].map((value) => smoothstep(0, 1, value)),
    [0, 0, 0.5, 1, 1],
  );
});

test('easing covers the same distance at any frame rate', () => {
  const remainingAfter = (frames, elapsed) => (1 - easing(elapsed, 95)) ** frames;
  assert.ok(Math.abs(remainingAfter(60, 1000 / 60) - remainingAfter(144, 1000 / 144)) < 1e-9);
});

test('the price line steps from the first price to the last', () => {
  const { path, end } = priceLine([100, 200, 150]);
  assert.equal(path, 'M8 52H150V8H292V30');
  assert.deepEqual(end, { x: 292, y: 30 });
});

test('the price line stays level when nothing changed', () => {
  assert.equal(priceLine([100, 100]).path, 'M8 30H292V30');
});

test('projection leaves flat points alone and enlarges near ones', () => {
  const flat = { width: 200, height: 100, turnX: 0, turnY: 0, scale: 1, lift: 0 };
  const project = createProjection(flat);
  assert.deepEqual(project(10, 5, 0), [110, 55, 1]);
  assert.equal(project(10, 5, 800)[2], 2);
});
