'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const GM = require('../js/geomath.js');
const TM = require('../js/trackmath.js');

const real = a => ({ re: Float64Array.from(a), im: new Float64Array(a.length) });

test('segments: whole segments only, one after another or overlapping', () => {
  assert.deepEqual(TM.segments(1000, 10, 30), [{ a: 0, b: 300 }, { a: 300, b: 600 }, { a: 600, b: 900 }]);
  assert.deepEqual(TM.segments(1000, 10, 40, 20).map(s => s.a), [0, 200, 400, 600]);
  assert.throws(() => TM.segments(100, 10, 30), /shorter than one segment/);
  assert.throws(() => TM.segments(100, 10, 0.1), /too short/);
});

test('a reference shape on the channels of a record; none where the mode does not move', () => {
  const s = TM.shapeOn({ re: [1, 0, -0.5, 0.2], im: [0, 0, 0, 0] }, [2, 0]);
  assert.deepEqual([...s.re], [-0.5, 1]);
  assert.equal(TM.shapeOn({ re: [1, 0, 0], im: [0, 0, 0] }, [1, 2]), null);
});

test('pairing: within the frequency limit, at or above the MAC level, the highest MAC first, each mode once', () => {
  const a = real([1, 1, 1, 1]), b = real([1, -1, 1, -1]), c = real([1, 1, -1, -1]);
  const refs = [{ f: 3, shape: a }, { f: 3.3, shape: b }, { f: 10, shape: c }];
  const cands = [{ f: 3.25, zeta: 0.02, shape: b, orders: 9 }, { f: 3.05, zeta: 0.01, shape: a, orders: 12 }, { f: 12, zeta: 0.01, shape: c, orders: 5 }];
  const m = TM.match(refs, cands, { df: 0.1, mac: 0.8 });
  assert.equal(m[0].k, 1); assert.equal(m[0].f, 3.05); assert.ok(Math.abs(m[0].mac - 1) < 1e-12);
  assert.equal(m[1].k, 0); // 3.25 Hz is within 10 % of both 3 and 3.3 Hz: its shape decides
  assert.equal(m[2], null); // 12 Hz is 20 % above 10 Hz
  assert.equal(TM.match(refs, cands, { df: 0.25 })[2].k, 2);
  // the same shape twice: the nearer frequency wins, the other reference gets nothing
  const twin = TM.match([{ f: 3, shape: a }, { f: 3.1, shape: a }], [{ f: 3.08, zeta: 0.01, shape: a }], {});
  assert.equal(twin[0], null); assert.equal(twin[1].k, 0);
  // a reference that does not move at these channels is paired by frequency alone, after the pairs with a shape
  const free = TM.match([{ f: 3, shape: null }, { f: 3.1, shape: a }], [{ f: 3.05, zeta: 0.01, shape: a }, { f: 2.95, zeta: 0.01, shape: c }], {});
  assert.equal(free[1].k, 0); assert.equal(free[0].k, 1); assert.equal(free[0].mac, null);
});

test('the line through the points, its correlation, and the summary per mode', () => {
  const fit = TM.linfit([0, 10, 20, 30], [3.3, 3.2, 3.1, 3.0]);
  assert.ok(Math.abs(fit.b + 0.01) < 1e-12 && Math.abs(fit.a - 3.3) < 1e-12 && Math.abs(fit.r + 1) < 1e-12);
  assert.equal(TM.linfit([1, 1, 1], [1, 2, 3]), null);
  assert.equal(TM.linfit([1, 2], [1, 2]), null);
  const recs = [{ env: 0, modes: [{ f: 3.3, zeta: 0.01 }, null] }, { env: 10, modes: [{ f: 3.2, zeta: 0.02 }, { f: 9, zeta: 0.01 }] },
    { env: NaN, modes: [{ f: 3.25, zeta: 0.015 }, null] }, { env: 20, modes: [{ f: 3.1, zeta: 0.012 }, null] }];
  const [s0, s1] = TM.summary(recs, 2);
  assert.equal(s0.found, 4); assert.equal(s0.of, 4); assert.ok(Math.abs(s0.f - 3.2125) < 1e-12);
  assert.equal(s0.fMin, 3.1); assert.equal(s0.fMax, 3.3); assert.equal(s0.fit.n, 3); assert.ok(Math.abs(s0.fit.b + 0.01) < 1e-12);
  assert.equal(s1.found, 1); assert.equal(s1.fSd, 0); assert.equal(s1.fit, null);
  assert.ok(Math.abs(TM.meanOf(Float64Array.from([1, 2, NaN, 4]), 1, 4) - 3) < 1e-12);
  assert.ok(Number.isNaN(TM.meanOf(new Float64Array(3), 5, 9)));
});

// the bridge example's four modes, their frequencies falling by 0.2 % per °C from those at 10 °C
const MODES = [
  { name: '1st vertical bending', f: 3.2, zeta: 0.015, amp: 1, k: 1, torsion: false },
  { name: '1st torsion', f: 4.7, zeta: 0.015, amp: 0.7, k: 1, torsion: true },
  { name: '2nd vertical bending', f: 12.1, zeta: 0.012, amp: 0.5, k: 2, torsion: false },
  { name: '2nd torsion', f: 15.3, zeta: 0.012, amp: 0.35, k: 2, torsion: true }];
const at = T => MODES.map(m => Object.assign({}, m, { f: m.f * (1 - 0.002 * (T - 10)) }));

test('tracking the bridge deck over records at five temperatures: every mode found, the drift measured', () => {
  const ref = GM.bridgeDeck({ seconds: 20, modes: MODES }), refs = ref.modes.map(m => ({ f: m.f, shape: real(m.shape) }));
  const o = { ssi: { fMin: 0, fMax: 20, fLow: 3.2, maxOrder: 40 }, df: 0.1, mac: 0.8 }, records = [];
  for (const [j, T] of [-5, 5, 15, 25, 35].entries()) {
    const d = GM.bridgeDeck({ seconds: 120, seed: 1000 + j, modes: at(T) }), r = TM.trackRecord(d.signals, d.fs, refs, o);
    r.modes.forEach((m, i) => {
      assert.ok(m, `T = ${T} °C: mode ${i + 1} not found`);
      assert.ok(Math.abs(m.f - d.modes[i].f) / d.modes[i].f < 0.01, `T = ${T} °C, mode ${i + 1}: ${m.f} Hz, true ${d.modes[i].f} Hz`);
      assert.ok(m.mac > 0.95, `mode ${i + 1}: MAC ${m.mac}`);
    });
    records.push({ env: T, modes: r.modes });
  }
  TM.summary(records, 4).forEach((s, i) => {
    assert.equal(s.found, 5);
    const b = -0.002 * MODES[i].f; // Hz per °C
    assert.ok(Math.abs(s.fit.b - b) < 0.2 * Math.abs(b), `mode ${i + 1}: ${s.fit.b} Hz/°C, true ${b}`);
    assert.ok(s.fit.r < -0.98, `mode ${i + 1}: r = ${s.fit.r}`);
  });
});

test('a mode missing from a record is a gap; the others are still found', () => {
  const ref = GM.bridgeDeck({ seconds: 20, modes: MODES }), refs = ref.modes.map(m => ({ f: m.f, shape: real(m.shape) }));
  const d = GM.bridgeDeck({ seconds: 120, seed: 77, modes: MODES.slice(0, 3) });
  const r = TM.trackRecord(d.signals, d.fs, refs, { ssi: { fMin: 0, fMax: 20, fLow: 3.2, maxOrder: 40 } });
  assert.ok(r.modes[0] && r.modes[1] && r.modes[2]);
  assert.equal(r.modes[3], null);
});
