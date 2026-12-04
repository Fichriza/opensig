'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const GM = require('../js/geomath.js');
const SSI = require('../js/ssi.js');

let seed = 42;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff - 0.5; };
const cols = (m, n, f) => Array.from({ length: n }, (_, j) => Float64Array.from({ length: m }, (_, i) => f(i, j)));

test('Jacobi SVD: orthonormal vectors that give the matrix back, values in falling order', () => {
  const A = cols(9, 6, () => rnd()), r = SSI.jacobiSVD(A.map(c => Float64Array.from(c)), true);
  for (let k = 1; k < r.s.length; k++) assert.ok(r.s[k] <= r.s[k - 1]);
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) {
    let d = 0; for (let i = 0; i < 9; i++) d += r.U[a][i] * r.U[b][i];
    assert.ok(Math.abs(d - (a === b ? 1 : 0)) < 1e-12);
  }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { // A = U·S·Vᵀ
    let x = 0; for (let k = 0; k < 6; k++) x += r.U[k][i] * r.s[k] * r.V[k][j];
    assert.ok(Math.abs(x - A[j][i]) < 1e-12);
  }
});

test('top singular values by subspace iteration: those of the exact SVD', () => {
  // rank 8 with falling strengths, plus a little noise
  const m = 80, n = 70, a = cols(m, 8, () => rnd()), b = cols(n, 8, () => rnd());
  const T = cols(m, n, (i, j) => { let x = 1e-4 * rnd(); for (let k = 0; k < 8; k++) x += 10 ** (-k / 2) * a[k][i] * b[k][j]; return x; });
  const exact = SSI.jacobiSVD(T.map(c => Float64Array.from(c)), false), top = SSI.topSVD(T, 10);
  for (let k = 0; k < 10; k++) assert.ok(Math.abs(top.s[k] - exact.s[k]) <= 1e-6 * exact.s[0], `s${k}: ${top.s[k]} vs ${exact.s[k]}`);
  for (let k = 0; k < 8; k++) { let d = 0; for (let i = 0; i < m; i++) d += top.U[k][i] * exact.U[k][i]; assert.ok(Math.abs(Math.abs(d) - 1) < 1e-6, `u${k}`); }
});

test('eigenvalues and eigenvectors of a real matrix, complex pairs included', () => {
  // the companion matrix of (x − 1)(x − 2)(x + 3)(x² − x + 2.5): roots 1, 2, −3, 0.5 ± 1.5i
  const mul = (p, q) => { const r = new Array(p.length + q.length - 1).fill(0); p.forEach((x, i) => q.forEach((y, j) => { r[i + j] += x * y; })); return r; };
  const poly = [[1, -1], [1, -2], [1, 3], [1, -1, 2.5]].reduce(mul), n = poly.length - 1, C = new Float64Array(n * n);
  for (let j = 0; j < n; j++) C[j] = -poly[j + 1];
  for (let i = 1; i < n; i++) C[i * n + i - 1] = 1;
  const ev = SSI.eigenvalues(C, n), got = Array.from(ev.re, (r, k) => [r, ev.im[k]]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const want = [[-3, 0], [0.5, -1.5], [0.5, 1.5], [1, 0], [2, 0]];
  got.forEach((g, k) => { assert.ok(Math.abs(g[0] - want[k][0]) < 1e-9 && Math.abs(g[1] - want[k][1]) < 1e-9, JSON.stringify(g)); });
  // a random 30×30 matrix: A·v = μ·v for every eigenvalue
  const N = 30, A = Float64Array.from({ length: N * N }, rnd), e = SSI.eigenvalues(A, N);
  let pairs = 0;
  for (let k = 0; k < N; k++) {
    const v = SSI.eigenvector(A, N, e.re[k], e.im[k]); let res = 0, nv = 0;
    for (let i = 0; i < N; i++) {
      let sr = -(e.re[k] * v.re[i] - e.im[k] * v.im[i]), si = -(e.re[k] * v.im[i] + e.im[k] * v.re[i]);
      for (let j = 0; j < N; j++) { sr += A[i * N + j] * v.re[j]; si += A[i * N + j] * v.im[j]; }
      res = Math.max(res, Math.hypot(sr, si)); nv = Math.max(nv, Math.hypot(v.re[i], v.im[i]));
    }
    assert.ok(res < 1e-8 * nv, `eigenvector ${k}: residual ${res}`);
    if (e.im[k] > 0) pairs++;
  }
  assert.ok(pairs > 3);
});

test('decimation keeps what is below 80 % of the new Nyquist frequency and removes what is above it', () => {
  const fs = 1000, q = 5, N = 20000, amp = f => { const y = Float64Array.from({ length: N }, (_, i) => Math.sin(2 * Math.PI * f * i / fs)), d = SSI.decimate(y, q); let s = 0; for (let i = 500; i < d.length - 500; i++) s += d[i] * d[i]; return Math.sqrt(2 * s / (d.length - 1000)); };
  assert.equal(SSI.decimate(new Float64Array(N), q).length, N / q);
  for (const f of [5, 40, 79]) assert.ok(Math.abs(amp(f) - 1) < 2e-3, `${f} Hz: ${amp(f)}`); // new Nyquist 100 Hz
  for (const f of [110, 180, 400]) assert.ok(amp(f) < 1e-3, `${f} Hz: ${amp(f)}`);
});

test('correlations by FFT: the plain sums', () => {
  const ys = cols(300, 3, () => rnd()), R = SSI.correlations(ys, [2, 0], 7);
  for (let k = 0; k <= 7; k++) for (let a = 0; a < 3; a++) [2, 0].forEach((b, j) => {
    let s = 0; for (let t = 0; t + k < 300; t++) s += ys[a][t + k] * ys[b][t];
    assert.ok(Math.abs(R[k][a * 2 + j] - s / (300 - k)) < 1e-12);
  });
});

const near = (modes, f) => modes.reduce((a, b) => Math.abs(b.f - f) < Math.abs(a.f - f) ? b : a);
test('SSI-COV finds the four modes of the bridge deck: frequency, damping and shape', () => {
  const deck = GM.bridgeDeck(), refs = deck.sensors.map((s, k) => s.ref ? k : -1).filter(k => k >= 0);
  for (const o of [{ fMax: 20, fLow: 3 }, { fMax: 20, fLow: 3, refs }, {}]) {
    const res = SSI.ssiCov(deck.signals, deck.fs, Object.assign({ maxOrder: 40 }, o)), pk = SSI.ssiModes(res);
    assert.equal(pk.modes.length, 4, JSON.stringify(o) + ': ' + pk.modes.map(m => m.f.toFixed(2)).join(' '));
    for (const tm of deck.modes) {
      const m = near(pk.modes, tm.f), mac = GM.mac(m.shape, { re: Float64Array.from(tm.shape), im: new Float64Array(tm.shape.length) });
      assert.ok(Math.abs(m.f - tm.f) < 0.005 * tm.f, `${tm.f} Hz: ${m.f}`);
      assert.ok(Math.abs(m.zeta - tm.zeta) < 0.25 * tm.zeta, `${tm.f} Hz damping ${m.zeta}`); // one 300 s record: its own scatter
      assert.ok(mac > 0.99, `${tm.f} Hz MAC ${mac}`);
      assert.ok(m.orders >= pk.minOrders);
    }
    if (o.fMax) { assert.equal(res.q, 2); assert.equal(res.fs, 50); }
    // at the highest order the true modes' poles are stable in frequency and shape (damping may move a little more)
    const top = res.poles[res.poles.length - 1];
    for (const tm of deck.modes) assert.ok(['s', 'fv'].includes(near(top, tm.f).stable), `${tm.f} Hz: ${near(top, tm.f).stable}`);
  }
});

test('SSI-COV damping without bias (the mean of six records within 6 %), and steadier than Enhanced FDD\'s', () => {
  const ssi = [[], [], [], []], efdd = [[], [], [], []], seeds = [20261020, 7, 99, 1234, 555, 31337];
  let truth;
  for (const s of seeds) {
    const deck = GM.bridgeDeck({ seconds: 600, seed: s }); truth = deck.modes;
    const pk = SSI.ssiModes(SSI.ssiCov(deck.signals, deck.fs, { maxOrder: 40, fMax: 20, fLow: 3 }));
    const S = GM.csdMatrix(deck.signals, 8), df = deck.fs / S.L;
    truth.forEach((tm, k) => { ssi[k].push(near(pk.modes, tm.f).zeta); efdd[k].push(GM.efdd(S, tm.f / df, deck.fs, { search: 2 }).zeta); });
  }
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length, vari = a => a.reduce((x, y) => x + (y - mean(a)) ** 2, 0) / (a.length - 1);
  truth.forEach((tm, k) => assert.ok(Math.abs(mean(ssi[k]) - tm.zeta) < 0.06 * tm.zeta, `${tm.f} Hz: mean damping ${mean(ssi[k])}`));
  // the scatter from record to record, relative to the true damping, summed over the modes
  const spread = z => z.reduce((s, a, k) => s + vari(a) / truth[k].zeta ** 2, 0);
  assert.ok(spread(ssi) < spread(efdd), `SSI ${spread(ssi)} EFDD ${spread(efdd)}`);
});

test('SSI-COV refuses what it cannot do', () => {
  assert.throws(() => SSI.ssiCov([], 100), /No channels/);
  assert.throws(() => SSI.ssiCov([new Float64Array(30)], 100), /too short/);
  // an order higher than the block rows allow: as high as they allow, even orders only
  const deck = GM.bridgeDeck({ seconds: 60 });
  const res = SSI.ssiCov(deck.signals, deck.fs, { maxOrder: 200, fMax: 20, blockRows: 5 });
  assert.equal(res.orders[res.orders.length - 1], 40); // (i − 1)·l = 4·10
  assert.ok(res.orders.every(n => n % 2 === 0));
});
