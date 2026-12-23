/* OpenSig room acoustics, the math of the Room acoustics window (room.js) and of test/room.test.js: from the recording
   of a bang (clap, balloon, starting pistol) or of a sweep to the values of ISO 3382-1 and the speech transmission
   index of IEC 60268-16.
   events        the bangs in a recording: from each until the next one
   deconvolve    a recorded sweep and the sweep that was played → the impulse response
   decay         per frequency band: the filter runs backwards in time, so its own ringing does not lengthen the decay;
                 the noise is estimated after Lundeby, taken off, the sum runs backwards from where the decay meets the
                 noise (Schroeder), and the part cut off there is added as if the decay went on
   EDT, T20, T30 60 dB of decay from a straight line through 0 … −10, −5 … −25 and −5 … −35 dB; given only when the noise
                 lies 10 dB or more below the lower end
   C50, C80, D50 early against late energy; each part is cut out before it is filtered
   STI           from the modulation transfer function of the squared response: the room only, no noise, no masking */
(function (root) {
  'use strict';
  const DSP = root.DSP || (typeof require !== 'undefined' ? require('./dsp.js') : null);
  const dB = p => p > 0 ? 10 * Math.log10(p) : -Infinity, LN6 = 6 * Math.LN10; // 60 dB as a ratio of energies: e^LN6
  const OCTAVES = [63, 125, 250, 500, 1000, 2000, 4000, 8000];
  const THIRDS = [50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000];
  // the exact middle of a band with a round name
  const middle = (f, third) => 1000 * 2 ** (third ? Math.round(3 * Math.log2(f / 1000)) / 3 : Math.round(Math.log2(f / 1000)));
  const edges = (f, third) => { const m = middle(f, third), k = 2 ** (third ? 1 / 6 : 1 / 2); return [m / k, m * k]; };
  /* Butterworth band-pass of order 3 as [b0, b1, b2, a1, a2] sections: 19.6, 43.5 and 62.8 dB one, two and three bandwidths
     away, inside class 1 of IEC 61260 (17.5, 42 and 61 dB) for octaves and thirds. */
  function sections(fs, f1, f2) {
    const w = f => 2 * fs * Math.tan(Math.PI * f / fs), a = w(f1), b = w(f2), B = b - a, W2 = a * b, K = 2 * fs, out = [];
    const add = (re, im) => { // the pole pair re ± j·im of the analogue filter, with s in the numerator
      const p2 = re * re + im * im, a0 = K * K - 2 * re * K + p2; out.push([B * K / a0, 0, -B * K / a0, (2 * p2 - 2 * K * K) / a0, (K * K + 2 * re * K + p2) / a0]); };
    const roots = (pr, pi) => { // s² − p·B·s + W2 = 0
      const br = pr * B / 2, bi = pi * B / 2, dr = br * br - bi * bi - W2, di = 2 * br * bi, m = Math.hypot(dr, di), qr = Math.sqrt(Math.max(0, (m + dr) / 2)), qi = (di < 0 ? -1 : 1) * Math.sqrt(Math.max(0, (m - dr) / 2)); return [[br + qr, bi + qi], [br - qr, bi - qi]]; };
    for (const [re, im] of roots(-0.5, Math.sqrt(0.75))) add(re, im); // the prototype's complex pair gives two pairs
    const p2 = W2, re = -B / 2; add(re, Math.sqrt(Math.max(0, p2 - re * re))); return out;
  }
  function filter(x, S) { // in place
    for (const [b0, b1, b2, a1, a2] of S) { let z1 = 0, z2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], o = b0 * v + z1; z1 = b1 * v - a1 * o + z2; z2 = b2 * v - a2 * o; x[i] = o; } } return x;
  }
  const bandsFor = (fs, third) => (third ? THIRDS : OCTAVES).filter(f => edges(f, third)[1] < 0.46 * fs);

  // the first arrival in y[from … to): where the sound comes within 20 dB of its peak
  function arrival(y, fs, from = 0, to = y.length) {
    let p = from; for (let i = from; i < to; i++) if (Math.abs(y[i]) > Math.abs(y[p])) p = i;
    let i = Math.max(from, p - Math.round(0.02 * fs)); while (i < p && Math.abs(y[i]) < 0.1 * Math.abs(y[p])) i++; return { start: i, peak: p };
  }
  const LONGEST = 12; // s of a decay that are looked at
  function events(y, fs, most = 30) {
    const hop = Math.max(1, Math.round(fs * 0.01)), n = Math.floor(y.length / hop); if (n < 5) return [];
    const L = new Float64Array(n); for (let k = 0; k < n; k++) { let s = 0; for (let i = k * hop; i < (k + 1) * hop; i++) s += y[i] * y[i]; L[k] = s / hop; }
    let top = 0; for (const v of L) if (v > top) top = v; if (!(top > 0)) return [];
    // a bang: 15 dB or more above what was there just before, and not much weaker than the loudest
    const at = []; for (let k = 0; k < n; k++) {
      if (L[k] < top / 316 || at.length && (k - at[at.length - 1]) * hop < 0.4 * fs) continue;
      const a = Math.max(0, k - 12), b = k - 1; let s = 0; for (let i = a; i <= b; i++) s += L[i]; if (k && L[k] < 31.6 * s / Math.max(1, b - a + 1)) continue; at.push(k);
    }
    const out = at.slice(0, most).map(k => arrival(y, fs, Math.max(0, (k - 1) * hop), Math.min(y.length, (k + 5) * hop)));
    out.forEach((e, q) => { e.end = Math.min(e.start + Math.round(LONGEST * fs), q + 1 < out.length ? out[q + 1].start - Math.round(0.03 * fs) : y.length); }); return out.filter(e => e.end - e.start > 0.1 * fs);
  }

  function deconvolve(y, x, fs) {
    const N = DSP.nextPow2(y.length + x.length), re = new Float64Array(N), im = new Float64Array(N); re.set(y); im.set(x); DSP.fft(re, im, false); // two real signals in one transform
    const H = new Float64Array(N), G = new Float64Array(N); let top = 0;
    const X2 = new Float64Array(N / 2 + 1); for (let k = 0; k <= N / 2; k++) { const j = (N - k) % N, xr = (im[k] + im[j]) / 2, xi = (re[j] - re[k]) / 2; X2[k] = xr * xr + xi * xi; if (X2[k] > top) top = X2[k]; }
    if (!(top > 0)) throw new Error('The played sweep is silent');
    const eps = top * 1e-5; for (let k = 0; k <= N / 2; k++) { // what the sweep did not contain stays out: 50 dB below its strongest part
      const j = (N - k) % N, yr = (re[k] + re[j]) / 2, yi = (im[k] - im[j]) / 2, xr = (im[k] + im[j]) / 2, xi = (re[j] - re[k]) / 2, d = X2[k] + eps; H[k] = (yr * xr + yi * xi) / d; G[k] = (yi * xr - yr * xi) / d; if (k && k < N / 2) { H[j] = H[k]; G[j] = -G[k]; }
    }
    DSP.fft(H, G, true); let p = 0; for (let i = 0; i < N; i++) if (Math.abs(H[i]) > Math.abs(H[p])) p = i;
    // from just before the first arrival (the distortion of the loudspeaker lies further ahead) as long as the recording went on after the sweep
    const pre = Math.round(0.05 * fs), len = Math.min(N, Math.max(Math.round(0.5 * fs), Math.min(Math.round(12 * fs), y.length - x.length + Math.round(sweepEnd(x) ? x.length - sweepEnd(x) : 0)))), out = new Float64Array(len);
    for (let i = 0; i < len; i++) out[i] = H[(p - pre + i + N) % N] / N; return out;
  }
  function sweepEnd(x) { let i = x.length - 1; while (i > 0 && Math.abs(x[i]) < 1e-6) i--; return i + 1; } // where the silence behind it begins

  // an exponential sweep with soft ends and silence behind it, for the decay of the last tone
  function testSweep(fs, seconds = 10, f1 = 50, f2 = 16000, silence = 3) {
    f2 = Math.min(f2, 0.45 * fs); const n = Math.round(seconds * fs), y = new Float64Array(n + Math.round(silence * fs)), K = Math.log(f2 / f1), a = Math.round(0.05 * fs), b = Math.round(0.01 * fs);
    for (let i = 0; i < n; i++) y[i] = 0.8 * Math.sin(2 * Math.PI * f1 * seconds / K * (Math.exp(i / n * K) - 1)) * (i < a ? 0.5 - 0.5 * Math.cos(Math.PI * i / a) : 1) * (i > n - b ? 0.5 - 0.5 * Math.cos(Math.PI * (n - i) / b) : 1);
    return y;
  }

  const line = (L, dt, a, b) => { // straight line through L[a … b]: {slope (dB/s), at0, r2}
    let n = 0, x = 0, y = 0, xx = 0, xy = 0, yy = 0; for (let i = a; i <= b; i++) { const t = i * dt, v = L[i]; if (!Number.isFinite(v)) continue; n++; x += t; y += v; xx += t * t; xy += t * v; yy += v * v; }
    const d = n * xx - x * x; if (n < 3 || !(d > 0)) return null; const s = (n * xy - x * y) / d, v = n * yy - y * y; return { slope: s, at0: (y - s * x) / n, r2: v > 0 ? (n * xy - x * y) ** 2 / (d * v) : 1 };
  };
  const means = (p, w) => { const n = Math.floor(p.length / w), out = new Float64Array(n); for (let k = 0; k < n; k++) { let s = 0; for (let i = k * w; i < (k + 1) * w; i++) s += p[i]; out[k] = s / w; } return out; };

  /* Lundeby's search for the noise and for the time where the decay meets it. p: squared samples from the first arrival.
     {noise, cross (samples), slope (dB/s), level (dB of the line at 0), range (dB)} */
  function floorOf(p, fs) {
    const n = p.length, tail = a => { let s = 0, k = 0; for (let i = Math.min(n - 1, Math.max(0, Math.floor(a))); i < n; i++) { s += p[i]; k++; } return s / k; };
    let w = Math.max(1, Math.round(0.02 * fs)), noise = tail(0.9 * n), cross = n, fit = null;
    for (let turn = 0; turn < 6; turn++) {
      const L = means(p, w).map(dB), dt = w / fs; if (L.length < 4) { w = Math.max(1, w >> 1); if (w < 2) break; continue; }
      let a = 0; for (let k = 1; k < L.length; k++) if (L[k] > L[a]) a = k;
      const nd = dB(noise), hi = turn ? Math.min(L[a], nd + 35) : L[a], lo = nd + (turn ? 7 : 10); let i0 = a, i1 = a; while (i0 < L.length - 1 && L[i0] > hi) i0++; i1 = i0; while (i1 < L.length - 1 && L[i1 + 1] > lo) i1++;
      if (i1 - i0 < 2) { i0 = a; if (i1 - i0 < 2) { i1 = Math.min(L.length - 1, a + 2); } }
      const f = line(L, dt, i0, i1); if (!f || !(f.slope < 0)) break; fit = { slope: f.slope, level: f.at0 - f.slope * dt / 2 };
      const c = Math.min(n, Math.max(w, ((nd - fit.level) / fit.slope) * fs)), done = Math.abs(c - cross) < 0.01 * fs; cross = Number.isFinite(c) ? c : n;
      noise = tail(Math.min(0.9 * n, cross + (-7 / fit.slope) * fs)); w = Math.max(1, Math.round(-10 / fit.slope / 6 * fs)); if (done && turn) break;
    }
    const q = means(p, Math.max(1, Math.round(0.005 * fs))); let top = 0; for (const v of q) if (v > top) top = v;
    return { noise, cross: Math.min(n, Math.round(cross)), slope: fit ? fit.slope : null, level: fit ? fit.level : null, range: top > 0 ? noise > 0 ? dB(top / noise) : 120 : 0 };
  }

  // one band of one bang. h: the samples from the first arrival on; pre: the samples ahead of it
  function decay(h, fs, f1, f2) {
    const n = h.length, back = new Float64Array(n + Math.round(0.2 * fs)); for (let i = 0; i < n; i++) back[i] = h[n - 1 - i];
    const g = filter(back, sections(fs, f1, f2)), p = new Float64Array(n); for (let i = 0; i < n; i++) p[i] = g[n - 1 - i] ** 2;
    const q = floorOf(p, fs), m = q.cross, T = q.slope ? -60 / q.slope : 0; let C = 0; if (T && m < n && q.noise > 0) C = q.noise * fs * T / LN6; // the line meets the noise: its level there
    const E = new Float64Array(m + 1); E[m] = C; for (let i = m - 1; i >= 0; i--) E[i] = E[i + 1] + p[i] - q.noise;
    const step = Math.max(1, Math.floor(m / 3000)), k = Math.floor(m / step), L = new Float64Array(k), dt = step / fs; for (let i = 0; i < k; i++) L[i] = dB(E[i * step] / E[0]);
    const cut = v => { for (let i = 0; i < k; i++) if (L[i] <= v) return i; return -1; };
    const time = (hi, lo, need) => { if (q.range < need) return null; const a = hi ? cut(hi) : 0, b = cut(lo); if (a < 0 || b < 0 || b - a < 3) return null; const f = line(L, dt, a, b); return f && f.slope < 0 ? { T: -60 / f.slope, xi: 1000 * (1 - f.r2), slope: f.slope, at0: f.at0, hi, lo } : null; };
    return { p, noise: q.noise, cross: m, range: q.range, C, total: E[0], edt: time(0, -10, 20), t20: time(-5, -25, 35), t30: time(-5, -35, 45), curve: { dt, y: L } };
  }

  const width = (f, third) => { const [a, b] = edges(f, third); return b - a; };
  // the standard deviation of T20 (T30) of n decays that comes from chance alone (ISO 3382-2, one decay per place)
  const scatter = (T, f, third, n = 1, t30 = false) => (t30 ? 0.55 : 0.88) * T * Math.sqrt(2.52 / (n * width(f, third) * T));
  // four or more samples of a bang at exactly its highest or its lowest value: the recorder was overloaded. Not only in
  // a row, because a bang swings to the other side in between
  function overloaded(y, ev, fs) {
    const to = Math.min(y.length, ev.start + Math.round(0.08 * fs)); let hi = -Infinity, lo = Infinity, a = 0, b = 0;
    for (let i = ev.start; i < to; i++) { const v = y[i]; if (v > hi) { hi = v; a = 1; } else if (v === hi) a++; if (v < lo) { lo = v; b = 1; } else if (v === lo) b++; }
    return a >= 4 && hi > -0.3 * lo || b >= 4 && -lo > 0.3 * hi;
  }

  const MODS = [0.63, 0.8, 1, 1.25, 1.6, 2, 2.5, 3.15, 4, 5, 6.3, 8, 10, 12.5], STI_A = [0.085, 0.127, 0.230, 0.233, 0.309, 0.224, 0.173], STI_B = [0.085, 0.078, 0.065, 0.011, 0.047, 0.095]; // male speech
  // the modulation transfer index of a band: m(F) of the squared response, noise taken off, the missing end added
  function transferIndex(d, fs) {
    const step = Math.max(1, Math.floor(fs / 1000)), N = Math.floor(d.cross / step); let s = 0;
    for (const F of MODS) {
      const w = 2 * Math.PI * F * step / fs; let re = 0, im = 0, all = 0; for (let k = 0; k < N; k++) { let e = 0; for (let i = k * step; i < (k + 1) * step; i++) e += d.p[i] - d.noise; re += e * Math.cos(w * k); im -= e * Math.sin(w * k); all += e; }
      if (d.C > 0) { const T = d.C / (d.noise * fs), z = 2 * Math.PI * F * T, r = d.C / (1 + z * z), c = Math.cos(w * N), v = Math.sin(w * N); re += r * (c - z * v); im -= r * (v + z * c); all += d.C; } // ∫ of the exponential end
      const m = Math.min(1, Math.hypot(re, im) / all), snr = m >= 1 ? 15 : m <= 0 ? -15 : Math.max(-15, Math.min(15, 10 * Math.log10(m / (1 - m)))); s += (snr + 15) / 30;
    }
    return s / MODS.length;
  }
  const sti = mti => mti.length === 7 && mti.every(Number.isFinite) ? Math.max(0, Math.min(1, mti.reduce((s, v, k) => s + STI_A[k] * v, 0) - STI_B.reduce((s, b, k) => s + b * Math.sqrt(mti[k] * mti[k + 1]), 0))) : null;
  const rating = v => v < 0.3 ? 'bad' : v < 0.45 ? 'poor' : v < 0.6 ? 'fair' : v < 0.75 ? 'good' : 'excellent';

  // energy of h[a … b) in each band, from its spectrum: [number per band]
  function energies(h, a, b, fs, bands, response) {
    const n = Math.max(0, b - a); if (!n) return bands.map(() => 0); const N = DSP.nextPow2(2 * n), re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < n; i++) re[i] = h[a + i]; DSP.fft(re, im, false);
    return bands.map((_, q) => { const R = response(q); let s = 0; for (let k = 1; k < N / 2; k++) { const g = R(k * fs / N); if (g > 1e-7) s += g * (re[k] * re[k] + im[k] * im[k]); } return 2 * s / N; });
  }
  // |H|² of the band-pass that decay() uses
  function power(fs, f1, f2) {
    const S = sections(fs, f1, f2); return f => { const w = 2 * Math.PI * f / fs, c = Math.cos(w), s = Math.sin(w), c2 = Math.cos(2 * w), s2 = Math.sin(2 * w); let g = 1; for (const [b0, b1, b2, a1, a2] of S) g *= ((b0 + b1 * c + b2 * c2) ** 2 + (b1 * s + b2 * s2) ** 2) / ((1 + a1 * c + a2 * c2) ** 2 + (a1 * s + a2 * s2) ** 2); return g; };
  }

  /* one bang: y[start … end). {bands: [{f, edt, t20, t30, c50, c80, d50, range, …}], sti, mid: {…}} */
  function analyse(y, fs, ev, o = {}) {
    const h = y.subarray ? y.subarray(ev.start, ev.end) : Float64Array.from(y.slice(ev.start, ev.end)), names = bandsFor(fs, o.third), ed = names.map(f => edges(f, o.third)), R = ed.map(([a, b]) => power(fs, a, b));
    const D = ed.map(([a, b]) => decay(h, fs, a, b)), far = D.reduce((m, d) => Math.max(m, d.cross), 0), part = ms => Math.min(far, Math.round(ms * fs / 1000)), cuts = [0, part(50), part(80)];
    const e50 = energies(h, cuts[0], cuts[1], fs, names, q => R[q]), e5080 = energies(h, cuts[1], cuts[2], fs, names, q => R[q]);
    const bands = names.map((f, q) => {
      const d = D[q], N = d.noise, a = Math.max(0, e50[q] - N * cuts[1]), b = Math.max(0, e5080[q] - N * (cuts[2] - cuts[1])), late = c => Math.max(1e-300, tailEnergy(d, c)), ok = d.range >= 20, l50 = late(cuts[1]), l80 = late(cuts[2]);
      return { f, range: d.range, edt: d.edt && d.edt.T, t20: d.t20 && d.t20.T, t30: d.t30 && d.t30.T, fits: { edt: d.edt, t20: d.t20, t30: d.t30 }, xi: (d.t30 || d.t20 || {}).xi ?? null, bend: d.t20 && d.t30 ? 100 * (d.t30.T / d.t20.T - 1) : null,
        c50: ok ? dB(a / l50) : null, c80: ok ? dB((a + b) / l80) : null, d50: ok ? a / (a + l50) : null, curve: d.curve };
    });
    let index = null; if (names.includes(125) && names.includes(8000)) {
      const set = o.third ? OCTAVES.slice(1).map(f => decay(h, fs, ...edges(f, false))) : OCTAVES.slice(1).map(f => D[names.indexOf(f)]); if (set.every(d => d.range >= 20)) index = sti(set.map(d => transferIndex(d, fs)));
    }
    return { bands, sti: index, mid: middleOf(bands) };
  }
  // what is left of a band's energy from sample c on (its filter rings a little across the cut; small against 50 ms)
  function tailEnergy(d, c) { let s = d.C; for (let i = Math.min(c, d.cross); i < d.cross; i++) s += d.p[i] - d.noise; return s; }
  const avg = a => { a = a.filter(v => v != null && Number.isFinite(v)); return a.length ? a.reduce((s, v) => s + v, 0) / a.length : null; };
  const spread = a => { a = a.filter(v => v != null && Number.isFinite(v)); if (a.length < 2) return null; const m = avg(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
  // the values that stand for the room: the mean of 500 and 1000 Hz (of the thirds from 400 to 1250 Hz)
  function middleOf(bands) { const b = bands.filter(x => x.f >= 400 && x.f <= 1250), all = k => b.length && b.every(x => x[k] != null) ? avg(b.map(x => x[k])) : null; return { edt: all('edt'), t20: all('t20'), t30: all('t30'), c50: all('c50'), c80: all('c80'), d50: all('d50') }; }
  // the mean of several bangs or places, band by band, with the standard deviation
  function mean(rs) {
    const KEYS = ['edt', 't20', 't30', 'c50', 'c80', 'd50'], bands = rs[0].bands.map((b, q) => { const all = rs.map(r => r.bands[q]).filter(x => x && x.f === b.f), o = { f: b.f, range: Math.min(...all.map(x => x.range)), sd: {}, n: all.length }; for (const k of KEYS) { o[k] = avg(all.map(x => x[k])); o.sd[k] = spread(all.map(x => x[k])); } o.xi = avg(all.map(x => x.xi)); o.bend = o.t20 && o.t30 ? 100 * (o.t30 / o.t20 - 1) : null; return o; });
    return { bands, sti: avg(rs.map(r => r.sti)), stiSd: spread(rs.map(r => r.sti)), mid: middleOf(bands), midSd: { t30: spread(rs.map(r => r.mid.t30)), t20: spread(rs.map(r => r.mid.t20)) }, n: rs.length };
  }
  const absorption = (V, T) => 24 * Math.LN10 / 343 * V / T, schroeder = (V, T) => 2000 * Math.sqrt(T / V); // m²; Hz

  // Help ▸ Examples: three claps in a hall that reverberates longer at low frequencies, with the noise of its ventilation
  const HALL = [[100, 1.95], [250, 1.6], [1000, 1.25], [4000, 0.85], [10000, 0.5]]; // Hz, s
  function hallTime(f) { let k = 1; while (k < HALL.length - 1 && f > HALL[k][0]) k++; const [a, A] = HALL[k - 1], [b, B] = HALL[k], u = Math.max(0, Math.min(1, Math.log(f / a) / Math.log(b / a))); return A * (B / A) ** u; }
  function example(fs = 48000, times = [0.5, 4.2, 8.1]) {
    const n = Math.round(12 * fs), y = new Float64Array(n), warm = 2048; let seed = 21; const rnd = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1;
    const parts = THIRDS.filter(f => f >= 80 && edges(f, true)[1] < 0.46 * fs).map(f => { const T = hallTime(f), [a, b] = edges(f, true); return { S: sections(fs, a, b), fall: Math.exp(-LN6 / 2 / fs / T), len: Math.round(1.4 * T * fs), gain: 0.55 / Math.sqrt((b - a) / 100) }; });
    times.forEach((t, q) => {
      const at = Math.round(t * fs), amp = 0.8 - 0.12 * q, gap = Math.round(0.006 * fs);
      for (const p of parts) { const w = new Float64Array(p.len + warm); for (let i = 0; i < w.length; i++) w[i] = rnd(); filter(w, p.S); let e = amp * p.gain; for (let i = 0; i < p.len && at + i < n; i++, e *= p.fall) if (i >= gap) y[at + i] += e * w[i + warm]; }
      for (let i = 0; i < 0.002 * fs; i++) y[at + i] += 1.6 * amp * Math.exp(-i / (0.0004 * fs)) * (i % 2 ? -0.6 : 1); // the direct sound, 6 ms ahead of the first reflections
    });
    let low = 0; for (let i = 0; i < n; i++) { low += 0.05 * (rnd() - low); y[i] += 0.002 * low + 0.0002 * rnd(); }
    let top = 0; for (const v of y) top = Math.max(top, Math.abs(v)); for (let i = 0; i < n; i++) y[i] *= 0.9 / top; return y;
  }

  const ROOMMATH = { OCTAVES, THIRDS, edges, bandsFor, arrival, events, width, scatter, overloaded, LONGEST, deconvolve, testSweep, analyse, mean, sti, rating, absorption, schroeder, example, hallTime, sections, floorOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = ROOMMATH; else root.ROOMMATH = ROOMMATH;
})(typeof window !== 'undefined' ? window : globalThis);
