// Page wiring for the complex number tool: read the fields, call lib.js, write the table.
// Every number comes from lib.js; this file only moves values in and out of the page.
const CplxLib = window.CplxLib;

function $(id){ return document.getElementById(id); }
function num(id){ var v = $(id).value; if (String(v).trim() === '') return NaN; return Number(v); }
function fmt(v, dp){
  if (v === null || v === undefined || !isFinite(v)) return '\u2014';
  var p = Math.pow(10, dp === undefined ? 4 : dp), r = Math.round(v * p) / p;
  if (Object.is(r, -0)) r = 0;
  return String(r);
}
function table(el, pairs){
  var h = '<table>';
  for (var i = 0; i < pairs.length; i++) h += '<tr><td>' + pairs[i][0] + '</td><td>' + pairs[i][1] + '</td></tr>';
  el.innerHTML = h + '</table>';
}
function fail(el, m){ el.innerHTML = '<span class="err">' + m + '</span>'; }

function z(id){ var v = CplxLib.parse($(id).value); return v; }
$('btnOps').onclick = function(){
  var a = z('za'), b = z('zb');
  if (!a || !b) { fail($('outOps'), 'Write numbers like 3+4i, 2-i, 5 or -2i.'); return; }
  var q = CplxLib.div(a, b);
  table($('outOps'), [
    ['z\u2081 + z\u2082', CplxLib.fmt(CplxLib.add(a, b))],
    ['z\u2081 \u2212 z\u2082', CplxLib.fmt(CplxLib.sub(a, b))],
    ['z\u2081 \u00d7 z\u2082', CplxLib.fmt(CplxLib.mul(a, b))],
    ['z\u2081 \u00f7 z\u2082', q ? CplxLib.fmt(q) : 'undefined: z\u2082 is zero'],
    ['Conjugate of z\u2081', CplxLib.fmt(CplxLib.conj(a))],
    ['z\u2081 \u00d7 its conjugate', CplxLib.fmt(CplxLib.mul(a, CplxLib.conj(a))) + ' (= |z\u2081|\u00b2)']
  ]);
};
$('btnPolar').onclick = function(){
  var a = z('zp');
  if (!a) { fail($('outPolar'), 'Write a number like 1+i or -3.'); return; }
  var ang = CplxLib.argDeg(a);
  if (ang === null) { table($('outPolar'), [['Modulus', '0'], ['Argument', 'undefined for zero']]); return; }
  var m = CplxLib.mod(a);
  table($('outPolar'), [['Modulus |z|', fmt(m)], ['Argument', fmt(ang, 2) + '\u00b0 (' + fmt(ang * Math.PI / 180) + ' rad)'], ['Polar form', fmt(m) + ' (cos ' + fmt(ang, 2) + '\u00b0 + i sin ' + fmt(ang, 2) + '\u00b0)']]);
};
$('btnPow').onclick = function(){
  var a = z('zw'), n = num('zn');
  if (!a) { fail($('outPow'), 'Write the number like 1+i.'); return; }
  if (!isFinite(n) || Math.floor(n) !== n) { fail($('outPow'), 'The power n must be a whole number.'); return; }
  var p = CplxLib.pow(a, n);
  if (!p) { fail($('outPow'), 'Zero has no negative powers.'); return; }
  var rows = [];
  if (!isFinite(p.re) || !isFinite(p.im)) {
    rows.push(['z\u207f by de Moivre', 'too large to show: |z|\u207f overflows this calculator, which handles numbers up to about 10^308. Try a smaller n.']);
  } else {
    rows.push(['z\u207f by de Moivre', CplxLib.fmt(p)]);
  }
  if (n >= 1 && n <= 100) {
    var rs = CplxLib.roots(a, n), list = [];
    for (var i = 0; i < rs.length; i++) list.push(CplxLib.fmt(rs[i]));
    rows.push(['All ' + n + ' roots of z', list.join(' ; ')]);
  } else if (n > 100) {
    rows.push(['All ' + n + ' roots of z', 'not listed: that would be ' + n + ' numbers. The power itself is above; ask for up to 100 roots at a time.']);
  }
  table($('outPow'), rows);
};
$('btnI').onclick = function(){
  var n = num('in');
  if (!isFinite(n) || Math.floor(n) !== n) { fail($('outI'), 'Enter a whole number.'); return; }
  table($('outI'), [['i^' + n, CplxLib.fmt(CplxLib.iPower(n))], ['Rule', 'powers of i repeat every 4: 1, i, \u22121, \u2212i']]);
};
