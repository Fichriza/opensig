/* OpenSig fatigue, the math of the Fatigue window (fatigue.js) and of test/fatigue.test.js: from a strain or stress
   record to the stress cycles, the damage and the life of a steel detail.
   turning     the peaks and valleys that remain when swings smaller than a gate are left out
   rainflow    the cycles by the rainflow method of ASTM E1049-85, 5.4.4: ranges with their mean, half cycles as 0.5
   curve       the fatigue strength of a detail: EN 1993-1-9 (slope 3 to 5 million cycles, slope 5 to 100 million, then
               none) or AASHTO LRFD (N = A / range³, without an end for ranges below the threshold)
   damage      Palmgren-Miner: the sum of cycles / cycles to failure; the life is the time that brings it to 1 */
(function (root) {
  'use strict';
  const EN = [160, 140, 125, 112, 100, 90, 80, 71, 63, 56, 50, 45, 40, 36]; // MPa at 2 million cycles
  const KSI = 6.894757; // MPa
  // A in 10⁸ ksi³, and the constant-amplitude fatigue threshold in ksi
  const AASHTO = { A: [250, 24], B: [120, 16], "B'": [61, 12], C: [44, 10], "C'": [44, 12], D: [22, 7], E: [11, 4.5], "E'": [3.9, 2.6] };

  // indices of the turning points of y (finite samples only); a swing counts when it is larger than gate
  function turning(y, gate = 0) {
    const out = []; let i = 0; while (i < y.length && !Number.isFinite(y[i])) i++; if (i >= y.length) return out;
    let lo = i, hi = i, dir = 0; const first = i;
    for (; i < y.length; i++) {
      const v = y[i]; if (!Number.isFinite(v)) continue;
      if (dir >= 0 && v > y[hi]) hi = i; if (dir <= 0 && v < y[lo]) lo = i;
      if (dir === 0) { if (y[hi] - v > gate && hi !== first || y[hi] - v > gate && y[hi] > y[first]) { if (hi !== first) out.push(first); out.push(hi); dir = -1; lo = i; } else if (v - y[lo] > gate) { if (lo !== first) out.push(first); out.push(lo); dir = 1; hi = i; } else if (y[hi] - v > gate) { out.push(hi); dir = -1; lo = i; } }
      else if (dir > 0) { if (y[hi] - v > gate) { out.push(hi); dir = -1; lo = i; } }
      else if (v - y[lo] > gate) { out.push(lo); dir = 1; hi = i; }
    }
    if (dir > 0) out.push(hi); else if (dir < 0) out.push(lo); return out;
  }

  // values of the turning points → cycles as [range, mean, count]
  function rainflow(p) {
    const s = [], out = [];
    for (const v of p) {
      s.push(v);
      while (s.length >= 3) {
        const n = s.length, X = Math.abs(s[n - 1] - s[n - 2]), Y = Math.abs(s[n - 2] - s[n - 3]); if (X < Y) break;
        if (n === 3) { out.push([Y, (s[0] + s[1]) / 2, 0.5]); s.shift(); } // Y holds the start of the record: half a cycle
        else { out.push([Y, (s[n - 2] + s[n - 3]) / 2, 1]); s.splice(n - 3, 2); }
      }
    }
    for (let i = 0; i + 1 < s.length; i++) out.push([Math.abs(s[i + 1] - s[i]), (s[i] + s[i + 1]) / 2, 0.5]);
    return out;
  }

  /* The strength of a detail. code: 'en' (category in MPa, gamma: γMf) or 'aashto' (category A … E').
     {N(range) cycles to failure, limit: endurance limit for constant ranges, cutoff: smaller ranges do nothing} */
  function curve(code, category, gamma = 1) {
    if (code === 'aashto') { const c = AASHTO[category]; if (!c) throw new Error('Unknown detail category'); const A = c[0] * 1e8 * KSI ** 3; return { code, category, A, limit: c[1] * KSI, cutoff: 0, N: r => r > 0 ? A / r ** 3 : Infinity }; }
    const C = +category / gamma; if (!(C > 0)) throw new Error('Unknown detail category'); const D = C * (2 / 5) ** (1 / 3), Lc = D * (5 / 100) ** (1 / 5);
    return { code: 'en', category: +category, gamma, limit: D, cutoff: Lc, N: r => r >= D ? 2e6 * (C / r) ** 3 : r >= Lc ? 5e6 * (D / r) ** 5 : Infinity };
  }

  const YEAR = 365.25 * 86400;
  /* y: samples; o: {scale: MPa per unit of the signal, code, category, gamma, gate (% of the largest swing), hours (a day with traffic
     like in the record), bins}. {cycles, bins: [{from, to, n, damage}], total, largest, damage, equivalent, perDay, life (years; Infinity), seconds} */
  function analyse(y, fs, o) {
    const k = o.scale, c = curve(o.code, o.category, o.gamma), s = Float64Array.from(y, v => v * k); let lo = Infinity, hi = -Infinity, n = 0; for (const v of s) if (Number.isFinite(v)) { n++; if (v < lo) lo = v; if (v > hi) hi = v; }
    if (n < 3 || !(hi > lo)) throw new Error('The signal does not change'); const gate = (o.gate || 0) / 100 * (hi - lo), at = turning(s, gate), cycles = rainflow(at.map(i => s[i])); if (!cycles.length) throw new Error('No cycles found');
    let largest = 0, total = 0, damage = 0, worst = 0; for (const [r, , m] of cycles) { if (r > largest) largest = r; total += m; damage += m / c.N(r); worst += m * r ** 3; }
    const endless = largest <= c.limit; // every range below the limit for constant ranges: no crack grows
    const count = o.bins || 12, w = nice(largest / count), N = Math.max(1, Math.ceil(largest / w - 1e-9)), bins = Array.from({ length: N }, (_, i) => ({ from: i * w, to: (i + 1) * w, n: 0, damage: 0 }));
    for (const [r, , m] of cycles) { const b = bins[Math.min(N - 1, Math.floor(r / w))]; b.n += m; b.damage += m / c.N(r); }
    const seconds = n / fs, days = seconds / 3600 / (o.hours > 0 ? o.hours : 24), used = endless ? 0 : damage;
    return { cycles, bins, width: w, total, largest, min: lo, max: hi, damage: used, raw: damage, endless, equivalent: Math.cbrt(worst / total), perDay: total / days, days, life: used > 0 ? days / used / 365.25 : Infinity, seconds, gate, curve: c };
  }
  function nice(x) { const p = 10 ** Math.floor(Math.log10(x)), q = x / p; return (q <= 1 ? 1 : q <= 2 ? 2 : q <= 2.5 ? 2.5 : q <= 5 ? 5 : 10) * p; }
  // cycles that reach each range or more, largest first: [[range, cumulative]]; the spectrum in the plot of the strength
  function exceed(cycles) { const a = cycles.map(([r, , m]) => [r, m]).sort((p, q) => q[0] - p[0]); let s = 0; return a.map(([r, m]) => [r, s += m]); }

  /* The example: an hour of strain (µε) in the bottom flange of a steel girder: 160 trucks of different weight, a vibration after
     each, and the slow rise with the sun */
  function example(fs = 50, seconds = 3600) {
    let seed = 23; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, n = Math.round(fs * seconds), y = new Float64Array(n), N = Math.round(seconds / 22.5);
    for (let k = 0; k < N; k++) {
      const at = rnd() * (seconds - 12), heavy = rnd() < 0.35, P = heavy ? 110 + 110 * rnd() ** 1.5 : 15 + 55 * rnd(), T = 1.6 + 1.4 * rnd(), f = 2.7, z = 0.012, a = 0.06 + 0.1 * rnd(), i0 = Math.floor(at * fs);
      for (let i = 0; i < 14 * fs && i0 + i < n; i++) { const t = i / fs, x = t / T; let v = 0; for (const [d, w] of [[0, 0.2], [0.13, 0.4], [0.18, 0.4]]) { const q = x - d; if (q > 0 && q < 1) v += w * (q < 0.5 ? 2 * q : 2 - 2 * q); } y[i0 + i] += P * (v + a * Math.min(1, x) * Math.sin(2 * Math.PI * f * t) * Math.exp(-2 * Math.PI * f * z * Math.max(0, t - T))); }
    }
    for (let i = 0; i < n; i++) y[i] += 35 * Math.sin(Math.PI * i / n / 1.6) + 0.8 * (rnd() + rnd() + rnd() - 1.5); return y;
  }

  const FATIGUEMATH = { EN, AASHTO, KSI, YEAR, turning, rainflow, curve, analyse, exceed, nice, example };
  if (typeof module !== 'undefined' && module.exports) module.exports = FATIGUEMATH; else root.FATIGUEMATH = FATIGUEMATH;
})(typeof window !== 'undefined' ? window : globalThis);
