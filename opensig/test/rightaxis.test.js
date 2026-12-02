// Run: node --test test/
// The right Y axis of overlays (System control > Show signals as overlay... > Right Y-axis), drawn on a canvas stand-in
// that records the text and the line points.
const test = require('node:test');
const assert = require('node:assert/strict');
const PLOT = require('../js/plot.js');

function recorder() {
  const texts = [], points = [];
  let tx = 0, ty = 0;
  const ctx = { texts, points, font: '', fillStyle: '', strokeStyle: '', lineWidth: 1, textAlign: '', textBaseline: '', globalAlpha: 1,
    measureText: s => ({ width: String(s).length * 6.5 }), fillText: (s, x, y) => texts.push({ s: String(s), x: x + tx, y: y + ty }),
    translate: (x, y) => { tx += x; ty += y; }, save() {}, restore: () => { tx = 0; ty = 0; }, moveTo: (x, y) => points.push([x, y]), lineTo: (x, y) => points.push([x, y]) };
  for (const k of ['fillRect', 'strokeRect', 'beginPath', 'closePath', 'stroke', 'fill', 'rect', 'clip', 'setLineDash', 'rotate', 'arc']) ctx[k] = () => {};
  return ctx;
}
const th = { classic: true, plotBg: '#fff', text: '#000', muted: '#666', axis: '#000', grid: '#ddd', font: '11px sans-serif', labelBg: '#fff', cursor: '#000', marker: '#c00', selection: '#ccf' };
const sig = (f, n = 101) => ({ y: Float64Array.from({ length: n }, (_, i) => f(i / (n - 1))), x0: 0, dx: 0.01 });

test('a right Y axis has its own ticks, title and scale', () => {
  const ctx = recorder();
  const lay = PLOT.drawXY(ctx, 600, 400, th, { view: { x0: 0, x1: 1, y0: -1, y1: 1 }, xLabel: 's', yLabel: 'm/s²',
    traces: [{ sig: sig(t => Math.sin(6 * t)), color: '#00f' }, { sig: sig(t => 12 * t), color: '#f00', axis: 'right' }],
    y2: { view: { y0: 0, y1: 12 }, label: 'mm' } });
  const r = lay.rect, right = ctx.texts.filter(t => t.x > r.x + r.w);
  assert.ok(lay.ay2, 'the layout returns the right axis');
  assert.equal(Math.round(lay.ay2.toPx(12)), Math.round(r.y));
  assert.equal(Math.round(lay.ay2.toPx(0)), Math.round(r.y + r.h));
  assert.ok(right.some(t => t.s === 'mm'), 'the right axis is titled');
  for (const v of ['2', '4', '6', '8', '10']) assert.ok(right.some(t => t.s === v), 'right tick ' + v);
  assert.ok(!right.some(t => t.s === '12'), 'the label of a tick at the very top would be cut in half, so it is left out');
  assert.ok(r.w <= 600 - 78 - 3 - 64, 'room is kept for the right axis');
  // the right signal (0 … 12) spans the full height on its own scale; the left one (±1 at most) stays on the left scale
  const ys = ctx.points.map(p => p[1]).filter(y => y >= r.y - 0.5 && y <= r.y + r.h + 0.5);
  assert.ok(Math.min(...ys) <= r.y + 1 && Math.max(...ys) >= r.y + r.h - 1);
});

test('Y labels that the top edge would cut are left out, on both axes; the others stay', () => {
  const draw = (y1, y21) => { const ctx = recorder(); const lay = PLOT.drawXY(ctx, 600, 400, th, { view: { x0: 0, x1: 1, y0: 0, y1 }, traces: [],
    y2: { view: { y0: 0, y1: y21 }, label: '' } }); return { lay, texts: ctx.texts }; };
  const a = draw(1, 12), top = t => t.y - 5.5 < 0;        // 11 px font: half a line above the tick
  assert.ok(!a.texts.some(top), 'no label sticks out of the top');
  assert.ok(!a.texts.some(t => t.s === '1' && t.x < a.lay.rect.x), 'left 1 is at the very top');
  const b = draw(1.1, 13);
  assert.ok(b.texts.some(t => t.s === '1' && t.x < b.lay.rect.x), 'left 1 below the top is drawn');
  assert.ok(b.texts.some(t => t.s === '12' && t.x > b.lay.rect.x + b.lay.rect.w), 'right 12 below the top is drawn');
});

test('without a right axis nothing is drawn there and the plot keeps its width', () => {
  const ctx = recorder();
  const lay = PLOT.drawXY(ctx, 600, 400, th, { view: { x0: 0, x1: 1, y0: -1, y1: 1 }, traces: [{ sig: sig(t => t), color: '#00f' }] });
  assert.equal(lay.ay2, null);
  assert.equal(lay.rect.w, 600 - 78 - 3);
  assert.ok(!ctx.texts.some(t => t.x > lay.rect.x + lay.rect.w + 2));
});
