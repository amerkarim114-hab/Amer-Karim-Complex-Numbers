// Command line for the complex number rules: one command per line on stdin.
// The output is plain text so verify.py can compare it exactly in every language.
import { createInterface } from 'node:readline';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const X = require('./lib.js');

const FAIL = 'INVALID_INPUT';

function complex(token) {
  const z = X.parse(token);
  if (!z) throw new Error(FAIL);
  return z;
}

function whole(token) {
  const n = Number(token);
  if (!isFinite(n) || Math.floor(n) !== n) throw new Error(FAIL);
  return n;
}

function num(x) {
  if (x === null || x === undefined) return 'null';
  const p = 1000000, n = Math.floor(Math.abs(x) * p + 0.5), s = String(n);
  const padded = s.padStart(7, '0');
  const out = padded.slice(0, padded.length - 6) + '.' + padded.slice(padded.length - 6);
  return (x < 0 && n !== 0 ? '-' : '') + out;
}

function run(line) {
  const parts = line.trim().split(/\s+/);
  const cmd = parts[0];
  if (cmd === 'add' || cmd === 'sub' || cmd === 'mul' || cmd === 'div') {
    const a = complex(parts[1]), b = complex(parts[2]);
    const r = X[cmd](a, b);
    if (!r) throw new Error(FAIL);
    return 'OK ' + X.fmt(r);
  }
  if (cmd === 'conj') return 'OK ' + X.fmt(X.conj(complex(parts[1])));
  if (cmd === 'mod') return 'OK ' + num(X.mod(complex(parts[1])));
  if (cmd === 'arg') {
    const a = X.argDeg(complex(parts[1]));
    if (a === null) throw new Error(FAIL);
    return 'OK ' + num(a);
  }
  if (cmd === 'polar') {
    const r = Number(parts[1]), deg = Number(parts[2]);
    if (!isFinite(r) || !isFinite(deg)) throw new Error(FAIL);
    return 'OK ' + X.fmt(X.fromPolar(r, deg));
  }
  if (cmd === 'pow') {
    const r = X.pow(complex(parts[1]), whole(parts[2]));
    if (!r) throw new Error(FAIL);
    return 'OK ' + X.fmt(r);
  }
  if (cmd === 'roots') {
    const r = X.roots(complex(parts[1]), whole(parts[2]));
    if (!r) throw new Error(FAIL);
    return 'OK ' + r.map(z => X.fmt(z)).join('; ');
  }
  if (cmd === 'ipow') return 'OK ' + X.fmt(X.iPower(whole(parts[1])));
  throw new Error('UNKNOWN_COMMAND ' + cmd);
}

const args = process.argv.slice(2);
const lines = args.length ? [args.join(' ')] : createInterface({ input: process.stdin });
for await (const line of lines) {
  if (!line.trim()) continue;
  try { console.log(run(line)); } catch (error) { console.log('ERROR ' + error.message); }
}
