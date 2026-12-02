// Run: node --test test/
// Clock time on the X axis (Edit > Axes settings > Time axis). Dates are made in local time, so the tests hold in
// any time zone.
const test = require('node:test');
const assert = require('node:assert/strict');
const PLOT = require('../js/plot.js');

const t0 = new Date(2026, 11, 2, 23, 58, 17, 250).getTime(); // 0 s = 2026-12-02 23:58:17.250 local time
const labels = (lo, hi, step) => PLOT.timeTicks(lo, hi, t0, step).map(v => PLOT.timeLabel(t0 + v * 1000, step));
const ctx = { measureText: s => ({ width: s.length * 6.5 }) }; // about 11 px Segoe UI

test('ticks fall on round times of day, not on round seconds after the start', () => {
  assert.deepEqual(labels(0, 6, 1), ['23:58:18', '23:58:19', '23:58:20', '23:58:21', '23:58:22', '23:58:23']);
  assert.deepEqual(labels(1.7, 2.2, 0.1), ['23:58:19.0', '23:58:19.1', '23:58:19.2', '23:58:19.3', '23:58:19.4']);
  const v = PLOT.timeTicks(0, 6, t0, 1);
  assert.ok(Math.abs(v[0] - 0.75) < 1e-6, 'the first whole second is 0.75 s after the start');
});

test('midnight shows its date; day steps show dates', () => {
  assert.deepEqual(labels(0, 240, 30), ['23:58:30', '23:59:00', '23:59:30', '2026-12-03', '00:00:30', '00:01:00', '00:01:30', '00:02:00']);
  assert.deepEqual(labels(0, 3 * 3600, 3600), ['2026-12-03', '01:00', '02:00']);
  assert.deepEqual(labels(0, 3 * 86400, 86400), ['2026-12-03', '2026-12-04', '2026-12-05']);
});

test('the step is the smallest whose labels fit', () => {
  assert.equal(PLOT.timeAxis(ctx, 0, 6, 600, t0, 10).step, 1);
  assert.equal(PLOT.timeAxis(ctx, 0, 0.3, 600, t0, 10).step, 0.05);
  assert.equal(PLOT.timeAxis(ctx, 0, 240, 600, t0, 10).step, 60);     // 30 s would crowd the date at midnight
  assert.equal(PLOT.timeAxis(ctx, 0, 240, 2000, t0, 10).step, 30);
  assert.equal(PLOT.timeAxis(ctx, 0, 172800, 600, t0, 10).step, 43200);
  const a = PLOT.timeAxis(ctx, 0, 3600, 700, t0, 10);
  for (let i = 1; i < a.ticks.length; i++) assert.ok((a.ticks[i] - a.ticks[i - 1]) / 3600 * 700 >= a.label(a.ticks[i]).length * 6.5 + 14);
});

test('axis title, readout and typed start', () => {
  const z = -new Date(t0).getTimezoneOffset(), zone = `UTC${z < 0 ? '−' : '+'}${String(Math.floor(Math.abs(z) / 60)).padStart(2, '0')}:${String(Math.abs(z) % 60).padStart(2, '0')}`;
  assert.equal(PLOT.clockTitle(t0, 0, 60), '2026-12-02, ' + zone);
  assert.equal(PLOT.clockTitle(t0, 0, 240), '2026-12-02 to 2026-12-03, ' + zone);
  assert.equal(PLOT.clockText(t0 + 1234.5, 3), '23:58:18.485');
  assert.equal(PLOT.clockText(t0 + 1234.5, 1), '23:58:18.4');
  assert.equal(PLOT.clockText(t0, 0, true), '2026-12-02 23:58:17');
  assert.equal(PLOT.clockParse('2026-12-02 23:58:17.250'), t0);
  assert.equal(PLOT.clockParse('2026-12-02T23:58:17,25'), t0);
  assert.equal(PLOT.clockParse(PLOT.clockText(t0, 3, true)), t0);  // what Axes settings shows reads back the same
  assert.equal(PLOT.clockParse('2026-12-02 10:05'), new Date(2026, 11, 2, 10, 5).getTime());
  for (const bad of ['', 'nope', '2026-02-30 10:00', '2026-12-02', '2026-13-01 10:00', '2026-12-02 24:00']) assert.ok(isNaN(PLOT.clockParse(bad)), bad);
});
