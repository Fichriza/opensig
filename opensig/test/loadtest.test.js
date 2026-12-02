// Run: node --test test/
// The load test evaluation (3D tools ▸ Load test evaluation…): static load steps, truck runs and the checks.
const test = require('node:test');
const assert = require('node:assert/strict');
const LM = require('../js/loadtestmath.js');

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg || ''} expected ${b} ± ${tol}, got ${a}`);
const sig = (f, seconds, fs, yUnit = 'mm') => ({ y: Float64Array.from({ length: Math.round(seconds * fs) }, (_, i) => f(i / fs)), x0: 0, dx: 1 / fs, xUnit: 's', yUnit });

test('units: lengths go to mm; an acceleration or a velocity is refused', () => {
  assert.equal(LM.toMm('m').k, 1000);
  assert.equal(LM.toMm('µm').k, 0.001);
  assert.equal(LM.toMm('mm').note, undefined);
  assert.match(LM.toMm('').note, /taken as mm/);
  assert.match(LM.toMm('V').note, /unit V: taken as mm/);
  assert.throws(() => LM.toMm('m/s²'), /acceleration .*integrate it to displacement/);
  assert.throws(() => LM.toMm('mm/s'), /velocity/);
});

test('a static step: the hold less the zero, with the sign, and the drift during the hold', () => {
  // an LVDT reading 3.2 mm before loading and 3.2 − 8 mm under the load (it reads downward as negative)
  const s = sig(t => 3.2 - (t > 60 ? 8 : t > 30 ? 8 * (t - 30) / 30 : 0), 120, 10);
  const r = LM.staticValue(s, [70, 110], [0, 25], -1);
  near(r.value, 8, 1e-9, 'deflection');
  near(r.drift, 0, 1e-9, 'settled');
  const creeping = sig(t => t < 30 ? 0 : 8 + 0.02 * (t - 30), 120, 10);
  assert.ok(LM.staticValue(creeping, [60, 100], [0, 20], 1).drift > 0.15, 'creep shows as drift');
  assert.throws(() => LM.staticValue(s, [200, 300], [0, 25], 1), /outside the record/);
  assert.throws(() => LM.staticValue(s, [50, 40], [0, 25], 1), /empty/);
});

test('a run: peak after zeroing, and the quasi-static peak of the low-passed run', () => {
  const fs = 100, slow = t => t < 2 || t > 8 ? 0 : 5 * Math.sin(Math.PI * (t - 2) / 6); // 6 s crossing, 5 mm
  const s = sig(t => 1.5 + slow(t) + (t > 2 && t < 10 ? 0.6 * Math.sin(2 * Math.PI * 3.2 * t) * Math.exp(-0.3 * Math.max(0, t - 5)) : 0), 12, fs);
  const r = LM.runValue(s, [0, 12], 1, { zeroSec: 1, fc: 1 });
  assert.ok(r.peak > 5.2 && r.peak < 5.7, 'peak with the vibration on top: ' + r.peak);
  near(r.quasi, 5, 0.08, 'the low-pass keeps the slow deflection');
  assert.ok(r.peak / r.quasi > 1.04, 'DAF above 1');
  assert.throws(() => LM.runValue(s, [0, 12], 1, { fc: 60 }), /below half the sample rate/);
});

test('influence line of a simply supported span: 1 at midspan, 11/16 at the quarter, symmetric', () => {
  near(LM.influence(15, 15, 30), 1, 1e-12);
  near(LM.influence(7.5, 15, 30), 11 / 16, 1e-12);
  near(LM.influence(22.5, 15, 30), 11 / 16, 1e-12);
  near(LM.influence(7.5, 20, 30), LM.influence(20, 7.5, 30), 1e-12, 'Maxwell–Betti');
  assert.equal(LM.influence(10, 0, 30), 0);
});

// a test with 3 sensors: a static recording (W1–W3), a crawl run (W4–W6) and a run at speed (W7–W9)
function example() {
  const L = 30, at = [7.5, 15, 22.5], base = { L, at, noise: 0.005, flip: true, seed: 3 };
  const stat = LM.simulate(Object.assign({}, base, { fs: 10, seconds: 620, D: 11.6, offset: [2.1, -0.7, 1.4],
    phases: [{ t: 60, load: 0 }, { t: 90, load: 0.5 }, { t: 240, load: 0.5 }, { t: 270, load: 1 }, { t: 420, load: 1 }, { t: 450, load: 0.04 }, { t: 620, load: 0.04 }] }));
  const dyn = (v, seed) => LM.simulate(Object.assign({}, base, { fs: 100, seconds: 3 + L / (v / 3.6) + 6, D: 4.2, v, f1: 3.2, zeta: 0.02, before: 3, bounce: 6e-5 * v * v, fBounce: 2.3, seed }));
  const wins = new Map();
  [...stat, ...dyn(5, 11), ...dyn(40, 12)].forEach((y, i) => wins.set(i + 1, { y, x0: 0, dx: i < 3 ? 0.1 : 0.01, xUnit: 's', yUnit: 'mm' }));
  const p = { span: L, limitDiv: 800, ratioMax: 1, recoveryMin: 80, allowance: 30, fc: 1, zeroSec: 1,
    sensors: [{ name: 'D1', invert: true }, { name: 'D2', invert: true }, { name: 'D3', invert: true }],
    steps: [{ id: 1, name: 'Step 1', hold: [100, 230], zero: [0, 50], src: [1, 2, 3], model: [4.64, 6.75, 4.64] },
      { id: 2, name: 'Step 2', hold: [280, 410], zero: [0, 50], src: [1, 2, 3], model: [9.28, 13.5, 9.28] },
      { id: 3, name: 'Unloaded', unload: true, hold: [480, 610], zero: [0, 50], src: [1, 2, 3] }],
    runs: [{ id: 4, name: 'Crawl', crawl: true, speed: 5, range: [0, 30.6], src: [4, 5, 6] },
      { id: 5, name: '40 km/h', speed: 40, range: [0, 11.7], src: [7, 8, 9] }] };
  return { p, get: id => wins.get(id) || null };
}

test('static steps: deflections, ratios to the model, residual and recovery of the governing sensor', () => {
  const { p, get } = example(), r = LM.evaluate(p, get);
  const [s1, s2, un] = r.steps;
  near(s1.cells[1].value, 5.8, 0.01, 'midspan at half the load');
  near(s2.cells[1].value, 11.6, 0.01, 'midspan at the full load');
  near(s2.cells[0].value, 11.6 * 11 / 16, 0.01, 'quarter span');
  near(s2.cells[1].ratio, 11.6 / 13.5, 0.002);
  near(un.cells[1].value, 0.464, 0.01, 'residual');
  near(un.cells[1].recovery, 96, 0.1);
  assert.equal(un.cells[1].maxStep, 'Step 2');
  assert.equal(un.governs, 1, 'midspan governs');
  assert.equal(un.cells[1].ratio, null, 'no ratio for the unloaded step');
  const rec = r.checks.find(c => /Recovery/.test(c.label));
  assert.equal(rec.ok, true); assert.match(rec.value, /^96\.0 %/);
  const lim = r.checks.find(c => c.group === 'static' && /Largest/.test(c.label));
  assert.match(lim.limit, /span \/ 800 = 37\.50 mm/); assert.equal(lim.ok, true);
  assert.equal(r.checks.find(c => /model/.test(c.label)).ok, true);
  assert.deepEqual(r.notes, []);
});

test('truck runs: the crawl run is the static reference, the DAF of the run at speed, and the low-pass instead', () => {
  const { p, get } = example(), r = LM.evaluate(p, get), [crawl, fast] = r.runs;
  near(crawl.cells[1].peak, 4.2, 0.12, 'the crawl run gives the static deflection');
  assert.equal(fast.refName, 'Crawl');
  assert.equal(fast.governs, 1, 'midspan governs');
  assert.ok(fast.daf > 1.03 && fast.daf < 1.4, 'DAF ' + fast.daf);
  near(fast.cells[1].daf, fast.cells[1].peak / crawl.cells[1].peak, 1e-12);
  const daf = r.checks.find(c => c.label === 'DAF, 40 km/h');
  assert.equal(daf.ok, (fast.daf - 1) * 100 <= 30);
  assert.ok(!r.checks.some(c => c.label === 'DAF, Crawl'), 'the reference is not checked');
  p.runs[1].ref = 'lowpass';
  const lp = LM.evaluate(p, get).runs[1];
  assert.equal(lp.refName, 'low-pass');
  near(lp.cells[1].stat, crawl.cells[1].peak, 0.35, 'the low-passed run is close to the crawl run');
});

test('typed readings, missing windows, accelerations and a sensor read the wrong way round', () => {
  const { p, get } = example();
  p.steps[1].src = ['hand', 2, 99]; p.steps[1].hand = [7.9];
  p.sensors[2].invert = false; p.runs[0].src[2] = 6;
  const r = LM.evaluate(p, id => id === 6 ? Object.assign({}, get(6), { yUnit: 'm/s²' }) : get(id));
  assert.equal(r.steps[1].cells[0].value, 7.9, 'typed in');
  near(r.steps[1].cells[0].ratio, 7.9 / 9.28, 1e-12);
  assert.match(r.steps[1].cells[2].err, /W99 is closed/);
  assert.match(r.runs[0].cells[2].err, /W6 is an acceleration/);
  assert.ok(r.notes.some(n => /D3 deflects upward: tick Invert/.test(n)), r.notes.join('; '));
  p.steps[0].src[0] = 'hand';
  assert.match(LM.evaluate(p, get).steps[0].cells[0].err, /no reading typed in/);
});

test('limits exceeded are reported as not met; no limit given: nothing to check', () => {
  const { p, get } = example();
  Object.assign(p, { span: 9, limitDiv: 1000, ratioMax: 0.8, recoveryMin: 99, allowance: 1 });
  const r = LM.evaluate(p, get), ok = label => r.checks.find(c => c.label.startsWith(label)).ok;
  assert.equal(ok('Largest deflection'), false, '11.6 mm > 9 mm');
  assert.equal(ok('Measured / model'), false);
  assert.equal(ok('Recovery'), false);
  assert.equal(ok('DAF'), false);
  Object.assign(p, { span: 0, ratioMax: 0, recoveryMin: 0, allowance: 0 });
  assert.ok(LM.evaluate(p, get).checks.every(c => c.ok === null && c.limit === ''));
});
