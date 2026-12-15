(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.CplxLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function fin(x) { return typeof x === 'number' && isFinite(x); }
  function clean(x) { return Math.abs(x) < 1e-12 ? 0 : x; }
  function C(re, im) { return { re: re, im: im || 0 }; }
  // parse "3+4i", "3 - 4i", "-i", "2i", "5", "i", "1.5e2+0.5i"
  function parse(str) {
    var s = String(str).replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/j/gi, 'i');
    if (!s) return null;
    if (!/^[0-9eE.+\-i]+$/.test(s)) return null;
    var terms = s.match(/[+-]?[^+-]+(?:[eE][+-]?[^+-]+)?/g);
    // rejoin exponent splits: handle by manual scan instead
    terms = []; var cur = '';
    for (var k = 0; k < s.length; k++) {
      var ch = s[k];
      if ((ch === '+' || ch === '-') && cur !== '' && !/[eE]$/.test(cur)) { terms.push(cur); cur = ch; }
      else cur += ch;
    }
    if (cur) terms.push(cur);
    var re = 0, im = 0, seenRe = false, seenIm = false;
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i];
      if (/i$/.test(t)) {
        if (seenIm) return null;
        var body = t.slice(0, -1);
        var v = body === '' || body === '+' ? 1 : (body === '-' ? -1 : Number(body));
        if (!fin(v)) return null;
        im = v; seenIm = true;
      } else {
        if (seenRe) return null;
        var n = Number(t);
        if (!fin(n)) return null;
        re = n; seenRe = true;
      }
    }
    return C(re, im);
  }
  function add(a, b) { return C(a.re + b.re, a.im + b.im); }
  function sub(a, b) { return C(a.re - b.re, a.im - b.im); }
  function mul(a, b) { return C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re); }
  function div(a, b) {
    var d = b.re * b.re + b.im * b.im;
    if (d === 0) return null;
    return C((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
  }
  function conj(a) { return C(a.re, -a.im); }
  // sqrt(re*re + im*im) rather than Math.hypot: every language runs the same three operations.
  function mod(a) { return Math.sqrt(a.re * a.re + a.im * a.im); }
  function argDeg(a) {
    if (a.re === 0 && a.im === 0) return null;
    return Math.atan2(a.im, a.re) * 180 / Math.PI;
  }
  function fromPolar(r, deg) { var t = deg * Math.PI / 180; return C(clean(r * Math.cos(t)), clean(r * Math.sin(t))); }
  // integer power by de Moivre (n may be negative); 0^n handled
  function pow(a, n) {
    if (Math.floor(n) !== n) return null;
    if (a.re === 0 && a.im === 0) return n > 0 ? C(0, 0) : (n === 0 ? C(1, 0) : null);
    var r = Math.pow(mod(a), n), t = Math.atan2(a.im, a.re) * n;
    return C(clean(r * Math.cos(t)), clean(r * Math.sin(t)));
  }
  // all n-th roots
  function roots(a, n) {
    if (!(n >= 1) || Math.floor(n) !== n) return null;
    if (n > 1000) return null;   // a student typing a huge n must not lock the page up
    if (a.re === 0 && a.im === 0) return [C(0, 0)];
    var r = Math.pow(mod(a), 1 / n), base = Math.atan2(a.im, a.re), out = [];
    for (var k = 0; k < n; k++) {
      var t = (base + 2 * Math.PI * k) / n;
      out.push(C(clean(r * Math.cos(t)), clean(r * Math.sin(t))));
    }
    return out;
  }
  // i^n reduced
  function iPower(n) {
    if (Math.floor(n) !== n) return null;
    var m = ((n % 4) + 4) % 4;
    return [C(1, 0), C(0, 1), C(-1, 0), C(0, -1)][m];
  }
  // One way to write a number down, shared by every language: whole numbers plain,
  // otherwise four decimals with trailing zeros trimmed.
  function numStr(x) {
    if (!fin(x)) return '\u2014';
    if (x === Math.trunc(x) && Math.abs(x) < 1e15) return String(x);
    var p = Math.pow(10, 4), n = Math.floor(Math.abs(x) * p + 0.5), s = String(n);
    while (s.length <= 4) s = '0' + s;
    s = s.slice(0, s.length - 4) + '.' + s.slice(s.length - 4);
    s = s.replace(/0+$/, '').replace(/\.$/, '');
    return (x < 0 && n !== 0 ? '-' : '') + s;
  }
  function round(x, dp) { var p = Math.pow(10, dp === undefined ? 4 : dp); var r = Math.round(x * p) / p; return Object.is(r, -0) ? 0 : r; }
  function fmt(z, dp) {
    var re = round(z.re, dp), im = round(z.im, dp);
    if (im === 0) return numStr(re);
    var ims = (Math.abs(im) === 1 ? '' : numStr(Math.abs(im))) + 'i';
    if (re === 0) return (im < 0 ? '\u2212' : '') + ims;
    return re + (im < 0 ? ' \u2212 ' : ' + ') + ims;
  }
  return { C: C, parse: parse, numStr: numStr, add: add, sub: sub, mul: mul, div: div, conj: conj, mod: mod, argDeg: argDeg, fromPolar: fromPolar, pow: pow, roots: roots, iPower: iPower, fmt: fmt, round: round };
});
