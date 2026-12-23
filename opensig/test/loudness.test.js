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

test('the loudness meter: the same values as the file analyzer, and their course over time', () => {
  const y = sine(48000, [[10, -36], [20, -23], [10, -36]]), z = sine(48000, [[10, -30], [20, -20], [10, -40]], 440), a = run({ fs: 48000 }, [y, z]), m = A.meter([y, z], 48000);
  for (const k of ['integrated', 'momentary', 'shortTerm', 'range']) near(m[k], a.loudness[k], 1e-6, k); near(m.peak, -20, 0.05, 'true peak');
  const one = A.meter([sine(48000, [[5, 0]], 997)], 48000); near(one.integrated, -3.01, 0.03, 'a full-scale sine in one channel'); near(one.now.shortTerm, -3.01, 0.03, 'now'); near(one.over.momentary[20], -3.01, 0.03, 'over time');
  assert.ok(Number.isNaN(one.over.shortTerm[28]) && Number.isFinite(one.over.shortTerm[29]), 'short-term needs 3 s'); near(A.meter([sine(48000, [[5, 0]], 997).map(v => v * 32768)], 48000, 32768).integrated, -3.01, 0.03, 'another full scale');
  near(A.meter([sine(48000, [[1, 0]], 12000, Math.PI / 4)], 48000).peak, 0, 0.6, 'the peak between the samples'); const s = A.meter([new Float64Array(48000)], 48000); assert.strictEqual(s.integrated, null); assert.strictEqual(s.peak, null); assert.strictEqual(A.meter([new Float64Array(10)], 48000).integrated, null);
});
