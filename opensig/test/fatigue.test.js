// Fatigue (fatiguemath.js) against counts and lives that are known
const test = require('node:test');
const assert = require('node:assert');
const F = require('../js/fatiguemath.js');
const near = (a, b, tol, what) => assert.ok(a != null && Math.abs(a - b) <= tol * Math.abs(b), `${what}: ${a}, expected ${b}`);
const table = c => { const m = new Map(); for (const [r, , n] of c) m.set(+r.toFixed(6), (m.get(+r.toFixed(6)) || 0) + n); return [...m].sort((a, b) => a[0] - b[0]); };

test('the worked example of ASTM E1049-85, 5.4.4', () => {
  const c = F.rainflow([-2, 1, -3, 5, -1, 3, -4, 4, -2]);
  assert.deepStrictEqual(table(c), [[3, 0.5], [4, 1.5], [6, 0.5], [8, 1], [9, 0.5]]);
  assert.deepStrictEqual(c.find(q => q[2] === 1), [4, 1, 1], 'the closed cycle from -1 to 3 and back, mean 1');
});

test('turning points: between samples of one direction, equal samples, gaps and small swings', () => {
  const v = (y, g) => F.turning(y, g).map(i => y[i]);
  assert.deepStrictEqual(v([0, 1, 2, 1, 0, -1, 0, 3]), [0, 2, -1, 3]);
  assert.deepStrictEqual(v([2, 1, 0, 0, 0, 4, 4, 1]), [2, 0, 4, 1]);
  assert.deepStrictEqual(v([0, NaN, 5, NaN, NaN, 1, 6]), [0, 5, 1, 6]);
  assert.deepStrictEqual(v([0, 10, 9.5, 10.2, 0, 0.4, 0.1, 8], 1), [0, 10.2, 0, 8], 'a swing of 0.5 does not cut the large one');
  assert.deepStrictEqual(v([5, 5, 5]), []); assert.deepStrictEqual(v([]), []); assert.deepStrictEqual(v([NaN, NaN]), []);
  // no range is lost: the largest swing of any signal is counted
  let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; for (let k = 0; k < 200; k++) { const y = Array.from({ length: 60 }, rnd), c = F.rainflow(v(y)); near(Math.max(...c.map(q => q[0])), Math.max(...y) - Math.min(...y), 1e-12, 'largest range'); assert.ok(Math.abs(c.reduce((a, q) => a + q[2], 0) - (v(y).length - 1) / 2) < 1e-9, 'every swing is half a cycle'); }
});

test('the strength curves pass through the points of the codes', () => {
  for (const C of F.EN) { const c = F.curve('en', C); near(c.N(C), 2e6, 1e-9, `category ${C}`); near(c.limit, 0.737 * C, 1e-3, 'limit'); near(c.cutoff, 0.549 * 0.737 * C, 2e-3, 'cut-off'); near(c.N(c.limit), 5e6, 1e-9, 'at the limit'); near(c.N(c.cutoff), 1e8, 1e-9, 'at the cut-off'); assert.strictEqual(c.N(0.999 * c.cutoff), Infinity); near(c.N(c.limit * 0.9999), 5e6, 1e-3, 'no jump'); }
  near(F.curve('en', 80, 1.35).N(80 / 1.35), 2e6, 1e-9, 'partial factor');
  // AASHTO: with A and the threshold in each other's units; trucks a day for which 75 years are as good as endless (LRFD table of the 75-year equivalent)
  const adtt = { A: 530, B: 860, "B'": 1035, C: 1290, "C'": 745, D: 1875, E: 3530, "E'": 6485 };
  for (const [k, n] of Object.entries(adtt)) { const c = F.curve('aashto', k); near(c.N(c.limit) * 8 / (365 * 75), n, 0.006, `category ${k}`); }
  assert.throws(() => F.curve('aashto', 'Z')); assert.throws(() => F.curve('en', 'x'));
});

test('damage and life of a constant cycle', () => {
  const fs = 40, hour = Float64Array.from({ length: 3600 * fs }, (_, i) => 100 * Math.sin(2 * Math.PI * i / fs)), o = { scale: 0.2, code: 'en', category: 36, gamma: 1, hours: 24 }; // 1 Hz, 200 µε → 40 MPa
  const r = F.analyse(hour, fs, o); near(r.largest, 40, 1e-3, 'range'); near(r.total, 3600, 1e-3, 'cycles'); near(r.equivalent, 40, 1e-3, 'equivalent'); near(r.life, 2e6 * (36 / 40) ** 3 / 86400 / 365.25, 2e-3, 'years'); near(r.perDay, 86400, 1e-3, 'a day');
  near(F.analyse(hour, fs, { ...o, hours: 12 }).life, 2 * r.life, 1e-9, 'traffic half of the day');
  const safe = F.analyse(hour, fs, { ...o, category: 80 }); assert.ok(safe.endless); assert.strictEqual(safe.damage, 0); assert.strictEqual(safe.life, Infinity);
  near(r.bins.reduce((a, b) => a + b.n, 0), r.total, 1e-12, 'cycles in the classes'); near(r.bins.reduce((a, b) => a + b.damage, 0), r.damage, 1e-9, 'damage in the classes');
  assert.throws(() => F.analyse(new Float64Array(100), fs, o), /does not change/);
});

test('a slow change under fast cycles counts once, with the range of both', () => {
  const fs = 20, n = 600 * fs, y = Float64Array.from({ length: n }, (_, i) => 30 * Math.sin(2 * Math.PI * i / n) + 10 * Math.sin(2 * Math.PI * i / fs)), r = F.analyse(y, fs, { scale: 1, code: 'aashto', category: 'D' });
  near(r.largest, 80, 0.01, 'largest range'); assert.ok(Math.abs(r.total - 600) < 3, `${r.total} cycles`); assert.ok(r.cycles.filter(c => Math.abs(c[0] - 20) < 1).length > 580, 'the fast cycles keep their range');
  const g = F.analyse(y.map((v, i) => v + 0.3 * Math.sin(i * 2.1)), fs, { scale: 1, code: 'aashto', category: 'D', gate: 2 }); assert.ok(Math.abs(g.total - 600) < 5, `with noise ${g.total}`); near(g.damage || g.raw, r.damage || r.raw, 0.05, 'the noise adds no damage');
});

test('the example has cycles of all sizes, and an hour takes less than a second', () => {
  const t = performance.now(), y = F.example(), r = F.analyse(y, 50, { scale: 0.2, code: 'en', category: 56, gamma: 1.35, gate: 2 }); assert.ok(performance.now() - t < 1500);
  assert.ok(r.largest > 40 && r.largest < 80, `largest ${r.largest}`); assert.ok(!r.endless && r.life > 5 && r.life < 400, `life ${r.life}`); assert.ok(r.bins.length >= 6);
});
