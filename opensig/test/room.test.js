// Room acoustics (roommath.js) against decays whose values are known exactly
const test = require('node:test');
const assert = require('node:assert');
const DSP = require('../js/dsp.js');
const R = require('../js/roommath.js');

let seed = 3; const rnd = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1;
const gauss = () => rnd() + rnd() + rnd() + rnd();
const near = (a, b, tol, what) => assert.ok(a != null && Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b} ± ${tol}`);
// noise under an exponential: a room with the same reverberation time at all frequencies
function room(fs, T, sec, floor = 0, lead = 0.3) { const a = Math.round(lead * fs), y = new Float64Array(Math.round((lead + sec) * fs)); for (let i = 0; i < y.length; i++) y[i] = floor * gauss() + (i >= a ? Math.exp(-3 * Math.LN10 * (i - a) / fs / T) * gauss() : 0); return y; }
const only = (y, fs, o) => { const e = R.events(y, fs); assert.strictEqual(e.length, 1, 'one bang'); return R.analyse(y, fs, e[0], o); };
const mean = (rs, k, f) => rs.reduce((s, r) => s + r.bands.find(b => b.f === f)[k], 0) / rs.length;

// the scatter of n decays of noise (ISO 3382-2, one decay per place), three times over
const scatter = (T, f, n, k) => 3 * k * T * Math.sqrt(2.52 / (n * 0.71 * f * T));

test('the octave and third filters are class 1 of IEC 61260', () => {
  const loss = (S, f, fs) => { let g = 1; for (const [b0, b1, b2, a1, a2] of S) { const w = 2 * Math.PI * f / fs, c = Math.cos(w), s = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w); g *= ((b0 + b1 * c + b2 * c2) ** 2 + (b1 * s + b2 * s2) ** 2) / ((1 + a1 * c + a2 * c2) ** 2 + (a1 * s + a2 * s2) ** 2); } return -10 * Math.log10(g); };
  for (const [third, at] of [[false, [2, 4, 8]], [true, [1.29437, 1.88173, 3.05365]]]) { const [a, b] = R.edges(1000, third), S = R.sections(48000, a, b); near(loss(S, 1000, 48000), 0, 0.01, 'middle'); near(loss(S, a, 48000), 3.01, 0.02, 'lower edge'); near(loss(S, b, 48000), 3.01, 0.02, 'upper edge'); at.forEach((r, k) => { for (const f of [1000 * r, 1000 / r]) assert.ok(loss(S, f, 48000) >= [17.5, 42, 61][k], `${f} Hz: ${loss(S, f, 48000)} dB`); }); }
});

test('EDT, T20, T30, clarity and STI of an exponential decay are the calculated ones', () => {
  const fs = 32000;
  for (const T of [0.5, 1.5]) {
    const rs = [1, 2, 3, 4].map(() => only(room(fs, T, 2.2 * T + 0.3, 2e-5), fs)), a = 6 * Math.LN10;
    for (const f of [500, 1000, 2000, 4000, 8000]) {
      near(mean(rs, 't30', f), T, scatter(T, f, 4, 0.55), `T30 at ${f} Hz`); near(mean(rs, 't20', f), T, scatter(T, f, 4, 0.88), `T20 at ${f} Hz`); near(mean(rs, 'edt', f), T, scatter(T, f, 4, 1.3), `EDT at ${f} Hz`);
      near(mean(rs, 'c80', f), 10 * Math.log10(Math.exp(a * 0.08 / T) - 1), 1.5, `C80 at ${f} Hz`); near(mean(rs, 'c50', f), 10 * Math.log10(Math.exp(a * 0.05 / T) - 1), 1.5, `C50 at ${f} Hz`); near(mean(rs, 'd50', f), 1 - Math.exp(-a * 0.05 / T), 0.08, `D50 at ${f} Hz`);
    }
    const ti = [0.63, 0.8, 1, 1.25, 1.6, 2, 2.5, 3.15, 4, 5, 6.3, 8, 10, 12.5].map(F => { const m = 1 / Math.hypot(1, 2 * Math.PI * F * T / a); return (Math.max(-15, Math.min(15, 10 * Math.log10(m / (1 - m)))) + 15) / 30; }), mti = ti.reduce((s, v) => s + v, 0) / 14;
    near(rs.reduce((s, r) => s + r.sti, 0) / 4, R.sti(Array(7).fill(mti)), 0.03, 'STI'); near(R.sti(Array(7).fill(1)), 1, 1e-9, 'STI of a perfect room');
  }
});

test('noise: values are left out when it is too strong, and do not grow with it before', () => {
  const fs = 16000, T = 1.2, clean = only(room(fs, T, 4, 0), fs), some = only(room(fs, T, 4, 3e-3), fs), much = only(room(fs, T, 4, 0.03), fs), b = (r, f) => r.bands.find(x => x.f === f);
  for (const r of [clean, some]) near(b(r, 1000).t30, T, 0.12, 'T30'); near(b(some, 1000).range, 50, 5, 'range'); assert.strictEqual(b(much, 1000).t30, null); assert.strictEqual(b(much, 1000).t20, null); near(b(much, 1000).edt, T, 0.35, 'EDT');
  const bent = room(fs, 0.4, 4, 0), slow = room(fs, 2.4, 4, 0); for (let i = 0; i < bent.length; i++) bent[i] += 0.05 * slow[i]; assert.ok(b(only(bent, fs), 1000).bend > 10, 'a decay with two slopes is marked');
});

test('several bangs in one recording, and what is none', () => {
  const y = R.example(), fs = 48000, ev = R.events(y, fs); assert.strictEqual(ev.length, 3); [0.5, 4.2, 8.1].forEach((t, k) => near(ev[k].start / fs, t, 0.002, 'first arrival'));
  const rs = ev.map(e => R.analyse(y, fs, e)), m = R.mean(rs), at = f => m.bands.find(b => b.f === f); for (const f of [125, 250, 500, 1000, 2000, 4000]) near(at(f).t20, R.hallTime(f), 0.04 * R.hallTime(f) + scatter(R.hallTime(f), f, 3, 0.88), `${f} Hz`); assert.ok(at(1000).sd.t30 > 0 && m.n === 3); assert.ok(m.sti > 0.4 && m.sti < 0.75);
  assert.deepStrictEqual(R.events(new Float64Array(48000), 48000), []); assert.strictEqual(R.events(Float64Array.from({ length: 48000 }, () => rnd()), 48000).length <= 1, true, 'steady noise');
});

test('a sweep played in the room gives the room back', () => {
  const fs = 24000, T = 0.8, x = R.testSweep(fs, 5, 50, 10000, 2), h = room(fs, T, 1.8, 0, 0), N = DSP.nextPow2(x.length + h.length), a = [new Float64Array(N), new Float64Array(N)], b = [new Float64Array(N), new Float64Array(N)]; a[0].set(x); b[0].set(h); DSP.fft(...a, false); DSP.fft(...b, false);
  const re = new Float64Array(N), im = new Float64Array(N); for (let k = 0; k < N; k++) { re[k] = a[0][k] * b[0][k] - a[1][k] * b[1][k]; im[k] = a[0][k] * b[1][k] + a[1][k] * b[0][k]; } DSP.fft(re, im, true);
  const y = new Float64Array(x.length + Math.round(1.7 * fs)); for (let i = Math.round(0.7 * fs); i < y.length; i++) y[i] = re[i - Math.round(0.7 * fs)] / N; for (let i = 0; i < y.length; i++) y[i] += 0.02 * gauss(); // recorded 0.7 s late, with noise
  const g = R.deconvolve(y, x, fs), r = only(g, fs); for (const f of [250, 500, 1000, 2000, 4000]) near(r.bands.find(q => q.f === f).t20, T, 0.2 * T, `T20 at ${f} Hz`); near(r.mid.t30 || r.mid.t20, T, 0.08, 'middle');
});

test('third-octave bands, absorption and the rating of speech', () => {
  const r = only(room(16000, 1, 2.5, 0), 16000, { third: true }); assert.strictEqual(r.bands.length, R.bandsFor(16000, true).length); near(r.mid.t30, 1, 0.12, 'middle'); assert.strictEqual(r.sti, null, 'no 8000 Hz band');
  near(R.edges(125)[0], 88.4, 0.1, 'octave'); near(R.edges(2500, true)[1], 2828.4, 0.1, 'third'); near(R.absorption(200, 1), 32.2, 0.1, 'Sabine'); near(R.schroeder(200, 0.5), 100, 1e-9, 'Schroeder'); assert.deepStrictEqual([0.2, 0.4, 0.5, 0.7, 0.8].map(R.rating), ['bad', 'poor', 'fair', 'good', 'excellent']);
});

test('an overloaded recording is noticed, a clean one of 16 bits is not', () => {
  const fs = 48000, y = R.example(fs), whole = y.map(v => Math.round(v * 3000)), cut = y.map(v => Math.max(-0.35, Math.min(0.35, v))), one = y.map(v => Math.min(0.35, v));
  const all = x => { const e = R.events(x, fs); assert.strictEqual(e.length, 3); return e.map(q => R.overloaded(x, q, fs)); };
  assert.deepStrictEqual(all(y), [false, false, false]); assert.deepStrictEqual(all(whole), [false, false, false], 'whole numbers, recorded quietly'); assert.deepStrictEqual(all(cut), [true, true, true]); assert.deepStrictEqual(all(one), [true, true, true], 'on one side only');
  let n = 0; for (let k = 0; k < 40; k++) { const q = room(8000, 0.5, 0.6, 0, 0.2).map(v => Math.round(v * 400)); if (R.overloaded(q, { start: 1600 }, 8000)) n++; } assert.ok(n <= 1, `${n} of 40 quiet recordings called overloaded`);
});
