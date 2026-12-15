/* OpenSig mode tracking: the modes of a structure followed over many records, the math of the Geometry window's
   Tracking tab (tracking.js) and of test/track.test.js. Each record (a segment of a long recording, or one file of a
   series) is analysed by SSI-COV (ssi.js) with the settings of the SSI-COV tab. Its modes are paired with the reference
   modes, those of the Modes tab: a pair is within the frequency limit of the reference and at or above the MAC level,
   the pairs with the highest MAC are taken first, and each mode of the record is used once. A reference mode with no
   pair in a record is a gap in its track. */
(function (root) {
  'use strict';
  const GM = root.GEOMATH || (typeof require !== 'undefined' ? require('./geomath.js') : null);
  const SSI = root.SSI || (typeof require !== 'undefined' ? require('./ssi.js') : null);

  // the records of a long recording of n samples at fs: seg seconds long, one starting every step seconds (step = seg:
  // one after another; less: overlapping). Only whole segments: [{a, b}] sample indices, b excluded.
  function segments(n, fs, seg, step) {
    const L = Math.round(seg * fs), S = Math.round((step || seg) * fs), out = [];
    if (!(L >= 2)) throw new Error('The segments are too short');
    if (!(S >= 1)) throw new Error('The step between segments is too short');
    if (L > n) throw new Error('The recording is shorter than one segment');
    for (let a = 0; a + L <= n; a += S) out.push({ a, b: a + L });
    return out;
  }

  // a reference mode's shape (one value per DOF of the geometry) on the channels of a record (ks: their DOF indices);
  // null when the mode does not move at those channels, so that it is paired by frequency alone
  function shapeOn(shape, ks) {
    const re = Float64Array.from(ks, k => +shape.re[k] || 0), im = Float64Array.from(ks, k => +(shape.im && shape.im[k]) || 0);
    let s = 0; for (let j = 0; j < ks.length; j++) s += re[j] * re[j] + im[j] * im[j];
    return s > 0 ? { re, im } : null;
  }

  // refs: [{f, shape (on the record's channels, or null)}]; cands: the record's modes [{f, zeta, shape, orders}];
  // o: {df: the frequency limit, relative to the reference (0.1), mac: the MAC level (0.8)}.
  // Returns one entry per reference: {f, zeta, mac (null: paired by frequency alone), orders, k (the candidate)} or null.
  function match(refs, cands, o = {}) {
    const df = o.df ?? 0.1, macMin = o.mac ?? 0.8, pairs = [];
    refs.forEach((r, i) => cands.forEach((c, k) => {
      const d = Math.abs(c.f - r.f) / r.f; if (!(d <= df)) return;
      const m = r.shape && c.shape ? GM.mac(r.shape, c.shape) : null;
      if (m != null && !(m >= macMin)) return;
      pairs.push({ i, k, d, m });
    }));
    // the highest MAC first (pairs by frequency alone after those), then the nearest in frequency
    pairs.sort((a, b) => (b.m ?? -1) - (a.m ?? -1) || a.d - b.d);
    const out = refs.map(() => null), used = new Set();
    for (const p of pairs) {
      if (out[p.i] || used.has(p.k)) continue;
      const c = cands[p.k]; out[p.i] = { f: c.f, zeta: c.zeta, mac: p.m, orders: c.orders, k: p.k }; used.add(p.k);
    }
    return out;
  }

  // one record: SSI-COV on its channels ys (one length, sample rate fs), its modes picked as the SSI-COV tab picks them,
  // and those paired with refs. o: {ssi: the options of SSI.ssiCov, minOrders, df, mac (as for match)}
  function trackRecord(ys, fs, refs, o = {}) {
    const res = SSI.ssiCov(ys, fs, o.ssi || {}), g = SSI.ssiModes(res, { minOrders: o.minOrders || 0 });
    return { modes: match(refs, g.modes, o), found: g.modes.length, N: res.N, fsUsed: res.fs };
  }

  // the mean of the finite values of y[a] … y[b − 1] (NaN when there are none)
  function meanOf(y, a = 0, b = y.length) {
    a = Math.max(0, Math.floor(a)); b = Math.min(y.length, Math.ceil(b));
    let s = 0, n = 0; for (let i = a; i < b; i++) if (Number.isFinite(y[i])) { s += y[i]; n++; }
    return n ? s / n : NaN;
  }

  const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const sd = a => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
  // the straight line y = a + b·x by least squares, with the correlation coefficient r; null for fewer than 3 points
  // or when x does not vary
  function linfit(x, y) {
    const n = x.length; if (n < 3) return null;
    const mx = mean(x), my = mean(y);
    let sxx = 0, sxy = 0, syy = 0;
    for (let i = 0; i < n; i++) { const dx = x[i] - mx, dy = y[i] - my; sxx += dx * dx; sxy += dx * dy; syy += dy * dy; }
    if (!(sxx > 0)) return null;
    const b = sxy / sxx;
    return { a: my - b * mx, b, r: syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0, n };
  }

  // per reference mode, over the records ([{modes, env}]): in how many it was found, the mean, spread (standard
  // deviation), smallest and largest frequency, the mean and spread of the damping ratio, and (records with an
  // environment value) the line of the frequency against it
  function summary(records, nRefs) {
    return Array.from({ length: nRefs }, (_, i) => {
      const hits = records.filter(r => r.modes && r.modes[i]), fs = hits.map(r => r.modes[i].f), zs = hits.map(r => r.modes[i].zeta).filter(Number.isFinite);
      const env = hits.filter(r => Number.isFinite(r.env));
      return { found: hits.length, of: records.length,
        f: fs.length ? mean(fs) : null, fSd: sd(fs), fMin: fs.length ? Math.min(...fs) : null, fMax: fs.length ? Math.max(...fs) : null,
        zeta: zs.length ? mean(zs) : null, zetaSd: sd(zs),
        fit: linfit(env.map(r => r.env), env.map(r => r.modes[i].f)) };
    });
  }

  const TRACKMATH = { segments, shapeOn, match, trackRecord, meanOf, linfit, summary };
  if (typeof module !== 'undefined' && module.exports) module.exports = TRACKMATH; else root.TRACKMATH = TRACKMATH;
})(typeof window !== 'undefined' ? window : globalThis);
