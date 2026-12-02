/* Bridge load test evaluation: the math of the Load test module (loadtest.js). Deflections are in mm and count
   downward as positive: a sensor that reads a downward deflection as negative is inverted.
   Static load steps: the mean deflection while the load stands still (the hold), less the mean before loading (the
   zero), or a reading typed in (total station, levelling); its ratio to the model's deflection; for a step with the
   load removed, the residual deflection and the recovery. Truck runs: the peak deflection, the static deflection it is
   compared with (the peak of a crawl run, or of this run low-passed below the first natural frequency) and the dynamic
   amplification factor DAF = peak / static. Checks: the ratio to the model, the recovery, a deflection limit (span / N)
   and the dynamic increment DAF − 1 against the dynamic load allowance of the design. */
(function (root) {
  'use strict';
  const DSP = root.DSP || (typeof require !== 'undefined' ? require('./dsp.js') : null);

  /* ---------- units and ranges ---------- */
  const MM = { mm: 1, m: 1000, cm: 10, 'µm': 1e-3, um: 1e-3 };
  // a signal unit → its factor to mm; an acceleration or a velocity is refused, any other unit is taken as mm (noted)
  function toMm(unit) {
    const u = String(unit || '').trim();
    if (!u) return { k: 1, note: 'no unit: taken as mm' };
    const k = MM[u] ?? MM[u.toLowerCase()];
    if (k != null) return { k };
    const m = DSP && DSP.motionUnit ? DSP.motionUnit(u) : null;
    if (m && m.kind === 'acc') throw new Error(`is an acceleration (${u}): integrate it to displacement first (Signal tools ▸ Integrate…, time domain)`);
    if (m && m.kind === 'vel') throw new Error(`is a velocity (${u}): integrate it to displacement first (Signal tools ▸ Integrate…)`);
    return { k: 1, note: `unit ${u}: taken as mm` };
  }
  const end = s => s.x0 + (s.y.length - 1) * s.dx;
  const sec = v => String(+(+v).toFixed(3));
  // the samples [i0, i1) with x from a to b, clipped to the record; at least 2
  function span(s, a, b) {
    if (!(b > a)) throw new Error(`the range ${sec(a)} to ${sec(b)} s is empty`);
    const i0 = Math.max(0, Math.ceil((a - s.x0) / s.dx - 1e-9)), i1 = Math.min(s.y.length, Math.floor((b - s.x0) / s.dx + 1e-9) + 1);
    if (i1 - i0 < 2) throw new Error(`the range ${sec(a)} to ${sec(b)} s is outside the record (${sec(s.x0)} to ${sec(end(s))} s)`);
    return [i0, i1];
  }
  const mean = (y, i0, i1) => { let t = 0; for (let i = i0; i < i1; i++) t += y[i]; return t / (i1 - i0); };
  const argmax = y => { let k = 0; for (let i = 1; i < y.length; i++) if (y[i] > y[k]) k = i; return k; };

  /* ---------- one value ---------- */
  // static: k (mm per unit, with the sign) × (mean over the hold − mean over the zero); zero [0, 0]: none. The drift is
  // the change over the hold (the mean of its last quarter less that of its first), a sign that the load or the
  // reading had not settled
  function staticValue(s, hold, zero, k) {
    const [h0, h1] = span(s, hold[0], hold[1]);
    let z = 0;
    if (zero && zero[1] > zero[0]) { const [z0, z1] = span(s, zero[0], zero[1]); z = mean(s.y, z0, z1); }
    const q = Math.max(1, Math.floor((h1 - h0) / 4));
    return { value: k * (mean(s.y, h0, h1) - z), drift: k * (mean(s.y, h1 - q, h1) - mean(s.y, h0, h0 + q)), n: h1 - h0 };
  }
  // zero-phase low-pass: 4th-order Butterworth forward and backward; the ends are extended with their values first, so
  // the filter starts and ends settled
  function lowpass(y, fs, fc) {
    const n = y.length, pad = Math.min(4 * n, Math.ceil(3 * fs / fc)), z = new Float64Array(n + 2 * pad);
    for (let i = 0; i < z.length; i++) z[i] = y[Math.min(n - 1, Math.max(0, i - pad))];
    let r = DSP.iirFilter(z, fs, 'lowpass', 4, fc).y.reverse();
    r = DSP.iirFilter(r, fs, 'lowpass', 4, fc).y.reverse();
    return r.slice(pad, pad + n);
  }
  // a run from range[0] to range[1]: zeroed on its first zeroSec seconds (0: not zeroed), times k; its peak and, with
  // fc > 0, the peak of its low-passed (quasi-static) part
  function runValue(s, range, k, o = {}) {
    const [i0, i1] = span(s, range[0], range[1]), fs = 1 / s.dx, n = i1 - i0;
    if (n < 8) throw new Error('the run is shorter than 8 samples');
    const nz = o.zeroSec > 0 ? Math.min(n - 1, Math.max(1, Math.round(o.zeroSec * fs))) : 0, z0 = nz ? mean(s.y, i0, i0 + nz) : 0;
    const y = new Float64Array(n);
    for (let i = 0; i < n; i++) y[i] = k * (s.y[i0 + i] - z0);
    let lo = 0; for (let i = 0; i < n; i++) if (y[i] < lo) lo = y[i];
    const j = argmax(y), out = { peak: y[j], tPeak: s.x0 + (i0 + j) * s.dx, low: lo, n };
    if (o.fc > 0) {
      if (!(o.fc < fs / 2)) throw new Error(`the low-pass (${o.fc} Hz) must be below half the sample rate (${+(fs / 2).toPrecision(4)} Hz)`);
      const q = lowpass(y, fs, o.fc), m = argmax(q);
      out.quasi = q[m]; out.tQuasi = s.x0 + (i0 + m) * s.dx;
    }
    return out;
  }

  /* ---------- the test ---------- */
  const num = v => v === '' || v == null || !isFinite(+v) ? null : +v;
  // p: the test (loadtest.js defaults), get(window id) → the window's data {y, x0, dx, xUnit, yUnit} or null.
  // Returns per load step and per run one cell per sensor, the residuals, and the checks.
  function evaluate(p, get) {
    const sensors = p.sensors || [], notes = new Set();
    const signal = (id, j) => { // the signal of a window for sensor j and its factor to mm, downward positive
      if (id == null || id === '') throw new Error('no signal chosen');
      const s = get(+id);
      if (!s) throw new Error(`W${id} is closed or has no data`);
      if (!s.y || s.x || !(s.dx > 0)) throw new Error(`W${id} is not a uniformly sampled signal`);
      if (s.xUnit && s.xUnit !== 's') throw new Error(`W${id} is not a time signal`);
      let u; try { u = toMm(s.yUnit); } catch (e) { throw new Error(`W${id} ${e.message}`); }
      if (u.note) notes.add(`W${id}: ${u.note}`);
      return { s, k: u.k * (sensors[j] && sensors[j].invert ? -1 : 1) };
    };
    const at = (a, j) => (a && a[j] != null ? a[j] : null);

    // static load steps
    const steps = (p.steps || []).map(st => ({
      id: st.id, name: st.name, load: st.load, unload: !!st.unload,
      cells: sensors.map((_, j) => {
        const src = at(st.src, j), c = { src, model: num(at(st.model, j)) };
        try {
          if (src === 'hand') { c.value = num(at(st.hand, j)); if (c.value == null) c.err = 'no reading typed in'; }
          else { const { s, k } = signal(src, j), r = staticValue(s, st.hold || [0, 0], st.zero, k); c.value = r.value; c.drift = r.drift; }
        } catch (e) { c.err = e.message; c.value = null; }
        c.ratio = !st.unload && c.value != null && c.model ? c.value / c.model : null;
        return c;
      })
    }));
    // a step with the load removed: the residual of each sensor against the largest deflection of the loaded steps since
    // the step before that was unloaded (one load cycle)
    let from = 0;
    steps.forEach((st, i) => {
      if (!st.unload) return;
      const cycle = steps.slice(from, i).filter(x => !x.unload); from = i + 1;
      st.cells.forEach((c, j) => {
        let max = null, maxAt = null;
        for (const x of cycle) { const v = x.cells[j].value; if (v != null && (max == null || v > max)) { max = v; maxAt = x.name; } }
        c.max = max; c.maxStep = maxAt;
        c.recovery = max > 0 && c.value != null ? (max - c.value) / max * 100 : null;
      });
      // the sensor with the largest deflection in the cycle governs the check
      let g = -1; st.cells.forEach((c, j) => { if (c.max != null && c.recovery != null && (g < 0 || c.max > st.cells[g].max)) g = j; });
      st.governs = g;
    });

    // truck runs
    const runs = (p.runs || []).map(r => ({ id: r.id, name: r.name, speed: num(r.speed), crawl: !!r.crawl, ref: r.ref || 'auto',
      cells: sensors.map((_, j) => {
        const c = { src: at(r.src, j) };
        try { const { s, k } = signal(c.src, j); Object.assign(c, runValue(s, r.range || [0, 0], k, { zeroSec: num(p.zeroSec) || 0, fc: num(p.fc) || 0 })); }
        catch (e) { c.err = e.message; }
        return c;
      }) }));
    runs.forEach((r, i) => { // the static deflection each run is compared with
      let ref = null;
      if (r.ref === 'auto') ref = r.crawl ? null : [...runs.slice(0, i)].reverse().find(x => x.crawl) || runs.find(x => x.crawl && x !== r) || null;
      else if (r.ref !== 'lowpass') ref = runs.find(x => String(x.id) === String(r.ref) && x !== r) || null;
      r.refRun = ref; r.refName = ref ? ref.name : 'low-pass';
      r.cells.forEach((c, j) => {
        c.stat = ref ? ref.cells[j].peak : c.quasi;
        c.daf = c.peak != null && c.stat > 0 ? c.peak / c.stat : null;
      });
      // the sensor with the largest static deflection governs the run's DAF
      let g = -1; r.cells.forEach((c, j) => { if (c.daf != null && (g < 0 || c.stat > r.cells[g].stat)) g = j; });
      r.governs = g; r.daf = g >= 0 ? r.cells[g].daf : null;
    });

    // a sensor whose deflections are mostly upward probably reads downward as negative
    sensors.forEach((sen, j) => {
      const vs = [...steps.filter(st => !st.unload).map(st => st.cells[j].value), ...runs.map(r => r.cells[j].peak)].filter(v => v != null);
      const lows = runs.map(r => r.cells[j].low).filter(v => v != null);
      const hi = Math.max(0, ...vs), lo = Math.min(0, ...vs, ...lows);
      if (-lo > 0.05 && -lo > 2 * hi) notes.add(`${sen.name || 'Sensor ' + (j + 1)} deflects upward: tick Invert in Sensors if it reads a downward deflection as negative`);
    });
    return { steps, runs, notes: [...notes], checks: checks(p, steps, runs, sensors) };
  }

  // the checks: [{ group: 'static' | 'dynamic', label, value, limit, ok (true, false; null: nothing to check) }]
  function checks(p, steps, runs, sensors) {
    const out = [], f = (v, d = 2) => v == null || !isFinite(v) ? '–' : v.toFixed(d), name = j => (sensors[j] && sensors[j].name) || `sensor ${j + 1}`;
    const L = num(p.span), N = num(p.limitDiv), lim = L > 0 && N > 0 ? L * 1000 / N : null;
    // static: the largest deflection of the loaded steps, the ratios to the model, the recovery
    let big = null;
    steps.forEach(st => { if (!st.unload) st.cells.forEach((c, j) => { if (c.value != null && (!big || c.value > big.v)) big = { v: c.value, at: `${name(j)}, ${st.name}` }; }); });
    if (big) out.push({ group: 'static', label: 'Largest deflection', value: `${f(big.v)} mm (${big.at})`, limit: lim != null ? `span / ${N} = ${f(lim)} mm` : '', ok: lim != null ? big.v <= lim : null });
    const rmax = num(p.ratioMax);
    let worst = null;
    steps.forEach(st => st.cells.forEach((c, j) => { if (c.ratio != null && (!worst || c.ratio > worst.r)) worst = { r: c.ratio, at: `${name(j)}, ${st.name}` }; }));
    if (worst) out.push({ group: 'static', label: 'Measured / model, largest', value: `${f(worst.r)} (${worst.at})`, limit: rmax > 0 ? `at most ${f(rmax)}` : '', ok: rmax > 0 ? worst.r <= rmax : null });
    const rec = num(p.recoveryMin);
    steps.forEach(st => {
      if (!st.unload || st.governs == null || st.governs < 0) return;
      const c = st.cells[st.governs];
      out.push({ group: 'static', label: `Recovery, ${st.name}`, value: `${f(c.recovery, 1)} % (${name(st.governs)}: residual ${f(c.value)} of ${f(c.max)} mm)`, limit: rec > 0 ? `at least ${f(rec, 0)} %` : '', ok: rec > 0 ? c.recovery >= rec : null });
    });
    // dynamic: the largest peak, the DAF of every run against the dynamic load allowance
    let top = null;
    runs.forEach(r => r.cells.forEach((c, j) => { if (c.peak != null && (!top || c.peak > top.v)) top = { v: c.peak, at: `${name(j)}, ${r.name}` }; }));
    if (top) out.push({ group: 'dynamic', label: 'Largest deflection', value: `${f(top.v)} mm (${top.at})`, limit: lim != null ? `span / ${N} = ${f(lim)} mm` : '', ok: lim != null ? top.v <= lim : null });
    const im = num(p.allowance);
    runs.forEach(r => {
      if (r.daf == null || (r.crawl && r.ref === 'auto')) return;
      out.push({ group: 'dynamic', label: `DAF, ${r.name}`, value: `${f(r.daf, 3)}, increment ${f((r.daf - 1) * 100, 1)} % (${name(r.governs)}, against ${r.refName})`,
        limit: im > 0 ? `increment at most ${f(im, 0)} %` : '', ok: im > 0 ? (r.daf - 1) * 100 <= im : null });
    });
    return out;
  }

  /* ---------- a simulated load test (Help ▸ Examples) ---------- */
  // deflection at a of a simply supported span L under a point load at x, as a share of the midspan deflection under
  // a midspan load (EI cancels): δ(a, x) ∝ x' a' (L² − x'² − a'²), x' and a' measured from the nearer ends
  function influence(a, x, L) {
    if (x <= 0 || x >= L) return 0;
    const [u, w] = a <= x ? [L - x, a] : [x, L - a];
    return u * w * (L * L - u * u - w * w) / (L ** 4 / 8);
  }
  // a small deterministic random generator (Park–Miller) with Gaussian noise
  function rng(seed) {
    let s = seed % 2147483647 || 1;
    const u = () => (s = s * 16807 % 2147483647) / 2147483647;
    return () => Math.sqrt(-2 * Math.log(u())) * Math.cos(2 * Math.PI * u());
  }
  // o: {L, at: [sensor positions (m)], fs, noise (mm), offset: [mm], flip (reads downward as negative), seed}
  // static: phases [{t (s), load (share of D, the midspan deflection under the full load)}], straight ramps between
  // them, residual: the share that stays after unloading; dynamic: {v (km/h), D, f1 (Hz), zeta, before, after (s), bounce}
  function simulate(o) {
    const n = Math.round(o.seconds * o.fs), g = rng(o.seed || 7), out = o.at.map(() => new Float64Array(n));
    const sign = o.flip ? -1 : 1;
    if (o.phases) {
      const ph = o.phases, load = t => { // piecewise linear between the phases
        if (t <= ph[0].t) return ph[0].load;
        for (let i = 1; i < ph.length; i++) if (t <= ph[i].t) return ph[i - 1].load + (ph[i].load - ph[i - 1].load) * (t - ph[i - 1].t) / (ph[i].t - ph[i - 1].t);
        return ph[ph.length - 1].load;
      };
      o.at.forEach((a, s) => { const share = influence(a, o.L / 2, o.L); for (let i = 0; i < n; i++) out[s][i] = sign * o.D * share * load(i / o.fs) + (o.offset ? o.offset[s] : 0) + o.noise * g(); });
      return out;
    }
    // a truck crossing at v: the quasi-static influence line of the (bouncing) axle load plus the first mode
    // (sin πx/L, f1, ζ) driven by it, integrated in small steps
    const v = o.v / 3.6, w1 = 2 * Math.PI * o.f1, sub = 20, dt = 1 / o.fs / sub, tIn = o.before, tOut = tIn + o.L / v;
    const force = t => t < tIn || t > tOut ? 0 : 1 + o.bounce * Math.sin(2 * Math.PI * o.fBounce * (t - tIn));
    const xAt = t => (t - tIn) * v;
    let q = 0, qd = 0;
    for (let i = 0; i < n; i++) {
      const t = i / o.fs, F = force(t), x = xAt(t), phiX = t < tIn || t > tOut ? 0 : Math.sin(Math.PI * x / o.L);
      o.at.forEach((a, s) => {
        const quasi = t < tIn || t > tOut ? 0 : influence(a, x, o.L) * F;
        out[s][i] = sign * o.D * (quasi + Math.sin(Math.PI * a / o.L) * (q - phiX * F)) + (o.offset ? o.offset[s] : 0) + o.noise * g();
      });
      for (let k = 0; k < sub; k++) { // q̈ + 2ζω q̇ + ω² q = ω² φ(x) F, semi-implicit Euler
        const tt = t + k * dt, f = force(tt), ph = tt < tIn || tt > tOut ? 0 : Math.sin(Math.PI * xAt(tt) / o.L);
        qd += (w1 * w1 * (ph * f - q) - 2 * o.zeta * w1 * qd) * dt; q += qd * dt;
      }
    }
    return out;
  }

  const LOADTESTMATH = { toMm, span, staticValue, runValue, lowpass, evaluate, checks, influence, simulate };
  if (typeof module !== 'undefined' && module.exports) module.exports = LOADTESTMATH; else root.LOADTESTMATH = LOADTESTMATH;
})(typeof window !== 'undefined' ? window : globalThis);
