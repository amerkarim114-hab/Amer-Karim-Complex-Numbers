import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const X = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);
const sameZ = (got, want, tol, label) => {
  close(got.re, want.re, tol, `${label} real`);
  close(got.im, want.im, tol, `${label} imaginary`);
};

test("parsing the ways a student writes a complex number", () => {
  sameZ(X.parse("3+4i"), { re: 3, im: 4 }, 1e-12, "3+4i");
  sameZ(X.parse("3 - 4i"), { re: 3, im: -4 }, 1e-12, "3 - 4i");
  sameZ(X.parse("i"), { re: 0, im: 1 }, 1e-12, "i");
  sameZ(X.parse("-i"), { re: 0, im: -1 }, 1e-12, "-i");
  sameZ(X.parse("2i"), { re: 0, im: 2 }, 1e-12, "2i");
  sameZ(X.parse("5"), { re: 5, im: 0 }, 1e-12, "a real number");
  sameZ(X.parse("1.5e2+0.5i"), { re: 150, im: 0.5 }, 1e-9, "scientific notation");
  sameZ(X.parse("−3−4i"), { re: -3, im: -4 }, 1e-12, "typographic minus");
  sameZ(X.parse("3+4j"), { re: 3, im: 4 }, 1e-12, "j is accepted as i");
});

test("bad input is refused by returning null", () => {
  assert.equal(X.parse(""), null);
  assert.equal(X.parse("abc"), null);
  assert.equal(X.parse("3+4i+5"), null, "two real parts");
  assert.equal(X.parse("2i+3i"), null, "two imaginary parts");
});

test("the four operations", () => {
  const a = X.C(3, 4), b = X.C(1, -2);
  sameZ(X.add(a, b), { re: 4, im: 2 }, 1e-12, "sum");
  sameZ(X.sub(a, b), { re: 2, im: 6 }, 1e-12, "difference");
  sameZ(X.mul(a, b), { re: 11, im: -2 }, 1e-12, "product");
  const q = X.div(a, b);
  sameZ(q, { re: -1, im: 2 }, 1e-12, "quotient");
  sameZ(X.mul(q, b), a, 1e-9, "quotient times divisor returns the dividend");
});

test("division by zero is refused", () => {
  assert.equal(X.div(X.C(1, 2), X.C(0, 0)), null);
});

test("conjugate, modulus and argument", () => {
  const a = X.C(3, 4);
  sameZ(X.conj(a), { re: 3, im: -4 }, 1e-12, "conjugate");
  close(X.mod(a), 5, 1e-12, "3-4-5");
  close(X.argDeg(a), 53.130102, 1e-6, "argument");
  close(X.argDeg(X.C(-1, 0)), 180, 1e-12, "negative real axis");
  assert.equal(X.argDeg(X.C(0, 0)), null, "zero has no argument");
  sameZ(X.mul(a, X.conj(a)), { re: 25, im: 0 }, 1e-12, "z times its conjugate is |z| squared");
});

test("polar form round trip", () => {
  const z = X.fromPolar(2, 60);
  close(X.mod(z), 2, 1e-12, "modulus");
  close(X.argDeg(z), 60, 1e-9, "argument");
  sameZ(X.fromPolar(1, 90), { re: 0, im: 1 }, 1e-12, "i");
  sameZ(X.fromPolar(1, 180), { re: -1, im: 0 }, 1e-12, "minus one");
});

test("de Moivre powers", () => {
  sameZ(X.pow(X.C(1, 1), 2), { re: 0, im: 2 }, 1e-12, "(1+i)^2 = 2i");
  sameZ(X.pow(X.C(1, 1), 8), { re: 16, im: 0 }, 1e-9, "(1+i)^8 = 16");
  sameZ(X.pow(X.C(0, 1), 4), { re: 1, im: 0 }, 1e-12, "i^4 = 1");
  const inv = X.pow(X.C(0, 1), -1);
  sameZ(inv, { re: 0, im: -1 }, 1e-12, "i^-1 = -i");
  sameZ(X.pow(X.C(0, 0), 0), { re: 1, im: 0 }, 1e-12, "0^0 = 1 by convention here");
  assert.equal(X.pow(X.C(0, 0), -1), null, "0^-1 is refused");
  assert.equal(X.pow(X.C(1, 1), 1.5), null, "fractional powers are refused");
});

test("powers of i cycle", () => {
  assert.deepEqual(X.iPower(0), { re: 1, im: 0 });
  assert.deepEqual(X.iPower(1), { re: 0, im: 1 });
  assert.deepEqual(X.iPower(2), { re: -1, im: 0 });
  assert.deepEqual(X.iPower(3), { re: 0, im: -1 });
  assert.deepEqual(X.iPower(4), { re: 1, im: 0 });
  assert.deepEqual(X.iPower(-1), { re: 0, im: -1 });
  assert.equal(X.iPower(1.5), null);
});

test("n-th roots come back to the number when raised again", () => {
  const z = X.C(1, 1);
  for (const n of [2, 3, 4, 5, 8]) {
    const rs = X.roots(z, n);
    assert.equal(rs.length, n, `${n} roots`);
    for (const r of rs) {
      const back = X.pow(r, n);
      sameZ(back, z, 1e-9, `root of ${n} powered back`);
    }
  }
  const cube = X.roots(X.C(8, 0), 3);
  const reals = cube.map(r => Math.round(r.re * 1e6) / 1e6).sort((a, b) => a - b);
  assert.deepEqual(reals, [-1, -1, 2], "cube roots of 8 are 2 and two complex ones");
  assert.equal(X.roots(X.C(0, 0), 3).length, 1, "zero has one root");
  assert.equal(X.roots(z, 0), null);
  assert.equal(X.roots(z, 2.5), null);
});

test("formatting", () => {
  assert.equal(X.fmt(X.C(3, 4)), "3 + 4i");
  assert.equal(X.fmt(X.C(3, -4)), "3 − 4i");
  assert.equal(X.fmt(X.C(0, 1)), "i");
  assert.equal(X.fmt(X.C(0, -1)), "−i");
  assert.equal(X.fmt(X.C(5, 0)), "5");
  assert.equal(X.fmt(X.C(0, 2)), "2i");
});

test("arithmetic identities hold over 200 seeded pairs", () => {
  let seed = 9001;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 200; i += 1) {
    const a = X.C(Math.round((rnd() * 20 - 10) * 100) / 100, Math.round((rnd() * 20 - 10) * 100) / 100);
    const b = X.C(Math.round((rnd() * 20 - 10) * 100) / 100, Math.round((rnd() * 20 - 10) * 100) / 100);
    sameZ(X.add(a, b), X.add(b, a), 1e-12, "addition commutes");
    sameZ(X.mul(a, b), X.mul(b, a), 1e-9, "multiplication commutes");
    sameZ(X.sub(a, b), { re: -(b.re - a.re), im: -(b.im - a.im) }, 1e-9, "difference flips");
    close(X.mod(X.mul(a, b)), X.mod(a) * X.mod(b), 1e-9, "|ab| = |a||b|");
    if (X.mod(b) > 1e-9) sameZ(X.mul(X.div(a, b), b), a, 1e-7, "division undoes multiplication");
  }
});
