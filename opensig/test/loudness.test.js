// Loudness of the Audio analyzer (audiomath.js) against the test signals of EBU Tech 3341; the range: loudnessrange.test.js
const test = require('node:test');
const assert = require('node:assert');
const A = require('../js/audiomath.js');
const run = (info, ch, whole = false) => { const g = A.analyse(Object.assign({ whole, total: ch[0].length, channels: ch.length, blocks: A.pieces(ch) }, info)); for (;;) { const x = g.next(); if (x.done) return x.value; } };
const sine = (fs, parts, f = 1000, ph = 0) => { const n = parts.reduce((s, p) => s + p[0], 0) * fs, y = new Float64Array(n); let i = 0; for (const [sec, dB] of parts) { const a = 10 ** (dB / 20); for (const end = i + sec * fs; i < end; i++) y[i] = a * Math.sin(2 * Math.PI * f * i / fs + ph); } return y; };
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b} ± ${tol}`);

test('loudness: the test signals of EBU Tech 3341 within their tolerance', () => {
  for (const fs of [44100, 48000, 96000]) { const y = sine(fs, [[20, -23]]), L = run({ fs }, [y, y]).loudness; near(L.integrated, -23, 0.1, `case 1 at ${fs}`); near(L.momentary, -23, 0.1, 'momentary'); near(L.shortTerm, -23, 0.1, 'short term'); }
  const I = (parts, want, name) => { const y = sine(48000, parts); near(run({ fs: 48000 }, [y, y]).loudness.integrated, want, 0.1, name); };
  I([[20, -33]], -33, 'case 2'); I([[10, -36], [60, -23], [10, -36]], -23, 'case 3'); I([[10, -72], [10, -36], [60, -23], [10, -36], [10, -72]], -23, 'case 4'); I([[20, -26], [20.1, -20], [20, -26]], -23, 'case 5');
  // case 6: 5.0 channels, −28 dB left and right, −24 dB centre, −30 dB surround
  near(run({ fs: 48000 }, [-28, -28, -24, -30, -30].map(d => sine(48000, [[20, d]]))).loudness.integrated, -23, 0.1, 'case 6');
  const s = run({ fs: 48000 }, [new Float64Array(48000 * 5)]); assert.strictEqual(s.loudness.integrated, null); assert.strictEqual(s.peak, null); assert.deepStrictEqual(A.checks({ format: 'WAV', fs: 48000, bits: 16 }, s).map(c => c.key), ['silent']);
});
