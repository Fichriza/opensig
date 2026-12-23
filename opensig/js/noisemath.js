/* OpenSig noise analysis: what in a signal is not the measured quantity, the math of the Noise analysis window
   (noise.js) and of test/noise.test.js.
   Found: spikes (a sample, or a burst of a few, far from the median of its neighbours: a Hampel identifier with a
   robust scale per block), clipping (runs at the signal's largest or smallest value), flat stretches (one value
   repeated for a long time: a stuck or dead sensor), gaps (values that are not numbers), the offset, the straight-line
   trend and the slow wander below a cutoff, and the broadband noise floor (from the upper part of the spectrum, taken
   as white) with the signal-to-noise ratio per octave band.
   Cleaned: spikes replaced by the local median, gaps (and flat stretches, when asked) bridged by straight lines, then
   the offset, the trend or the slow wander (zero-phase high-pass) taken out. Clipping is reported only: what the
   sensor cut off cannot be known. */
(function (root) {
  'use strict';
  const DSP = root.DSP || (typeof require !== 'undefined' ? require('./dsp.js') : null);
  const MAD = 1.4826; // the median absolute deviation × this = the standard deviation, for normal noise

  const defaults = () => ({ spikeLen: 3, k: 6, clipLen: 3, flatSec: 0.5, flatMin: 10, zeroMin: 3, fc: 0.1 });

  // the median of y[i − hw … i + hw] (the window shrinks at the ends; values that are not numbers are left out)
  function movingMedian(y, hw) {
    const n = y.length, out = new Float64Array(n), win = new Float64Array(2 * hw + 1); // the window, sorted
    let m = 0;
    for (let i = -hw; i < n; i++) {
      const b = i - hw - 1, a = i + hw;
      if (b >= 0) { const v = y[b]; if (v - v === 0) { let j = 0; while (j < m && win[j] !== v) j++; if (j < m) { for (; j < m - 1; j++) win[j] = win[j + 1]; m--; } } }
      if (a < n) { const v = y[a]; if (v - v === 0) { let j = m - 1; while (j >= 0 && win[j] > v) { win[j + 1] = win[j]; j--; } win[j + 1] = v; m++; } }
      if (i >= 0) out[i] = !m ? NaN : m & 1 ? win[(m - 1) >> 1] : (win[(m >> 1) - 1] + win[m >> 1]) / 2;
    }
    return out;
  }
  // the median of the finite values of a (NaN when there are none)
  function medianOf(a) {
    const b = Float64Array.from(a).filter(Number.isFinite).sort(), m = b.length;
    return !m ? NaN : m % 2 ? b[(m - 1) >> 1] : (b[m / 2 - 1] + b[m / 2]) / 2;
  }

  /* ---------- spikes ---------- */
  // the values of r[a … b) above 0 into buf (returns how many)
  function positives(r, a, b, buf) { let m = 0; for (let i = a; i < b; i++) { const v = r[i]; if (v > 0 && v < Infinity) buf[m++] = v; } return m; }
  // the k-th smallest of b[0 … m) (b is reordered; quickselect, linear time on average)
  function kth(b, m, k) {
    let lo = 0, hi = m - 1;
    while (hi > lo) {
      const p = b[(lo + hi) >> 1]; let i = lo, j = hi;
      while (i <= j) { while (b[i] < p) i++; while (b[j] > p) j--; if (i <= j) { const t = b[i]; b[i] = b[j]; b[j] = t; i++; j--; } }
      if (k <= j) hi = j; else if (k >= i) lo = i; else break;
    }
    return b[k];
  }
  // a scale per block of B samples: scale × the q-quantile of the block's distances above 0. A block with few of those
  // (a stuck or bridged stretch, where the distances are 0) takes the whole signal's scale instead; never below
  // `floor`. A block then takes the largest scale of itself and its two neighbours: a truck that arrives at the end of a
  // quiet block is no row of spikes. work: a buffer at least as long as r. Returns one scale per block (sample i: ⌊i / B⌋).
  function blockScale(r, B, scale, q, floor, work) {
    const n = r.length, s = new Float64Array(Math.ceil(n / B)), at = m => Math.min(m - 1, Math.floor(q * m));
    let m = positives(r, 0, n, work);
    const global = m ? scale * kth(work, m, at(m)) : 0;
    for (let a = 0, k = 0; a < n; a += B, k++) {
      const b = Math.min(n, a + B); m = positives(r, a, b, work);
      const v = m >= Math.max(10, 0.2 * (b - a)) ? scale * kth(work, m, at(m)) : global;
      s[k] = Math.max(Number.isFinite(v) ? v : 0, floor);
    }
    return s.map((v, k) => Math.max(v, k ? s[k - 1] : 0, k + 1 < s.length ? s[k + 1] : 0));
  }
  // o.spikeLen: the longest spike (samples); o.k: how far out (in robust standard deviations) a spike must be.
  // A spike must stand out twice: from the median of the samples around it (Hampel; this also marks which samples
  // are bad), and from the straight line between its two neighbours (which a smooth vibration follows closely). Each
  // distance is scaled per block of about a second (at least 100 samples), so a quiet stretch is judged by its own
  // noise: the first by its 90th percentile / 1.645, the second by 1.4826 × its median (both the standard deviation for
  // normal noise). Runs longer than spikeLen are an event, not a glitch, and are left alone.
  // Returns {events: [{i, n, value, median, size (in robust standard deviations)}], med}.
  function spikes(y, fs, o = {}) {
    o = Object.assign(defaults(), o);
    const n = y.length, L = Math.max(1, Math.round(o.spikeLen)), med = movingMedian(y, L), r = new Float64Array(n), e = new Float64Array(n);
    for (let i = 0; i < n; i++) { const v = Math.abs(y[i] - med[i]); r[i] = v < Infinity ? v : NaN; } // NaN: not a number
    e[0] = e[n - 1] = NaN;
    for (let i = 1; i < n - 1; i++) { const v = Math.abs(y[i] - (y[i - 1] + y[i + 1]) / 2); e[i] = v < Infinity ? v : NaN; }
    // no scale below the smallest step in the data (a quantized signal can have a typical distance of 0)
    let step = Infinity; for (let i = 0; i < n; i++) { const v = r[i]; if (v > 0 && v < step) step = v; }
    step = step < Infinity ? step : 1e-300;
    const B = Math.max(100, 10 * (2 * L + 1), Math.round(fs || 0));
    const work = new Float64Array(n), sR = blockScale(r, B, 1 / 1.645, 0.9, step, work), sE = blockScale(e, B, MAD, 0.5, step / 2, work);
    const sr = i => sR[(i / B) | 0], se = i => sE[(i / B) | 0], k = o.k;
    const events = [];
    for (let i = 0; i < n;) {
      // to the first sample past its block's threshold
      const lim = k * sR[(i / B) | 0], end = Math.min(n, (((i / B) | 0) + 1) * B);
      if (!(r[i] > lim)) { i++; while (i < end && !(r[i] > lim)) i++; continue; }
      let j = i; while (j < n && r[j] > k * sr(j)) j++;
      // the run against the straight line between the samples just outside it (a spike next door is not a neighbour)
      const a = i - 1, b = j, ya = a >= 0 && Number.isFinite(y[a]) ? y[a] : null, yb = b < n && Number.isFinite(y[b]) ? y[b] : null;
      let line = 0;
      for (let q = i; q < j; q++) {
        // at an end of the signal, or beside a gap: the line through the two samples on the good side, which scatters twice
        // as much as the one between two neighbours
        const both = ya != null && yb != null, y2 = both ? 0 : ya != null ? y[a - 1] : y[b + 1];
        const ref = both ? ya + (yb - ya) * (q - a) / (b - a) : ya != null ? ya + (ya - y2) * (q - a) : yb + (yb - y2) * (b - q);
        const dist = Math.abs(y[q] - ref) / se(q) / (both ? 1 : 2); if (dist > line) line = dist; // NaN (no such samples): no spike
      }
      if (j - i <= L && line > k) {
        let top = i; for (let q = i; q < j; q++) if (r[q] > r[top]) top = q;
        events.push({ i, n: j - i, value: y[top], median: med[top], size: r[top] / sr(top) });
      }
      i = j;
    }
    return { events, med };
  }

  /* ---------- clipping, flat stretches, gaps ---------- */
  // clipped: runs of at least o.clipLen samples at the largest or the smallest value; flat: runs of one value at least
  // o.flatSec seconds (and o.flatMin samples) long, elsewhere; gaps: runs of values that are not numbers.
  // A slow signal recorded in coarse steps repeats its values all the time: a clipped run must also be more than twice,
  // and a flat stretch more than 5 times, as long as the longest 1 % of the ordinary runs of equal values.
  // Lost values often arrive as zeros (an empty cell of a CSV file is read as 0): exact zeros count as a flat stretch from
  // o.zeroMin samples on, when that is more than twice as long as those ordinary runs.
  // events: the spikes found (they are left out: a spike above a clipped signal is not its largest value).
  function stretches(y, fs, o = {}, events = []) {
    o = Object.assign(defaults(), o);
    const n = y.length, out = new Uint8Array(events.length ? n : 0); // out: samples of spikes
    for (const e of events) out.fill(1, e.i, e.i + e.n);
    const isOut = events.length > 0;
    let lo = Infinity, hi = -Infinity, finite = 0;
    for (let i = 0; i < n; i++) { const v = y[i]; if (v - v === 0) { finite++; if (isOut && out[i]) continue; if (v < lo) lo = v; if (v > hi) hi = v; } }
    const gaps = [], clipped = [], flat = [];
    const tol = finite ? 1e-9 * (hi - lo) : 0, top = hi - tol, bot = lo + tol, clipLen = Math.max(2, Math.round(o.clipLen));
    const minFlat = Math.max(Math.round(o.flatMin), Math.round(o.flatSec * (fs || 0)), 2), constant = finite > 0 && hi === lo;
    const runs = new Uint32Array(1025); let nRuns = 0; // how many runs of equal values have each length (1024: or longer)
    // the current run: kind 0 none, 1 gap, 2 top, 3 bottom, 4 equal values; start
    let kind = 0, start = 0;
    const close = end => {
      const len = end - start;
      if (kind === 1) gaps.push({ i: start, n: len });
      else if ((kind === 2 || kind === 3) && len >= clipLen && !constant) clipped.push({ i: start, n: len, side: kind === 2 ? 1 : -1, level: kind === 2 ? hi : lo });
      else if (kind === 4) { runs[Math.min(len, 1024)]++; nRuns++; if (len >= minFlat || y[start] === 0 && len >= o.zeroMin) flat.push({ i: start, n: len, level: y[start] }); }
    };
    for (let i = 0; i < n; i++) {
      const v = y[i], k = !(v - v === 0) ? 1 : constant || isOut && out[i] ? 4 : v >= top ? 2 : v <= bot ? 3 : 4;
      // a run of equal values goes on while the value stays the same; the others while the kind does
      const same = k === kind && (k !== 4 || v === y[i - 1]);
      if (!same) { if (kind) close(i); kind = k; start = i; }
    }
    if (kind) close(n);
    if (!finite) return { gaps, clipped: [], flat: [], lo: NaN, hi: NaN, constant: false, empty: true };
    if (constant) return { gaps, clipped, flat, lo, hi, constant };
    let R = 0; for (let k = 1024, m = 0; k > 0; k--) { m += runs[k]; if (m > 0.01 * nRuns) { R = k; break; } } // 1 % of the runs are longer than R
    return { gaps, clipped: clipped.filter(r => r.n > 2 * R), flat: flat.filter(r => r.n > (r.level === 0 ? 2 : 5) * R), lo, hi, constant };
  }

  /* ---------- offset and drift ---------- */
  // the mean, the straight line through the signal (its change over the record), and the slow wander: what a moving
  // average of about fs / fc samples, run twice, keeps of the signal less its mean and trend (about the content below
  // fc), computed on means of blocks of an eighth of that length. Ratios are to the RMS of the signal less its mean.
  function offsetDrift(y, fs, o = {}) {
    o = Object.assign(defaults(), o);
    const n = y.length, dt = 1 / fs;
    let s = 0, c = 0; for (let i = 0; i < n; i++) if (Number.isFinite(y[i])) { s += y[i]; c++; }
    if (c < 3) return null;
    const mean = s / c;
    let sxx = 0, sxy = 0, sxm = 0; const xm = (n - 1) / 2;
    for (let i = 0; i < n; i++) if (Number.isFinite(y[i])) { sxx += (i - xm) ** 2; sxy += (i - xm) * (y[i] - mean); sxm += i - xm; }
    const slope = sxx > 0 ? sxy / sxx : 0, x0 = sxm / c; // per sample; the line passes through (xm + x0, mean)
    let rms = 0; for (let i = 0; i < n; i++) if (Number.isFinite(y[i])) rms += (y[i] - mean) ** 2;
    rms = Math.sqrt(rms / c);
    const L = Math.round(fs / o.fc);
    let wander = null;
    if (L >= 2 && L <= n / 3) {
      const D = Math.max(1, Math.floor(L / 8)), nb = Math.floor(n / D), zb = new Float64Array(nb);
      for (let k = 0; k < nb; k++) {
        let a = 0, m = 0;
        for (let i = k * D; i < (k + 1) * D; i++) if (Number.isFinite(y[i])) { a += y[i] - mean - slope * (i - xm - x0); m++; }
        zb[k] = m ? a / m : 0;
      }
      const Lb = Math.max(1, Math.round(L / D)), lf = DSP.movingAverage(DSP.movingAverage(zb, Lb), Lb);
      let w = 0; for (let k = 0; k < nb; k++) w += lf[k] * lf[k];
      wander = Math.sqrt(w / nb);
    }
    return { mean, rms, slope: slope / dt, change: slope * (n - 1), wander, wanderRatio: wander != null && rms > 0 ? wander / rms : null,
      offsetRatio: rms > 0 ? Math.abs(mean) / rms : null, changeRatio: rms > 0 ? Math.abs(slope * (n - 1)) / rms : null, fc: o.fc, measurable: wander != null };
  }

  /* ---------- the broadband noise floor ---------- */
  // Welch PSD (Hann, segments of up to 16384 samples, 50 % overlap, at most 32 segments spread over a long record); the
  // floor is the median of the PSD from 60 to 80 % of the Nyquist frequency (above that many loggers filter the signal),
  // taken as white noise; per octave band
  // (down from the Nyquist frequency) the power, the floor's power and their ratio (SNR, dB). fTop: the top of the
  // highest band whose power is at least 3 dB above the floor's (null when none is).
  function noiseFloor(y, fs) {
    let all = true; for (let i = 0; i < y.length; i++) if (!Number.isFinite(y[i])) { all = false; break; }
    const x = all ? y : Float64Array.from(y).filter(Number.isFinite), n = x.length; // gaps left out
    if (n < 64) return null;
    let L = 1; while (L * 2 <= Math.min(16384, n / 4)) L *= 2;
    const count = Math.min(32, Math.floor((n - L) / (L / 2)) + 1), hop = count > 1 ? (n - L) / (count - 1) : 0, w = new Float64Array(L); let sw2 = 0;
    for (let i = 0; i < L; i++) { w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / L); sw2 += w[i] * w[i]; }
    let mu = 0; for (let i = 0; i < n; i++) mu += x[i]; mu /= n;
    const bins = L / 2 + 1, P = new Float64Array(bins), re = new Float64Array(L), im = new Float64Array(L); let segs = 0;
    for (let s = 0; s < count; s++) {
      const a = Math.round(s * hop); im.fill(0);
      for (let i = 0; i < L; i++) re[i] = (x[a + i] - mu) * w[i];
      DSP.fft(re, im, false);
      for (let k = 0; k < bins; k++) P[k] += (re[k] * re[k] + im[k] * im[k]) * (k === 0 || k === L / 2 ? 1 : 2) / (fs * sw2);
      segs++;
    }
    for (let k = 0; k < bins; k++) P[k] /= segs;
    const df = fs / L, k0 = Math.floor(0.6 * (bins - 1)), k1 = Math.ceil(0.8 * (bins - 1));
    const floor = medianOf(P.subarray(k0, k1 + 1));
    const bands = [];
    for (let f1 = fs / 2; f1 / 2 >= 8 * df && bands.length < 12; f1 /= 2) { // at least 8 lines a band: a steadier ratio
      const f0 = f1 / 2, a = Math.max(1, Math.ceil(f0 / df)), b = Math.min(bins - 1, Math.floor(f1 / df) - (f1 < fs / 2 ? 1 : 0));
      let p = 0; for (let k = a; k <= b; k++) p += P[k] * df;
      const nz = floor * df * (b - a + 1);
      bands.unshift({ f0, f1, power: p, noise: nz, snr: nz > 0 ? 10 * Math.log10(Math.max(p / nz, 1e-12)) : Infinity });
    }
    const above = bands.filter(b => b.snr >= 3), fTop = above.length ? above[above.length - 1].f1 : null;
    return { psd: P, df, L, segs, floor, density: Math.sqrt(floor), bands, fTop };
  }

  // the spikes replaced by the local median (in y itself)
  function repair(y, s) { for (const e of s.events) for (let i = e.i; i < e.i + e.n; i++) y[i] = s.med[i]; return y; }
  // everything found in one signal; the drift and the noise floor are those of the signal without its spikes
  function analyse(y, fs, o = {}) {
    o = Object.assign(defaults(), o);
    const s = spikes(y, fs, o), st = stretches(y, fs, o, s.events), z = s.events.length ? repair(Float64Array.from(y), s) : y;
    return { n: y.length, fs, o, gaps: st.gaps, clipped: st.clipped, flat: st.flat, lo: st.lo, hi: st.hi, constant: !!st.constant, empty: !!st.empty,
      spikes: s.events, drift: st.empty ? null : offsetDrift(z, fs, o), floor: st.empty || st.constant ? null : noiseFloor(z, fs) };
  }

  /* ---------- cleaning ---------- */
  // straight lines across the runs (ends: the nearest value)
  function bridge(y, runs) {
    const n = y.length;
    for (const r of runs) {
      const a = r.i - 1, b = r.i + r.n;
      const va = a >= 0 && Number.isFinite(y[a]) ? y[a] : null, vb = b < n && Number.isFinite(y[b]) ? y[b] : null;
      for (let i = r.i; i < b; i++) y[i] = va != null && vb != null ? va + (vb - va) * (i - a) / (b - a) : va != null ? va : vb != null ? vb : 0;
    }
  }
  // zero-phase high-pass (Butterworth, order 2, forward and backward), the ends padded by mirroring
  function highpassZero(y, fs, fc) {
    const n = y.length, P = Math.min(n - 1, Math.round(3 * fs / fc));
    const z = new Float64Array(n + 2 * P);
    for (let i = 0; i < P; i++) { z[P - 1 - i] = 2 * y[0] - y[i + 1]; z[P + n + i] = 2 * y[n - 1] - y[n - 2 - i]; }
    z.set(y, P);
    let f = DSP.iirFilter(z, fs, 'highpass', 2, fc).y; // {y, state}
    f.reverse(); f = DSP.iirFilter(f, fs, 'highpass', 2, fc).y; f.reverse();
    return f.slice(P, P + n);
  }
  // p: {gaps, flat (bridge flat stretches too), spikes, drift: 'none' | 'offset' | 'trend' | 'highpass', fc, and the
  // detection settings}. What is treated is what analyse() finds with the same settings. Returns {y, gaps, flat, spikes
  // (how many of each were treated)}.
  function clean(y0, fs, p = {}) {
    const o = Object.assign(defaults(), p), y = Float64Array.from(y0), out = { gaps: 0, flat: 0, spikes: 0 };
    const s = spikes(y, fs, o), st = stretches(y, fs, o, s.events);
    if (st.empty) throw new Error('The signal has no values');
    if (p.spikes) { repair(y, s); out.spikes = s.events.length; } // first: a gap beside a spike is bridged from a good value
    if (p.gaps !== false && st.gaps.length) { bridge(y, st.gaps); out.gaps = st.gaps.length; }
    if (p.flat && st.flat.length && !st.constant) { bridge(y, st.flat); out.flat = st.flat.length; } // from the samples around each
    if (p.drift === 'offset') { const m = DSP.mean(y); for (let i = 0; i < y.length; i++) y[i] -= m; }
    else if (p.drift === 'trend') { const t = DSP.removeTrend(y); y.set(t); }
    else if (p.drift === 'highpass') {
      if (!(o.fc > 0 && o.fc < fs / 2)) throw new Error('The high-pass cutoff is between 0 and half the sample rate');
      if (y.length < 8) throw new Error('The signal is too short for the high-pass');
      y.set(highpassZero(y, fs, o.fc));
    }
    out.y = y;
    return out;
  }

  const NOISEMATH = { defaults, movingMedian, medianOf, spikes, stretches, offsetDrift, noiseFloor, analyse, clean, highpassZero };
  if (typeof module !== 'undefined' && module.exports) module.exports = NOISEMATH; else root.NOISEMATH = NOISEMATH;
})(typeof window !== 'undefined' ? window : globalThis);
