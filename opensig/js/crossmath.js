/* OpenSig vehicle crossings, the math of the Vehicle crossings window (crossing.js) and of test/crossing.test.js: from
   the strain or deflection of a bridge while vehicles cross it to the dynamic load allowance, and from the free
   vibration after each vehicle to the natural frequency and the damping.
   smooth        low-pass without delay: Butterworth of order 4, run forwards and backwards
   frequency     the natural frequency, from the strongest peak that stands out of its surroundings
   crossings     where the static part of the signal leaves the level of the empty bridge, and that level before and after
   allowance     (largest total − largest static) / largest static response; the static response is the signal without
                 what is faster than a part of the natural frequency and than the crossing itself needs (bounce of the
                 vehicle on a short span), that of a slow crossing, or a value given
   decay         the free vibration after a crossing: a band-pass run backwards in time, so its ringing does not reach
                 into the decay, then a straight line through the logarithm of the peaks above the noise
   simulate      a simply supported beam under moving axles, whose static response is known exactly */
(function (root) {
  'use strict';
  const DSP = root.DSP || (typeof require !== 'undefined' ? require('./dsp.js') : null);
  const CUT = 0.6; // the static response: up to this part of the natural frequency …
  const TURNS = 5; // … and up to this many times 1 / the time that the vehicle needs over the influence line
  const run = (x, S) => { for (const [b0, b1, b2, a1, a2] of S) { let z1 = 0, z2 = 0; for (let i = 0; i < x.length; i++) { const v = x[i], o = b0 * v + z1; z1 = b1 * v - a1 * o + z2; z2 = b2 * v - a2 * o; x[i] = o; } } return x; };
  const median = a => { const s = Float64Array.from(a).sort(), n = s.length; return n ? n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2 : NaN; };

  function smooth(y, fs, fc) {
    if (!(fc < 0.45 * fs)) return Float64Array.from(y);
    const n = y.length, pad = Math.min(n, Math.ceil(3 * fs / fc)), S = DSP.butterworthSections('lowpass', 4, fs, fc), x = new Float64Array(n + 2 * pad), a = median(y.slice(0, Math.min(n, Math.ceil(fs / fc / 4)))), b = median(y.slice(Math.max(0, n - Math.ceil(fs / fc / 4))));
    x.fill(a, 0, pad); x.set(y, pad); x.fill(b, n + pad); for (let i = 0; i < x.length; i++) x[i] -= a; // the filter starts at rest
    run(x, S); x.reverse(); const end = x[0]; for (let i = 0; i < x.length; i++) x[i] -= end; run(x, S); x.reverse(); return x.slice(pad, pad + n).map(v => v + end + a);
  }

  // the power spectrum of y[from … to): {p, df}; Hann, half overlapped, about `seconds` per part
  function spectrum(y, fs, seconds) {
    const n = Math.min(y.length, Math.round(seconds * fs)), N = DSP.nextPow2(4 * n), p = new Float64Array(N / 2 + 1), hop = Math.max(1, n >> 1); let k = 0;
    for (let a = 0; a + n <= y.length; a += hop, k++) { let m = 0; for (let i = 0; i < n; i++) m += y[a + i]; m /= n; const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < n; i++) re[i] = (y[a + i] - m) * (0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / n)); DSP.fft(re, im, false); for (let j = 0; j <= N / 2; j++) p[j] += re[j] * re[j] + im[j] * im[j]; }
    if (k) for (let j = 0; j < p.length; j++) p[j] /= k; return { p, df: fs / N, wide: 4 * fs / n }; // wide: the width of a line in this window
  }
  // the strongest peak that stands `least` dB out of its surroundings on both sides: of their lowest value, or of their median; Hz or null
  function peakOf({ p, df, wide }, lo, hi, least = 10, mid = false) {
    let best = null; const a = Math.max(2, Math.ceil(lo / df)), b = Math.min(p.length - 2, Math.floor(hi / df));
    for (let k = a; k <= b; k++) {
      if (!(p[k] > p[k - 1] && p[k] >= p[k + 1]) || best && p[k] <= p[best]) continue;
      const f = k * df, w = Math.max(wide, 0.12 * f), side = [[Math.max(f / 1.6, f - 4 * w), f - w / 2], [f + w / 2, Math.min(f * 1.6, f + 4 * w)]].map(([u, v]) => { const q = p.slice(Math.max(1, Math.round(u / df)), Math.min(p.length, Math.round(v / df) + 1)); return mid ? median(q) : q.reduce((s, x) => Math.min(s, x), Infinity); });
      if (!side.every(s => 10 * Math.log10(p[k] / s) >= least)) continue; best = k;
    }
    if (best == null) return null; const l = Math.log, u = l(p[best - 1]), v = l(p[best]), w = l(p[best + 1]), d = u - 2 * v + w; return (best + (d < 0 ? 0.5 * (u - w) / d : 0)) * df;
  }

  // where the bridge is empty: the level that the signal keeps most of the time (the narrowest half, again and again); wide: the scatter there
  function level(y) {
    const step = Math.max(1, Math.floor(y.length / 4000)), s = []; for (let i = 0; i < y.length; i += step) s.push(y[i]); s.sort((a, b) => a - b); let a = 0, n = s.length;
    while (n > 3) { const h = Math.ceil(n / 2); let at = a, w = Infinity; for (let i = a; i + h - 1 < a + n; i++) if (s[i + h - 1] - s[i] < w) { w = s[i + h - 1] - s[i]; at = i; } a = at; if (h === n) break; n = h; } return s[a + (n >> 1)];
  }

  /* The level of the empty bridge over time: a gauge drifts with the temperature. From the level of each 40 s, then from the
     samples within 10 s where no vehicle is; part as in crossings */
  function baseline(st, fs, part = 0.25) {
    const n = st.length, m = Math.max(1, Math.round(n / (40 * fs))), knots = Array.from({ length: m }, (_, k) => [(k + 0.5) * n / m, level(st.slice(Math.floor(k * n / m), Math.floor((k + 1) * n / m)))]);
    const lay = ks => { const b = new Float64Array(n); let k = 0; for (let i = 0; i < n; i++) { while (k < ks.length - 1 && ks[k + 1][0] <= i) k++; const [t, v] = ks[k], q = ks[k + 1]; b[i] = !q || i <= t ? v : v + (q[1] - v) * (i - t) / (q[0] - t); } return b; };
    let b = lay(knots); for (let turn = 0; turn < 2 && n > 30 * fs; turn++) {
      let top = 0; for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(st[i] - b[i])); const lim = (turn ? 0.3 : 0.6) * part * top, hop = Math.round(2 * fs), r = 10 * fs, step = Math.max(1, Math.round(fs / 10)), ks = [];
      for (let c = 0; c < n; c += hop) { const q = []; for (let i = Math.max(0, Math.floor(c - r)); i < Math.min(n, c + r); i += step) if (Math.abs(st[i] - b[i]) < lim) q.push(st[i]); if (q.length > 0.25 * r / step) ks.push([c, median(q)]); }
      if (ks.length) b = lay(ks);
    }
    return b;
  }

  /* The crossings in y: st is its static part. {start, end (samples), sign, before, after (level of the empty bridge)}.
     part: how far the static part leaves that level, of the largest in the record; join: s between two axle groups */
  function crossings(st, fs, { part = 0.25, join = 0.5 } = {}) {
    const n = st.length, zero = baseline(st, fs, part), d = st.map((v, i) => v - zero[i]); let top = 0; for (const v of d) if (Math.abs(v) > top) top = Math.abs(v); if (!(top > 0)) return [];
    // the narrowest half of the values: 1.35 standard deviations wide when nothing but noise is there, whose largest value stays under 5 of them
    const s = Float64Array.from({ length: Math.min(n, 4000) }, (_, i) => d[Math.floor(i * n / Math.min(n, 4000))]).sort(), h = s.length >> 1; let w = Infinity; for (let i = 0; i + h < s.length; i++) w = Math.min(w, s[i + h] - s[i]); if (top < 5 * w / 1.35) return [];
    const on = part * top, off = 0.05 * top, raw = [];
    for (let i = 0; i < n; i++) { if (Math.abs(d[i]) < on) continue; let a = i, b = i; while (a > 0 && Math.abs(d[a - 1]) > off) a--; while (b < n - 1 && Math.abs(d[b + 1]) > off) b++; let p = a; for (let k = a; k <= b; k++) if (Math.abs(d[k]) > Math.abs(d[p])) p = k; raw.push({ start: a, end: b, peak: p }); i = b; }
    const out = []; for (const e of raw) { const q = out[out.length - 1]; if (q && e.start - q.end < join * fs) { q.end = e.end; if (Math.abs(d[e.peak]) > Math.abs(d[q.peak])) q.peak = e.peak; } else out.push(e); }
    // the level just before and after, where the bridge is empty: a gauge drifts with the temperature
    out.forEach((e, k) => {
      const len = e.end - e.start + 1, a = Math.max(k ? out[k - 1].end + 1 : 0, e.start - len), b = Math.min(k + 1 < out.length ? out[k + 1].start : n, e.end + 1 + len), lv = (u, v) => v - u >= 0.1 * fs ? median(st.slice(u, v)) : zero[Math.min(n - 1, u)];
      e.before = lv(a, e.start); e.after = lv(e.end + 1, b); e.sign = Math.sign(d[e.peak]) || 1; e.cut = e.start === 0 || e.end === n - 1; });
    return out;
  }

  const around = (fs, f1) => DSP.butterworthSections('bandpass', 4, fs, f1 / 1.35, Math.min(0.45 * fs, f1 * 1.35));
  // the noise around the natural frequency, as the height of a vibration: from the quietest tenth of the record
  function noiseAt(y, fs, f1) {
    const m = median(y.filter((_, i) => i % 16 === 0)), x = run(y.map(v => v - m), around(fs, f1)), w = Math.max(8, Math.round(8 / f1 * fs)), r = []; for (let a = w; a + w <= x.length; a += w >> 1) { let s = 0; for (let i = a; i < a + w; i++) s += x[i] * x[i]; r.push(Math.sqrt(2 * s / w)); }
    r.sort((a, b) => a - b); return r.length ? r[Math.floor(0.1 * r.length)] : 0;
  }
  /* The free vibration in y[from … to): {f, zeta, r2, ok (the peaks lie on a line), cycles, times, peaks, at0, rate, spread} or null when there are fewer than `least`
     cycles above 3 times the noise. f1: about the natural frequency */
  function decay(y, fs, from, to, f1, noise = 0, least = 5) {
    const n = to - from; if (n < least / f1 * fs) return null;
    const x = new Float64Array(n), m = median(y.slice(from, to)); for (let i = 0; i < n; i++) x[i] = y[to - 1 - i] - m;
    run(x, around(fs, f1)); x.reverse();
    const peaks = [], times = []; for (let i = 1; i < n - 1; i++) { const u = Math.abs(x[i - 1]), v = Math.abs(x[i]), w = Math.abs(x[i + 1]); if (v > u && v >= w && x[i] * x[i - 1] > 0) { const d = u - 2 * v + w, s = d < 0 ? 0.5 * (u - w) / d : 0; peaks.push(v - 0.25 * (u - w) * s); times.push((i + s) / fs); } }
    if (peaks.length < 2 * least) return null;
    let lo = 0; for (let i = 0; i < Math.min(peaks.length, 6); i++) if (peaks[i] > peaks[lo]) lo = i; // the band-pass needs no time to rise, but the last axle may still act
    const clean = p => Math.sqrt(Math.max(0, p * p - noise * noise)); let hi = lo; while (hi < peaks.length && peaks[hi] > Math.max(3 * noise, 0.05 * peaks[lo])) hi++;
    const k = hi - lo; if (k < 2 * least || peaks[lo] < 5 * noise) return null;
    let a = 0, b = 0, aa = 0, ab = 0, bb = 0; for (let i = lo; i < hi; i++) { const t = times[i], v = Math.log(clean(peaks[i])); a += t; b += v; aa += t * t; ab += t * v; bb += v * v; }
    const den = k * aa - a * a, rate = -(k * ab - a * b) / den, at0 = (b + rate * a) / k; let ss = 0, tt = 0; for (let i = lo; i < hi; i++) { const v = Math.log(clean(peaks[i])); ss += (v - at0 + rate * times[i]) ** 2; tt += (v - b / k) ** 2; }
    // the frequency: half a cycle from peak to peak
    let c = 0, cc = 0, ct = 0, tm = 0; for (let i = lo; i < hi; i++) { c += i; cc += i * i; ct += i * times[i]; tm += times[i]; } const half = (k * ct - c * tm) / (k * cc - c * c), fd = 1 / (2 * half), z = rate / (2 * Math.PI * fd);
    return { f: fd * Math.sqrt(1 + z * z), zeta: z / Math.sqrt(1 + z * z), r2: tt > 0 ? 1 - ss / tt : 0, spread: Math.sqrt(ss / k), ok: tt > 0 && 1 - ss / tt >= 0.9 && Math.sqrt(ss / k) < 0.2, cycles: k / 2, times, peaks, lo, hi, rate, at0, x };
  }

  /* A slow vehicle needs only low frequencies: the static part of this crossing again, up to TURNS / the base of its main peak, so
     that what bounces more slowly than the bridge stays out too. Written into st between the levels of the empty bridge. */
  function own(y, st, fs, e, fc, fixed) {
    const half = e.before + 0.5 * (st[e.peak] - e.before); let a = e.peak, b = e.peak; while (a > e.start && (st[a] - half) * e.sign > 0) a--; while (b < e.end && (st[b] - half) * e.sign > 0) b++;
    e.fc = fixed ? fc : Math.min(fc, TURNS / (2 * Math.max(1, b - a) / fs)); if (e.fc >= fc) return; // a triangle is twice as wide at its base as at half its height
    const m = Math.round(1.5 / e.fc * fs), u = Math.max(0, e.start - m), v = Math.min(y.length, e.end + m), s = smooth(y.slice(u, v), fs, e.fc); for (let i = e.start; i <= e.end; i++) st[i] = s[i - u];
  }

  /* All crossings of one signal. o: {f1 (Hz, 0 = found), cut (part of f1), fmax (Hz, 0 = found), part, how: 'filter' | 'slow' | 'value', slow (which crossing), value}
     {f1, fc, fmax, st, y, list: [{start, end, peak, time, seconds, static, total, dla, free}], error} */
  function analyse(y0, fs, o = {}) {
    const n = y0.length, y = new Float64Array(n); let last = NaN, bad = 0; for (let i = 0; i < n; i++) { if (Number.isFinite(y0[i])) last = y0[i]; else bad++; y[i] = last; } for (let i = n - 1; i >= 0; i--) if (Number.isFinite(y[i])) last = y[i]; else y[i] = last;
    if (bad > n / 2) throw new Error('More than half of the samples are missing');
    if (n < 2 * fs) throw new Error('Needs 2 s or more');
    let f1 = o.f1 > 0 ? o.f1 : null; const cut = o.cut > 0 ? o.cut : CUT, most = Math.min(0.4 * fs, 30), secs = Math.min(20, n / fs);
    if (!f1) {
      const none = () => { throw new Error('No natural frequency found: enter it under Settings'); }; f1 = peakOf(spectrum(y, fs, secs), Math.max(0.2, 4 / secs), most); if (!f1) none();
      // again from the free vibration alone: there is no static part in it
      const es = crossings(smooth(y, fs, cut * f1), fs, o), parts = es.map((e, k) => y.slice(e.end + Math.round(0.5 / f1 * fs), k + 1 < es.length ? es[k + 1].start : n)).filter(p => p.length > 8 / f1 * fs);
      if (!parts.length) { if (!peakOf(spectrum(y, fs, secs), Math.max(0.2, 4 / secs), most, 10, true)) none(); }
      else { const len = Math.min(20, Math.min(...parts.map(p => p.length)) / fs), sum = parts.map(p => spectrum(p.slice(0, Math.round(len * fs)), fs, len)).reduce((a, b) => { for (let i = 0; i < a.p.length; i++) a.p[i] += b.p[i]; return a; }), f = peakOf(sum, Math.max(0.2, 3 / len), most, 12, true); if (!f) none(); f1 = f; }
    }
    const fc = cut * f1, fmax = o.fmax > 0 ? o.fmax : Math.max(20, 5 * f1), st = smooth(y, fs, fc), all = smooth(y, fs, fmax), es = crossings(st, fs, o).filter(e => (e.end - e.start) / fs >= 1 / fc), list = [], noise = noiseAt(y, fs, f1);
    // (what is shorter than 1 / fc is the filter's own answer to a shock)
    const lost = () => { throw new Error('No crossing found. It needs strain or displacement, and moments with an empty bridge'); }; if (!es.length) lost();
    es.forEach((e, k) => {
      e.whole = 0; for (let i = e.start; i <= e.end; i++) e.whole = Math.max(e.whole, e.sign * (st[i] - e.before - (e.after - e.before) * (i - e.start) / Math.max(1, e.end - e.start)));
      own(y, st, fs, e, fc, o.cut > 0);
      const zero = i => e.before + (e.after - e.before) * Math.max(0, Math.min(1, (i - e.start) / Math.max(1, e.end - e.start))), a = Math.max(0, e.start - Math.round(0.25 / f1 * fs)), b = Math.min(n - 1, e.end + Math.round(0.25 / f1 * fs)); let s = -Infinity, t = -Infinity, at = e.peak;
      for (let i = a; i <= b; i++) { const u = e.sign * (st[i] - zero(i)), v = e.sign * (all[i] - zero(i)); if (u > s) s = u; if (v > t) { t = v; at = i; } }
      const from = e.end + Math.round(0.25 / f1 * fs), to = k + 1 < es.length ? es[k + 1].start : n; // free from when the static part is gone
      list.push({ start: e.start, end: e.end, peak: at, sign: e.sign, cut: e.cut, before: e.before, after: e.after, seconds: (e.end - e.start) / fs, static: e.sign * s, whole: e.sign * e.whole, total: e.sign * t, free: decay(y, fs, from, to, f1, noise), from, to });
    });
    if (list.every(e => Math.abs(e.static) < 0.25 * Math.abs(e.total))) lost(); // an acceleration
    const q = { f1, fc, fmax, fs, st, y: all, list, bad }; reference(q, o); return q;
  }
  // the static response each crossing is compared with
  function reference(q, o) {
    const slow = o.how === 'slow' ? q.list[(o.slow > 0 ? o.slow : 1 + q.list.reduce((a, e, i) => e.seconds > q.list[a].seconds ? i : a, 0)) - 1] : null; q.slow = slow ? q.list.indexOf(slow) : -1; // the slow one: the longest, unless told
    for (const e of q.list) { e.ref = o.how === 'value' ? o.value : o.how === 'slow' ? slow ? slow.whole : NaN : e.static; // a slow crossing hardly shakes the bridge: nothing more to take out
      e.dla = e === slow || !(e.ref * e.sign > 0.2 * e.total * e.sign) ? null : e.total / e.ref - 1; }
    return q;
  }

  // mean, largest and standard deviation of the values that are there
  function stats(v) { const a = v.filter(x => x != null && Number.isFinite(x)), n = a.length; if (!n) return null; const m = a.reduce((s, x) => s + x, 0) / n; return { n, mean: m, max: Math.max(...a), min: Math.min(...a), sd: n > 1 ? Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1)) : null }; }

  // the dynamic load allowance of the codes. SNI 1725:2016: lane load by span, truck 30 %; AASHTO LRFD: 33 %, fatigue 15 %
  const sniLane = L => L <= 50 ? 0.4 : L >= 90 ? 0.3 : 0.4 - 0.0025 * (L - 50);
  function design(code, span, own) { return code === 'sniD' ? span > 0 ? sniLane(span) : null : code === 'sniT' ? 0.3 : code === 'aashto' ? 0.33 : code === 'own' ? own > 0 ? own : null : null; }

  /* A simply supported beam (span L in m, first frequency f1 in Hz, damping zeta) under trucks {at (s), v (m/s), axles: [[distance behind the
     first (m), load]], bounce, hz}. Response at midspan: the static one from the influence line of the moment, and the vibration of
     the first mode, driven by the axles and by the bounce of the vehicle. {y, st (static), dt} */
  function simulate({ L, f1, zeta, fs, seconds, trucks, noise = 0, rnd = Math.random, k1 = 0.6 }) {
    const n = Math.round(seconds * fs), sub = Math.max(1, Math.ceil(40 * f1 / fs)), h = 1 / (fs * sub), w = 2 * Math.PI * f1, y = new Float64Array(n), st = new Float64Array(n); let u = 0, v = 0;
    const load = t => { let s = 0, q = 0, d = 0; for (const c of trucks) for (const [back, P] of c.axles) { const x = c.v * (t - c.at) - back; if (x <= 0 || x >= L) continue; const p = Math.sin(Math.PI * x / L), b = 1 + (c.bounce || 0) * Math.sin(2 * Math.PI * (c.hz || 3) * (t - c.at)); s += P * (x < L / 2 ? 2 * x / L : 2 - 2 * x / L); q += P * p; d += P * p * b; } return [s, q, d]; };
    // the first mode carries part k1 of the static strain at midspan; its vibration adds to the static response
    for (let i = 0; i < n; i++) { const [s, q] = load(i / fs); st[i] = s; y[i] = s + k1 * (u - q); for (let j = 0; j < sub; j++) { const t = i / fs + j * h, f = load(t + h / 2)[2]; const a = w * w * (f - u) - 2 * zeta * w * v; v += a * h; u += v * h; } }
    if (noise) for (let i = 0; i < n; i++) y[i] += noise * (rnd() + rnd() + rnd() - 1.5) * 2; return { y, st };
  }
  // the example: a gauge at midspan of a 40 m bridge, 5 crossings of the same truck, the first at walking pace
  function example(fs = 200) {
    let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, axles = [[0, 14], [3.6, 30], [4.95, 30]], T = (at, kmh, bounce, hz) => ({ at, v: kmh / 3.6, axles, bounce, hz });
    const trucks = [T(6, 8, 0.005, 2.6), T(48, 30, 0.03, 2.7), T(74, 45, 0.03, 2.9), T(98, 60, 0.05, 3.0), T(122, 72, 0.05, 2.8)], r = simulate({ L: 40, f1: 3.1, zeta: 0.012, fs, seconds: 146, trucks, noise: 0.25, rnd });
    for (let i = 0; i < r.y.length; i++) r.y[i] += 12 + 0.9 * Math.sin(i / fs / 90); return r; // µε; the gauge is not at zero and drifts with the sun
  }

  const CROSSMATH = { CUT, TURNS, smooth, spectrum, peakOf, level, baseline, crossings, decay, analyse, reference, stats, sniLane, design, simulate, example };
  if (typeof module !== 'undefined' && module.exports) module.exports = CROSSMATH; else root.CROSSMATH = CROSSMATH;
})(typeof window !== 'undefined' ? window : globalThis);
