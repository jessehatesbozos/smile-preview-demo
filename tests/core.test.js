import test from 'node:test';
import assert from 'node:assert/strict';
import { LIPS_INNER, NUM_LANDMARKS } from '../src/landmarks.js';
import { polygonCentroid } from '../src/mouth-mask.js';
import { OneEuroArray } from '../src/one-euro.js';

test('face landmark contour references valid Face Landmarker points', () => {
  assert.equal(NUM_LANDMARKS, 478);
  assert.ok(LIPS_INNER.length >= 16);
  assert.ok(LIPS_INNER.every((index) => Number.isInteger(index) && index >= 0 && index < NUM_LANDMARKS));
});

test('mouth polygon centroid averages its normalized landmark coordinates', () => {
  const points = new Float32Array(NUM_LANDMARKS * 2);
  points[78 * 2] = 0.2; points[78 * 2 + 1] = 0.3;
  points[95 * 2] = 0.4; points[95 * 2 + 1] = 0.5;
  const centroid = polygonCentroid(points, [78, 95]);
  assert.ok(Math.abs(centroid.x - 0.3) < 1e-6);
  assert.ok(Math.abs(centroid.y - 0.4) < 1e-6);
});

test('One Euro filter initializes exactly and smooths a later landmark sample', () => {
  const filter = new OneEuroArray(2);
  assert.deepEqual(Array.from(filter.filter([0, 0], 1)), [0, 0]);
  const next = Array.from(filter.filter([1, 1], 1.016));
  assert.ok(next[0] > 0 && next[0] < 1);
  assert.ok(next[1] > 0 && next[1] < 1);
});
