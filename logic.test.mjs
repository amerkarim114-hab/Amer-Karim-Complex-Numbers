// The worked examples, asserted on the numbers the page and the four languages share.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const X = require('./lib.js');
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);
const same = (got, re, im, label) => {
  close(got.re, re, 1e-9, `${label} real`);
  close(got.im, im, 1e-9, `${label} imaginary`);
};

test('the four operations on 3+4i and 1-2i', () => {
  const a = X.parse('3+4i'), b = X.parse('1-2i');
  same(X.add(a, b), 4, 2, 'sum');
  same(X.sub(a, b), 2, 6, 'difference');
  same(X.mul(a, b), 11, -2, 'product');
  same(X.div(a, b), -1, 2, 'quotient');
  same(X.mul(X.div(a, b), b), 3, 4, 'quotient times divisor gives the dividend back');
});

test('modulus and argument', () => {
  close(X.mod(X.parse('3+4i')), 5, 1e-12, 'the 3-4-5 triangle');
  close(X.mod(X.parse('-i')), 1, 1e-12, 'pure imaginary');
  close(X.argDeg(X.parse('3+4i')), 53.13010235415598, 1e-9, 'first quadrant');
  close(X.argDeg(X.parse('-1')), 180, 1e-9, 'negative real axis');
  assert.equal(X.argDeg(X.parse('0')), null, 'zero has no argument');
});

test('polar form goes back to the number it came from', () => {
  const z = X.fromPolar(5, 53.13010235415598);
  same(z, 3, 4, 'five at 53.13 degrees');
});

test('de Moivre powers, including a negative one', () => {
  same(X.pow(X.parse('3+4i'), 2), -7, 24, 'square');
  same(X.pow(X.parse('1+i'), -1), 0.5, -0.5, 'reciprocal');
  assert.equal(X.pow(X.parse('3+4i'), 2.5), null, 'a fractional power is refused');
});

test('all n-th roots are spread evenly around the circle', () => {
  const fourth = X.roots(X.parse('1'), 4);
  assert.equal(fourth.length, 4);
  same(fourth[0], 1, 0, 'first root');
  same(fourth[1], 0, 1, 'second root');
  same(fourth[2], -1, 0, 'third root');
  same(fourth[3], 0, -1, 'fourth root');
  const cube = X.roots(X.parse('8'), 3);
  close(cube[0].re, 2, 1e-9, 'real cube root of 8');
  close(cube[1].re, -1, 1e-9, 'second cube root, real part');
  close(cube[1].im, 1.7320508075688772, 1e-9, 'second cube root, imaginary part');
  assert.equal(X.roots(X.parse('1'), 0), null, 'zero roots is refused');
});

test('powers of i repeat every four', () => {
  same(X.iPower(1), 0, 1, 'i');
  same(X.iPower(3), 0, -1, '-i');
  same(X.iPower(4), 1, 0, 'i to the fourth is 1');
  same(X.iPower(-1), 0, -1, 'the cycle runs backwards too');
});

test('the parser reads what a student types', () => {
  same(X.parse('3+4i'), 3, 4, '3+4i');
  same(X.parse('3 - 4i'), 3, -4, 'spaces');
  same(X.parse('-i'), 0, -1, 'bare -i');
  same(X.parse('2i'), 0, 2, 'bare 2i');
  same(X.parse('1.5e2+0.5i'), 150, 0.5, 'scientific notation');
  same(X.parse('\u22123\u22124i'), -3, -4, 'typographic minus');
  same(X.parse('3+4j'), 3, 4, 'j is accepted as i');
  assert.equal(X.parse(''), null, 'empty text');
  assert.equal(X.parse('abc'), null, 'letters');
  assert.equal(X.parse('3+4i+5'), null, 'two real parts');
});

test('every value is written by one rule', () => {
  assert.equal(X.fmt(X.parse('4+2i')), '4 + 2i');
  assert.equal(X.fmt(X.parse('0-1i')), '\u2212i');
  assert.equal(X.fmt(X.parse('0')), '0');
  assert.equal(X.numStr(1.7320508075688772), '1.7321');
});
