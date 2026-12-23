// Loudness range of the Audio analyzer (audiomath.js) against the test signals of EBU Tech 3342
const test = require('node:test');
const assert = require('node:assert');
const A = require('../js/audiomath.js');
const run = (info, ch, whole = false) => { const g = A.analyse(Object.assign({ whole, total: ch[0].length, channels: ch.length, blocks: A.pieces(ch) }, info)); for (;;) { const x = g.next(); if (x.done) return x.value; } };
const sine = (fs, parts, f = 1000, ph = 0) => { const n = parts.reduce((s, p) => s + p[0], 0) * fs, y = new Float64Array(n); let i = 0; for (const [sec, dB] of parts) { const a = 10 ** (dB / 20); for (const end = i + sec * fs; i < end; i++) y[i] = a * Math.sin(2 * Math.PI * f * i / fs + ph); } return y; };
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b} ± ${tol}`);

test('loudness range: the test signals of EBU Tech 3342 within their tolerance', () => {
  const R = (parts, want, name) => { const y = sine(48000, parts); near(run({ fs: 48000 }, [y, y]).loudness.range, want, 1, name); };
  R([[20, -20], [20, -30]], 10, '3342 case 1'); R([[20, -20], [20, -15]], 5, '3342 case 2'); R([[20, -40], [20, -20]], 20, '3342 case 3'); R([[20, -50], [20, -35], [20, -20], [20, -35], [20, -50]], 15, '3342 case 4');
});
