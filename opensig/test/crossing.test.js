// Vehicle crossings (crossmath.js) against a simulated beam whose static response, frequency and damping are known
const test = require('node:test');
const assert = require('node:assert');
const X = require('../js/crossmath.js');

let seed = 5; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const near = (a, b, tol, what) => assert.ok(a != null && Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b} ± ${tol}`);
const axles = [[0, 14], [3.6, 30], [4.95, 30]];
// one truck after another, and the true dynamic load allowance of each
function run({ L, f1, zeta = 0.012, kmh, bounce = [0.04, 0.09, 0.14], hz = 2.8, fs = 100, noise = 0.1, sign = 1, rest = 25 }) {
  const v = kmh / 3.6, T = L / v, trucks = bounce.map((b, k) => ({ at: 5 + k * (T + rest), v, axles, bounce: b, hz: hz + 0.2 * k })), clean = X.simulate({ L, f1, zeta, fs, seconds: 5 + bounce.length * (T + rest), trucks });
  const truth = trucks.map(t => { let a = 0, b = 0; for (let i = Math.floor(t.at * fs); i < Math.min(clean.y.length, (t.at + T + 3) * fs); i++) { a = Math.max(a, clean.st[i]); b = Math.max(b, clean.y[i]); } return { st: a, dla: b / a - 1 }; });
  return { fs, truth, y: clean.y.map(q => sign * (q + noise * (rnd() + rnd() + rnd() - 1.5) * 2) + 12) };
}

test('dynamic load allowance, frequency and damping of simulated crossings', () => {
  const errs = [];
  for (const [L, f1] of [[30, 4], [40, 3.1], [60, 2]]) for (const kmh of [30, 60]) {
    const c = run({ L, f1, kmh }), r = X.analyse(c.y, c.fs), what = `${L} m, ${kmh} km/h`; assert.strictEqual(r.list.length, 3, what); near(r.f1, f1, 0.02 * f1, `${what}, frequency`);
    r.list.forEach((e, k) => { near(e.dla, c.truth[k].dla, 0.06, `${what}, allowance`); errs.push(e.dla - c.truth[k].dla); });
    const z = X.stats(r.list.map(e => e.free && e.free.zeta)); near(z.mean, 0.012, 0.0015, `${what}, damping`);
  }
  near(errs.reduce((a, b) => a + b, 0) / errs.length, 0.015, 0.02, 'mean error');
});

test('with a slow crossing or a value as the reference the static response is not filtered out of the fast one', () => {
  const fs = 100, L = 40, f1 = 3.1, trucks = [{ at: 5, v: 8 / 3.6, axles, bounce: 0.01, hz: 2.6 }, { at: 50, v: 80 / 3.6, axles, bounce: 0.12, hz: 3 }], c = X.simulate({ L, f1, zeta: 0.012, fs, seconds: 80, trucks }), top = a => a.reduce((s, v) => Math.max(s, v), 0), truth = top(c.y.slice(48 * fs)) / top(c.st) - 1;
  const r = X.analyse(c.y, fs, { how: 'slow' }); assert.strictEqual(r.slow, 0, 'the longest crossing'); assert.strictEqual(r.list[0].dla, null); near(r.list[1].dla, truth, 0.025, 'against the slow crossing');
  near(X.analyse(c.y, fs, { how: 'value', value: top(c.st) }).list[1].dla, truth, 0.005, 'against a value');
  assert.strictEqual(X.analyse(c.y, fs, { how: 'slow', slow: 9 }).list[1].dla, null, 'a crossing that is not there');
});

test('downward signals, drift, gaps and another unit give the same', () => {
  const c = run({ L: 40, f1: 3.1, kmh: 50 }), a = X.analyse(c.y, c.fs), b = X.analyse(c.y.map(v => -0.02 * v), c.fs), d = X.analyse(c.y.map((v, i) => i % 997 === 5 ? NaN : v + 6 * Math.sin(i / 4000)), c.fs);
  a.list.forEach((e, k) => { near(b.list[k].dla, e.dla, 1e-6, 'upside down'); near(d.list[k].dla, e.dla, 0.03, 'with drift and gaps'); assert.strictEqual(b.list[k].sign, -e.sign); });
});

test('the damping of a pure decay, with noise and with none', () => {
  for (const [f, z, fs] of [[1.2, 0.005, 50], [3, 0.01, 100], [8, 0.03, 200], [2, 0.05, 100]]) for (const noise of [0, 0.004]) {
    const n = Math.round(fs * Math.max(12, 5 / (2 * Math.PI * f * z))), y = Float64Array.from({ length: n + 5 * fs }, (_, i) => (i < n ? Math.exp(-2 * Math.PI * f * z * i / fs) * Math.cos(2 * Math.PI * f * Math.sqrt(1 - z * z) * i / fs) : 0) + noise * (rnd() + rnd() + rnd() - 1.5) * 2);
    const q = X.decay(y, fs, 0, n, f * 1.04, noise); near(q.f, f, 0.01 * f, `${f} Hz`); near(q.zeta, z, 0.06 * z, `damping ${z}, noise ${noise}`); assert.ok(q.r2 > 0.98);
  }
});

test('what is no crossing, and what cannot be found, is said', () => {
  const fs = 100, noise = Float64Array.from({ length: 60 * fs }, () => rnd() + rnd() + rnd()); assert.throws(() => X.analyse(noise, fs), /No natural frequency/);
  assert.throws(() => X.analyse(new Float64Array(50), fs), /2 s/); assert.throws(() => X.analyse(new Float64Array(600).fill(NaN), fs), /missing/);
  const accel = Float64Array.from({ length: 60 * fs }, (_, i) => Math.sin(2 * Math.PI * 3 * i / fs) * Math.exp(-((i / fs) % 20) * 0.2) + 0.01 * rnd()); assert.throws(() => X.analyse(accel, fs), /No crossing/, 'an acceleration has no static part');
  for (let k = 0; k < 12; k++) assert.throws(() => X.analyse(Float64Array.from({ length: 200 * fs }, () => rnd() + rnd() + rnd()), fs, { f1: 1 + k / 3 }), /No crossing/, 'noise alone');
});

test('the allowance of the codes', () => {
  for (const [L, v] of [[20, 0.4], [50, 0.4], [60, 0.375], [70, 0.35], [90, 0.3], [150, 0.3]]) near(X.design('sniD', L), v, 1e-12, `SNI 1725, ${L} m`);
  assert.strictEqual(X.design('sniD', 0), null); assert.strictEqual(X.design('sniT'), 0.3); assert.strictEqual(X.design('aashto'), 0.33); assert.strictEqual(X.design('own', 0, 0.25), 0.25); assert.strictEqual(X.design(''), null);
});

test('the example is what it says', () => {
  const e = X.example(), r = X.analyse(e.y, 200); assert.strictEqual(r.list.length, 5); near(r.f1, 3.1, 0.03, 'frequency'); const slow = r.list.map(q => q.seconds); assert.strictEqual(slow.indexOf(Math.max(...slow)), 0, 'the first is the slow one');
});

test('an hour of traffic with the slow rise of the sun', () => {
  const F = require('../js/fatiguemath.js'), y = F.example(), t0 = performance.now(), r = X.analyse(y, 50); assert.ok(performance.now() - t0 < 4000, 'time'); near(r.f1, 2.7, 0.03, 'frequency');
  assert.ok(r.list.length > 40 && r.list.length < 160, `${r.list.length} crossings`); assert.ok(X.stats(r.list.map(e => e.seconds)).max < 60, 'the drift is no crossing'); near(X.stats(r.list.map(e => e.free && e.free.ok ? e.free.zeta : null)).mean, 0.012, 0.0015, 'damping');
});
