'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const GM = require('../js/geomath.js');
const NM = require('../js/noisemath.js');
const DSP = require('../js/dsp.js');

// mulberry32: white enough for spectra (a plain LCG in doubles loses its low bits)
let seed = 7;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const rmsOf = a => Math.sqrt(a.reduce((s, x) => s + x * x, 0) / a.length);

test('moving median: the same as sorting each window', () => {
  const y = Float64Array.from({ length: 300 }, () => gauss());
  y[17] = NaN;
  for (const hw of [1, 3, 6]) {
    const m = NM.movingMedian(y, hw);
    for (let i = 0; i < y.length; i++) {
      const w = [...y.subarray(Math.max(0, i - hw), Math.min(y.length, i + hw + 1))].filter(Number.isFinite).sort((a, b) => a - b), k = w.length;
      const ref = k % 2 ? w[(k - 1) / 2] : (w[k / 2 - 1] + w[k / 2]) / 2;
      assert.ok(Math.abs(m[i] - ref) < 1e-15, `hw ${hw}, i ${i}`);
    }
  }
});

test('spikes: none in clean ambient vibration, every one put in, bursts longer than the limit left alone', () => {
  const d = GM.bridgeDeck({ seconds: 600 });
  const clean = d.signals.reduce((n, y) => n + NM.spikes(y, d.fs).events.length, 0);
  assert.equal(clean, 0, `${clean} spikes found in 10 clean channels of 600 s`);
  const y = Float64Array.from(d.signals[3]), s = rmsOf(y), at = [], made = [];
  for (let k = 0; k < 20; k++) { const i = 1000 + k * 2700, len = 1 + (k % 3), v = (k % 2 ? -1 : 1) * s * (8 + k); for (let j = 0; j < len; j++) y[i + j] += v; at.push(i); made.push(len); }
  y[50000] += 30 * s; y[50001] += 30 * s; y[50002] += 30 * s; y[50003] += 30 * s; y[50004] += 30 * s; y[50005] += 30 * s; // 6 samples: no spike
  const ev = NM.spikes(y, d.fs).events;
  assert.equal(ev.length, 20);
  ev.forEach((e, k) => { assert.equal(e.i, at[k]); assert.equal(e.n, made[k]); assert.ok(e.size > 6); });
  // a quantized signal (whole numbers) does not turn into spikes
  const q = Float64Array.from(d.signals[0], v => Math.round(v * 200));
  assert.ok(NM.spikes(q, d.fs).events.length <= 2, 'quantized: ' + NM.spikes(q, d.fs).events.length);
});

test('clipping, flat stretches, gaps and a constant signal', () => {
  const fs = 100, y = Float64Array.from({ length: 2000 }, (_, i) => Math.max(-0.8, Math.min(0.8, Math.sin(2 * Math.PI * 1.3 * i / fs))) + 0);
  const st = NM.stretches(y, fs);
  assert.ok(st.clipped.length >= 50 && st.clipped.every(r => Math.abs(r.level) === 0.8 && r.n >= 3), `${st.clipped.length} clipped runs`);
  assert.equal(st.clipped.filter(r => r.side > 0).length, st.clipped.filter(r => r.side < 0).length);
  const z = Float64Array.from({ length: 3000 }, () => 0.01 * gauss());
  z.fill(0.0123, 1000, 1100); for (let i = 2000; i < 2030; i++) z[i] = NaN; z.fill(0, 2500, 2520); z.fill(0.002, 2700, 2720);
  const s2 = NM.stretches(z, fs);
  assert.deepEqual(s2.flat.map(r => [r.i, r.n]), [[1000, 100], [2500, 20]]); // 20 zeros are lost values; 20 of another value are shorter than 0.5 s
  assert.deepEqual(s2.gaps, [{ i: 2000, n: 30 }]);
  assert.equal(s2.clipped.length, 0);
  // a value stuck at the very top of the signal counts as clipping: the two cannot be told apart
  const top = Float64Array.from(z); top.fill(1, 400, 450);
  assert.deepEqual(NM.stretches(top, fs).clipped.map(r => [r.i, r.n, r.side]), [[400, 50, 1]]);
  assert.equal(NM.stretches(new Float64Array(100), fs).constant, true);
  assert.equal(NM.analyse(Float64Array.from([NaN, NaN]), fs).empty, true);
});

test('offset, trend and slow wander', () => {
  const fs = 50, n = 30000, base = Float64Array.from({ length: n }, (_, i) => Math.sin(2 * Math.PI * 3 * i / fs) + 0.05 * gauss());
  const a = NM.offsetDrift(base.map((v, i) => v + 0.5 + 0.002 * i / fs), fs);
  assert.ok(Math.abs(a.mean - (0.5 + 0.002 * (n - 1) / fs / 2)) < 0.01);
  assert.ok(Math.abs(a.change - 0.002 * (n - 1) / fs) < 0.01, `change ${a.change}`);
  const b = NM.offsetDrift(base.map((v, i) => v + 0.6 * Math.sin(2 * Math.PI * 0.01 * i / fs)), fs, { fc: 0.1 });
  const c = NM.offsetDrift(base, fs, { fc: 0.1 });
  assert.ok(b.wanderRatio > 0.3, `wander ${b.wanderRatio}`);
  assert.ok(c.wanderRatio < 0.02, `no wander ${c.wanderRatio}`);
  assert.equal(NM.offsetDrift(base.subarray(0, 600), fs, { fc: 0.01 }).measurable, false); // 12 s cannot show 0.01 Hz
});

test('noise floor: the density of white noise, a tone well above it, the top of the signal', () => {
  const fs = 1000, n = 200000, sd = 0.02;
  const wn = Float64Array.from({ length: n }, () => sd * gauss());
  const f = NM.noiseFloor(wn, fs);
  const want = sd * Math.sqrt(2 / fs); // one-sided density of white noise
  assert.ok(Math.abs(f.density / want - 1) < 0.08, `density ${f.density}, expected ${want}`);
  assert.ok(f.bands.every(b => Math.abs(b.snr) < 1.5), 'white noise: about 0 dB in every band');
  // ambient-like content up to 40 Hz on that floor
  const lp = Float64Array.from({ length: n }, () => gauss()), y = new Float64Array(n);
  let s1 = 0, s2 = 0; for (let i = 0; i < n; i++) { s1 += 0.25 * (lp[i] - s1); s2 += 0.25 * (s1 - s2); y[i] = 0.3 * s2 + wn[i]; }
  const g = NM.noiseFloor(y, fs);
  assert.ok(g.bands.find(b => b.f0 <= 10 && b.f1 > 10).snr > 20);
  assert.ok(g.fTop >= 62.5 && g.fTop <= 250, `fTop ${g.fTop}`);
});

test('cleaning: spikes and gaps repaired close to the true signal, trend and wander taken out, the band kept', () => {
  const d = GM.bridgeDeck({ seconds: 300 }), truth = d.signals[2], y = Float64Array.from(truth), s = rmsOf(truth);
  for (let k = 0; k < 15; k++) y[2000 + k * 1900] += 20 * s;
  for (let i = 10000; i < 10040; i++) y[i] = NaN;
  y.fill(y[20000], 20000, 20080); // stuck for 0.8 s
  const r = NM.clean(y, d.fs, { spikes: true, gaps: true, flat: true });
  assert.equal(r.spikes, 15); assert.equal(r.gaps, 1); assert.equal(r.flat, 1);
  assert.ok(r.y.every(Number.isFinite));
  let e = 0, m = 0; for (let i = 0; i < y.length; i++) { if (i >= 10000 && i < 10040 || i >= 20000 && i < 20080) continue; const q = Math.abs(r.y[i] - truth[i]); e += q * q; m = Math.max(m, q); }
  assert.ok(Math.sqrt(e / y.length) < 0.02 * s, 'RMS error outside the bridged stretches');
  assert.ok(m < 1.5 * s, `largest error ${m / s} RMS`);
  // drift: a trend and a 0.01 Hz wander on a 3 Hz tone, at 50 Hz for 20 min
  const fs = 50, n = 60000, tone = Float64Array.from({ length: n }, (_, i) => Math.sin(2 * Math.PI * 3 * i / fs));
  const drifted = tone.map((v, i) => v + 2 + 0.001 * i / fs + 0.8 * Math.sin(2 * Math.PI * 0.01 * i / fs));
  const t = NM.clean(drifted, fs, { drift: 'trend' });
  assert.ok(Math.abs(NM.offsetDrift(t.y, fs).change) < 1e-9 && Math.abs(NM.offsetDrift(t.y, fs).mean) < 1e-9);
  const hp = NM.clean(drifted, fs, { drift: 'highpass', fc: 0.1 }).y;
  let err = 0; for (let i = 3000; i < n - 3000; i++) err = Math.max(err, Math.abs(hp[i] - tone[i]));
  assert.ok(err < 0.02, `high-pass: largest difference from the tone ${err}`);
  assert.ok(Math.abs(NM.clean(drifted, fs, { drift: 'offset' }).y.reduce((a, b) => a + b, 0) / n) < 1e-9);
  assert.throws(() => NM.clean(tone, fs, { drift: 'highpass', fc: 30 }), /half the sample rate/);
});

test('trucks, coarse steps, a spike above clipped peaks, a logger with a filter: no false findings, none lost', () => {
  const d = GM.bridgeDeck({ seconds: 300 }), fs = d.fs;
  // bursts of 20 times the ambient vibration that rise within 0.2 s
  const bursts = d.signals.reduce((n, y) => n + NM.spikes(y.map((v, i) => { const t = (i / fs) % 23.7; return v * (1 + 20 * Math.min(1, t / 0.2) * Math.exp(-t / 2)); }), fs).events.length, 0);
  assert.equal(bursts, 0, `${bursts} spikes in truck-like bursts`);
  // a day of temperature in steps of 0.1 degrees, one value a second: repeated values are normal; a dead hour is found
  const T = Float64Array.from({ length: 86400 }, (_, i) => Math.round((20 + 6 * Math.sin(2 * Math.PI * i / 86400) + 0.05 * gauss()) * 10) / 10);
  const a = NM.analyse(T, 1); assert.deepEqual([a.clipped.length, a.flat.length, a.spikes.length], [0, 0, 0]);
  const dead = T.slice(); dead.fill(dead[40000], 40000, 43600);
  assert.equal(NM.analyse(dead, 1).flat.length, 1);
  // clipped at 2 RMS: the same runs with a spike above them as without
  const y = d.signals[0], c = 2 * rmsOf(y), z = y.map(v => Math.max(-c, Math.min(c, v))), runs = NM.analyse(z, fs).clipped.length;
  assert.ok(runs > 50);
  const i = z.findIndex((v, k) => k > 5000 && Math.abs(v) < 0.1 * c); z[i] = 25 * c;
  const b = NM.analyse(z, fs); assert.equal(b.spikes.length, 1); assert.equal(b.clipped.length, runs);
  // white noise through a filter that cuts from 80 % of the Nyquist frequency: the floor is that of the passband
  const L = 65536, re = Float64Array.from({ length: L }, () => gauss()), im = new Float64Array(L), want = Math.sqrt(2 / 100);
  DSP.fft(re, im, false);
  for (let k = 0; k <= L / 2; k++) { const x = 2 * k / L, h = x < 0.8 ? 1 : x > 0.9 ? 1e-3 : 1 - (x - 0.8) / 0.1 * 0.999; re[k] *= h; im[k] *= h; if (k && k < L / 2) { re[L - k] *= h; im[L - k] *= h; } }
  DSP.fft(re, im, true);
  const s = rmsOf(re), scale = Math.sqrt(0.8 + 0.1 / 3) / s; // the passband at its density of before
  assert.ok(Math.abs(NM.noiseFloor(re.map(v => v * scale), 100).density / want - 1) < 0.06);
});

test('the ends of a signal and the samples beside a gap: no false spike there, a real one found', () => {
  const d = GM.bridgeDeck({ seconds: 120 }), fs = d.fs; let n = 0;
  for (const y of d.signals) for (let a = 0; a < 6000; a += 37) { const z = y.slice(a, a + 1500); for (let i = 700; i < 720; i++) z[i] = NaN; n += NM.spikes(z, fs).events.length; } // 1,630 records that start and stop anywhere
  assert.equal(n, 0, `${n} false spikes at the ends and beside gaps`);
  const tone = Float64Array.from({ length: 5000 }, (_, i) => Math.sin(i / 7) + 0.01 * Math.sin(i * i));
  assert.equal(NM.spikes(tone, 100).events.length, 0);
  const y = d.signals[0].slice(), s = rmsOf(y); y[0] += 15 * s; y[y.length - 1] -= 15 * s;
  assert.deepEqual(NM.spikes(y, fs).events.map(e => e.i), [0, y.length - 1]);
});
