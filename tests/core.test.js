import test from 'node:test';
import assert from 'node:assert/strict';
import { LIPS_INNER, NUM_LANDMARKS } from '../src/landmarks.js';
import { polygonCentroid } from '../src/mouth-mask.js';
import { OneEuroArray } from '../src/one-euro.js';
import { buildPracticeUrl, makeEmbedCode, readPracticeConfig, safeBookingUrl } from '../src/practice-config.js';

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

test('practice URL carries safe branding and booking options without accepting unsafe destinations', () => {
  const url = buildPracticeUrl('https://demo.example/smile/', {
    name: ' Harbour Dental ', accent: '#336699',
    logo: 'data:image/webp;base64,AAAA', booking: 'https://book.example/visit?site=harbour',
  });
  const config = readPracticeConfig(new URL(url).search);
  assert.equal(config.name, 'Harbour Dental');
  assert.equal(config.accent, '#336699');
  assert.equal(config.logo, 'data:image/webp;base64,AAAA');
  assert.equal(config.booking, 'https://book.example/visit?site=harbour');
  assert.equal(safeBookingUrl('javascript:alert(1)'), '');
  assert.equal(safeBookingUrl('https://user:pass@book.example/'), '');
  assert.equal(readPracticeConfig('?logo=https%3A%2F%2Fevil.example%2Flogo.png').logo, '');
});

test('practice embed preserves the generated URL and emits camera permission markup', () => {
  const url = buildPracticeUrl('https://demo.example/smile/', { name: 'Northstar Dental', accent: '#18796c' });
  const html = makeEmbedCode(url, 'Northstar Dental');
  assert.ok(html.includes(`src="${url.replaceAll('&', '&amp;')}"`));
  assert.ok(html.includes('allow="camera"'));
  assert.ok(html.includes('title="Northstar Dental"'));
  assert.ok(!makeEmbedCode(url, '<script>alert(1)</script>').includes('<script>'));
  assert.ok(makeEmbedCode(url, 'Northstar & Sons').includes('title="Northstar &amp; Sons"'));
});
