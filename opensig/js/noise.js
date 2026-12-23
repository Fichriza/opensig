/* OpenSig noise analysis (Signal tools ▸ Noise analysis, Control Window): what in one or many time signals is not the
   measured quantity (the math: noisemath.js). The window has one row per signal: spikes, clipping, gaps, flat
   stretches, offset, drift and the noise floor; for the signal chosen, the values, every place found (a click shows it
   in the signal's own window), the signal with those places marked, and its spectrum with the noise floor and the
   signal-to-noise ratio per octave band. It follows its signals.
   Clean… makes a cleaned window of one or all of the signals (the operation "denoise"): spikes, gaps and flat
   stretches repaired, and the offset, the trend or the slow drift taken out. A cleaned window is linked to its signal
   like a filter; the signal itself is not changed. Clipping and the noise floor are reported only. */
(function (root) {
  'use strict';
  const { APP, UI, OPS, FORMATS } = root, NM = root.NOISEMATH;
  const S = APP.S, { h, toast, dialog, download, guard } = UI;
  const views = new WeakMap(), cache = new WeakMap(); // cache: a signal's samples → {settings: result}
  const P = w => w.op.params;
  const DETECT = ['spikeLen', 'k', 'clipLen', 'flatSec', 'fc'];
  const settingsOf = p => { const d = NM.defaults(); for (const k of DETECT) if (p && p[k] != null) d[k] = p[k]; return d; };
  const CLEAN = () => ({ gaps: true, flat: true, spikes: true, drift: 'none' });
  // d significant digits; small values as 8.17e-6
  const fmt = (v, d = 4) => v == null || !Number.isFinite(v) ? '–' : v && Math.abs(v) < 1e-3 ? (+(+v).toPrecision(d)).toExponential() : String(+(+v).toPrecision(d));
  const isTime = w => !!w && w.kind === '1d' && !!w.data && !!w.data.y && !w.data.x && w.data.xUnit === 's' && w.data.dx > 0;
  const btn = (label, title, run) => { const b = h('button', { class: 'geo-btn', title }, label); b.onclick = e => guard(run)(e); return b; };
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const secs = (n, fs) => `${fmt(n / fs, 3)} s`;

  /* ---------- the cleaned signal ---------- */
  const DRIFT_PART = { offset: 'offset removed', trend: 'trend removed', highpass: 'high-pass' };
  OPS.denoise = {
    label: p => { p = Object.assign(CLEAN(), p); const a = [p.spikes && 'spikes', p.gaps && 'gaps', p.flat && 'flat stretches', p.drift === 'offset' && 'offset', p.drift === 'trend' && 'trend', p.drift === 'highpass' && `below ${fmt(settingsOf(p).fc)} Hz`].filter(Boolean); return `Cleaned (${a.join(', ') || 'nothing'})`; },
    kind: '1d', input: 'full',
    compute(w, [d], p) {
      if (!d || !d.y || d.x || !(d.dx > 0)) throw new Error('Cleaning needs a uniformly sampled signal as parent');
      if (/Hz/.test(d.xUnit || '')) throw new Error('Cleaning is for signals over time, not for spectra');
      p = Object.assign(CLEAN(), p);
      const r = NM.clean(d.y, 1 / d.dx, Object.assign(settingsOf(p), { gaps: !!p.gaps, flat: !!p.flat, spikes: !!p.spikes, drift: p.drift }));
      const note = [r.spikes ? plural(r.spikes, 'spike replaced', 'spikes replaced') : '', r.gaps ? plural(r.gaps, 'gap filled', 'gaps filled') : '', r.flat ? plural(r.flat, 'flat stretch filled', 'flat stretches filled') : '',
        p.drift === 'highpass' ? `high-pass ${fmt(settingsOf(p).fc)} Hz` : DRIFT_PART[p.drift] || ''].filter(Boolean).join(' · ') || 'nothing to repair';
      return { y: r.y, x0: d.x0, dx: d.dx, xUnit: d.xUnit, yUnit: d.yUnit, t0abs: d.t0abs, note };
    }
  };

  /* ---------- the analysis window ---------- */
  OPS.noise = {
    label: () => 'Noise analysis', kind: 'display', input: 'full', multi: true,
    compute(w, inputs) {
      const v = viewOf(w), wins = w.parents.map(id => S.wins.get(id)).filter(Boolean);
      v.next = wins.map((win, i) => ({ win, d: inputs[i] }));
      // at most once a second (a recording in progress changes many times a second)
      clearTimeout(v.timer); v.timer = setTimeout(() => run(w, v), v.last ? Math.max(0, 1000 - (performance.now() - v.last)) : 0);
      return { dom: v.root, note: plural(wins.length, 'signal', 'signals') };
    }
  };
  function resultOf(d, o) {
    const key = JSON.stringify(o); let c = cache.get(d.y);
    if (!c || c.dx !== d.dx) { c = { dx: d.dx }; cache.set(d.y, c); }
    return c[key] || (c[key] = NM.analyse(d.y, 1 / d.dx, o));
  }
  const alive = w => S.wins.get(w.id) === w;
  async function run(w, v) {
    const token = v.token = {}, o = settingsOf(P(w)), out = [];
    v.last = performance.now(); let since = v.last;
    for (const c of v.next) {
      const good = c.d && c.d.y && c.d.y.length > 2 && !c.d.x && c.d.xUnit === 's' && c.d.dx > 0;
      let r = null, err = good ? null : 'Not a uniformly sampled time signal';
      if (good) try { r = resultOf(c.d, o); } catch (e) { err = e.message || String(e); }
      out.push({ win: c.win, d: c.d, r, err });
      if (performance.now() - since > 150) { // long signals: the page stays alive, and says how far it is
        v.info.textContent = `Analysing ${out.length} of ${v.next.length}`;
        await new Promise(go => setTimeout(go, 0)); since = performance.now();
        if (v.token !== token || !alive(w)) return;
      }
    }
    v.chans = out; v.last = performance.now(); render(w, v);
  }
  // the drift as one figure: the RMS of the trend and the slow wander, against the RMS of the signal
  const driftRatio = q => q && q.rms > 0 ? Math.hypot(q.change / Math.sqrt(12), q.wander || 0) / q.rms : null;
  const total = runs => runs.reduce((s, r) => s + r.n, 0);
  const KIND = { spike: 'Spike', clip: 'Clipping', gap: 'Gap', flat: 'Flat stretch' };
  // every place found in a signal, in time order: {kind, i, n, size}
  function places(c) {
    const r = c.r, u = c.d.yUnit ? ' ' + c.d.yUnit : '';
    return [...r.spikes.map(e => ({ kind: 'spike', i: e.i, n: e.n, size: `${fmt(e.size, 3)} σ` })), ...r.clipped.map(e => ({ kind: 'clip', i: e.i, n: e.n, size: fmt(e.level) + u })),
      ...r.gaps.map(e => ({ kind: 'gap', i: e.i, n: e.n, size: '' })), ...r.flat.map(e => ({ kind: 'flat', i: e.i, n: e.n, size: fmt(e.level) + u }))].sort((a, b) => a.i - b.i);
  }
  const at = (c, i) => (c.d.x0 || 0) + i * c.d.dx;
  // shows samples i … i + n in the signal's own window
  function show(c, i, n) {
    if (!alive(c.win)) throw new Error('The signal\'s window is closed');
    const pad = Math.max(n * 1.5, 25), a = at(c, i - pad), b = at(c, i + n + pad);
    APP.setViewX(c.win, a, b); APP.activate(c.win);
  }

  function viewOf(w) {
    let v = views.get(w); if (v) return v;
    w.op.params = Object.assign({ sel: 0 }, w.op.params || {});
    v = { chans: [] };
    v.root = h('div', { class: 'geo cab noi' });
    v.info = h('span', { class: 'cab-info' }, 'Analysing…');
    v.body = h('div', { class: 'noi-body' });
    v.bar = h('div', { class: 'geo-bar' }, btn('Clean…', 'Make cleaned windows of these signals: spikes, gaps and flat stretches repaired, offset or drift removed', () => cleanFrom(w, v)),
      btn('Settings…', 'What counts as a spike, clipping, a flat stretch and drift', () => settings(w)),
      btn('Copy', 'Copy the table of the signals (tab-separated, for Excel or Word)', () => copy(v)),
      btn('Excel…', 'Save the signals, every place found and the frequency bands as an Excel workbook (.xlsx)', () => excel(w, v)), v.info);
    v.root.append(v.bar, v.body);
    // drawn again when the page turns dark or light
    const theme = new MutationObserver(() => { if (v.chans.length) render(w, v); }); for (const el of [document.documentElement, document.body]) theme.observe(el, { attributes: true, attributeFilter: ['data-dark'] });
    const prev = w.onClose; w.onClose = () => { clearTimeout(v.timer); v.token = null; theme.disconnect(); if (prev) prev(); };
    views.set(w, v); return v;
  }

  function render(w, v) {
    const cs = v.chans, p = P(w); if (!(p.sel >= 0 && p.sel < cs.length)) p.sel = 0;
    const c = cs[p.sel], found = cs.filter(x => x.r && (x.r.spikes.length || x.r.clipped.length || x.r.gaps.length || x.r.flat.length)).length;
    v.info.textContent = !cs.length ? '' : found ? `Spikes, clipping or gaps in ${found} of ${cs.length}` : 'No spikes, clipping or gaps';
    if (!c) { v.body.replaceChildren(h('div', { class: 'cab-empty' }, 'The signals of this window are closed.')); return; }
    const keep = v.body.scrollTop, left = h('div', { class: 'noi-left' }), right = h('div', { class: 'noi-right' });
    v.body.replaceChildren(h('div', { class: 'noi-scroll' }, summary(w, v)), h('div', { class: 'noi-cols' }, left, right));
    left.append(h('h3', { class: 'noi-name', 'data-notr': '' }, `${c.win.label} · ${c.win.title}`));
    if (!c.r) { left.append(h('div', { class: 'cab-empty' }, c.err)); return; }
    if (c.r.empty || c.r.constant) { left.append(h('div', { class: 'cab-empty' }, c.r.empty ? 'This signal has no values.' : 'This signal has the same value all the time: the sensor or its channel is dead.')); return; }
    left.append(values(c), ...list(c)); right.append(...plots(v, c));
    v.body.scrollTop = keep;
  }
  // a row that can be clicked, or chosen with the keyboard
  function act(row, run) { row.tabIndex = 0; row.onclick = guard(run); row.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); guard(run)(); } }); return row; }
  const HEAD = [['Signal', ''], ['Spikes', 'Samples, or bursts of a few, far from their neighbours'], ['Clipped', 'Peaks cut off at the sensor\'s limit: runs of samples at the largest or smallest value'], ['Gaps', 'Missing values, in all'],
    ['Flat', 'One value repeated, or zeros in place of lost values, in all'], ['Offset', 'The mean of the signal'], ['Drift', 'The trend and the slow wander together, against the RMS of the signal'],
    ['Noise floor', 'The level of the broadband noise, per √Hz'], ['Signal up to', 'The highest octave band that is 3 dB or more above the noise floor']];
  function cells(c) {
    if (!c.r || c.r.empty) return null;
    const r = c.r, u = c.d.yUnit || '', q = driftRatio(r.drift);
    return [r.spikes.length ? String(r.spikes.length) : '0', r.clipped.length ? String(r.clipped.length) : '0', r.gaps.length ? secs(total(r.gaps), r.fs) : '0', r.flat.length ? secs(total(r.flat), r.fs) : '0',
      r.drift ? `${fmt(r.drift.mean, 3)} ${u}`.trim() : '–', q == null ? '–' : `${fmt(q * 100, 2)} %`, r.floor ? `${fmt(r.floor.density, 3)} ${u}`.trim() : '–', r.floor && r.floor.fTop ? `${fmt(r.floor.fTop, 3)} Hz` : '–'];
  }
  function summary(w, v) {
    const rows = v.chans.map((c, k) => {
      const x = cells(c), r = c.r, hit = r ? [r.spikes.length, r.clipped.length, r.gaps.length, r.flat.length, 0, driftRatio(r.drift) > 0.1] : [];
      const row = h('tr', { class: k === P(w).sel ? 'sel' : '' }, h('td', { 'data-notr': '' }, `${c.win.label} · ${c.win.title}`),
        ...(x ? x.map((t, i) => h('td', { class: hit[i] ? 'noi-hit' : '', 'data-notr': '' }, t)) : [h('td', { class: 'cab-note', colspan: HEAD.length - 1 }, c.err || 'This signal has no values.')]));
      return act(row, () => { P(w).sel = k; render(w, v); APP.emit(); });
    });
    return h('table', { class: 'cab-tab noi-sum' }, h('thead', {}, h('tr', {}, ...HEAD.map(([t, title]) => h('th', { title }, t)))), h('tbody', {}, ...rows));
  }
  function values(c) {
    const r = c.r, d = r.drift, u = c.d.yUnit ? ' ' + c.d.yUnit : '', f = r.floor, pct = x => x == null ? '' : ` (${fmt(x * 100, 2)} % of the RMS)`;
    const big = r.spikes.reduce((a, b) => !a || b.size > a.size ? b : a, null), row = (k, t) => h('tr', {}, h('th', { scope: 'row' }, k), h('td', {}, t));
    const levels = [...new Set(r.clipped.map(e => fmt(e.level)))].join(' / ') + u; // both limits, or one
    return h('table', { class: 'noi-val' }, h('tbody', {},
      row('Spikes', big ? `${r.spikes.length}, the largest ${fmt(big.size, 3)} σ at ${fmt(at(c, big.i), 6)} s` : 'none'),
      row('Clipping', r.clipped.length ? `${r.clipped.length} × at ${levels}, ${secs(total(r.clipped), r.fs)} in all` : 'none'),
      row('Gaps', r.gaps.length ? `${r.gaps.length}, ${secs(total(r.gaps), r.fs)} in all` : 'none'),
      row('Flat stretches', r.flat.length ? `${r.flat.length}, ${secs(total(r.flat), r.fs)} in all` : 'none'),
      ...(d ? [row('Offset', fmt(d.mean) + u + pct(d.offsetRatio)), row('Trend', `${fmt(d.change, 3)}${u} over the record${pct(d.changeRatio)}`),
        row('Slow wander', d.measurable ? `${fmt(d.wander, 3)}${u} below ${fmt(d.fc)} Hz${pct(d.wanderRatio)}` : `the record is too short to show it below ${fmt(d.fc)} Hz`)] : []),
      ...(f ? [row('Noise floor', `${fmt(f.density, 3)}${u}/√Hz`), row('Signal', f.fTop ? `stands out of the noise up to about ${fmt(f.fTop, 3)} Hz` : 'does not stand out of the noise in any band')] : [])));
  }
  const ROWS = 200;
  function list(c) {
    const ps = places(c); if (!ps.length) return [];
    const rows = ps.slice(0, ROWS).map(e => act(h('tr', {}, h('td', {}, KIND[e.kind]), h('td', {}, fmt(at(c, e.i), 7)), h('td', {}, e.n === 1 ? '1 sample' : secs(e.n, c.r.fs)), h('td', { 'data-notr': '' }, e.size)), () => show(c, e.i, e.n)));
    return [h('p', { class: 'geo-hint' }, 'Click a place to see it in the signal\'s own window.'),
      h('table', { class: 'cab-tab' }, h('thead', {}, h('tr', {}, ...['Found', 'At (s)', 'Length', 'Size'].map(t => h('th', {}, t)))), h('tbody', {}, ...rows)),
      ...(ps.length > ROWS ? [h('p', { class: 'geo-hint' }, `The first ${ROWS} of ${ps.length}; Excel… has them all.`)] : [])];
  }

  /* ---------- plots ---------- */
  const LIGHT = { trace: '#06c', spike: '#c00', clip: '#a85a00', band: 'rgba(110,120,135,.28)' }, DARK = { trace: '#5aa9ff', spike: '#ff6b6b', clip: '#ffa64d', band: 'rgba(160,170,185,.28)' };
  function frame(cv) { // the canvas at its size, with the window's colours
    const dpr = cv.dpr || root.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (!cv.isConnected || W < 40) return null;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const x = cv.getContext('2d'), cs = getComputedStyle(cv); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.font = '10px sans-serif';
    return { x, W, H, ink: cs.getPropertyValue('--geo-ink').trim() || '#222', muted: cs.getPropertyValue('--geo-muted').trim() || '#888', col: !cv.light && cv.closest('[data-dark]') ? DARK : LIGHT }; // cv.light: the report's page
  }
  const step = span => { const r = span / 6, p = 10 ** Math.floor(Math.log10(r || 1)), m = r / p; return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * p; };
  function canvas(label, height, draw, click) {
    const cv = h('canvas', { class: 'geo-svd', role: 'img', 'aria-label': label }); cv.style.height = height + 'px'; if (!click) cv.style.cursor = 'default';
    cv.redraw = () => { const f = frame(cv); if (f) draw(f, cv); };
    new ResizeObserver(() => cv.redraw()).observe(cv);
    if (click) cv.addEventListener('click', e => guard(click)(e.clientX - cv.getBoundingClientRect().left, cv.clientWidth));
    return cv;
  }
  const L = 46, R = 8;
  const mark = (style, text) => h('span', {}, h('i', { 'aria-hidden': 'true', style }), text);
  function plots(v, c) {
    const col = APP.isDark() ? DARK : LIGHT, bands = c.r.floor ? c.r.floor.bands : [];
    const time = canvas('The signal over time with the places found', 150, f => drawTime(f, c), (px, W) => { const q = (px - L) / (W - L - R); if (q >= 0 && q <= 1) show(c, Math.round(q * c.r.n), 0); });
    time.title = 'Click to see this moment in the signal\'s own window';
    return [time, h('p', { class: 'noi-legend' }, mark(`background:${col.spike};clip-path:polygon(0 0,100% 0,50% 100%)`, 'spike'), mark(`background:${col.clip};height:4px`, 'clipping'), mark(`background:${col.band}`, 'gap or flat stretch')),
      ...(c.r.floor ? [canvas('Spectrum of the signal with its noise floor', 170, f => drawSpectrum(f, c)),
        h('p', { class: 'noi-legend' }, mark('background:none;border-top:2px dashed currentColor;height:0;width:18px;vertical-align:middle', 'noise floor'), mark(`background:${col.band}`, 'less than 3 dB above it')),
        h('p', { class: 'geo-hint' }, 'The floor is the level between 60 and 80 % of the highest frequency, taken as white noise. If the signal itself reaches that far up, the floor is too high.'),
        h('div', { class: 'noi-scroll' }, h('table', { class: 'cab-tab noi-bands' }, h('tbody', {},
          h('tr', {}, h('th', { scope: 'row' }, 'Band from (Hz)'), ...bands.map(b => h('td', {}, fmt(b.f0, 3)))),
          h('tr', {}, h('th', { scope: 'row', title: 'Power in the octave band against the power of the noise floor in it' }, 'Above the floor (dB)'), ...bands.map(b => h('td', { class: b.snr >= 3 ? '' : 'off' }, b.snr.toFixed(1)))))))] : [])];
  }
  function drawTime(f, c) {
    const { x, W, H, muted, col } = f, y = c.d.y, r = c.r, n = r.n, T = 12, B = 16, w = W - L - R, X = i => L + i / n * w;
    // smallest and largest value per pixel column, once per width
    if (!c.env || c.env.w !== Math.ceil(w)) {
      const m = Math.ceil(w), lo = new Float64Array(m).fill(Infinity), hi = new Float64Array(m).fill(-Infinity);
      for (let i = 0; i < n; i++) { const q = y[i], k = Math.min(m - 1, Math.floor(i / n * m)); if (q < lo[k]) lo[k] = q; if (q > hi[k]) hi[k] = q; }
      c.env = { w: m, lo, hi, min: lo.reduce((a, b) => Math.min(a, b), Infinity), max: hi.reduce((a, b) => Math.max(a, b), -Infinity) };
    }
    const e = c.env, pad = 0.05 * (e.max - e.min) || 1, a = e.min - pad, b = e.max + pad, Y = q => T + (b - q) / (b - a) * (H - T - B);
    x.fillStyle = col.band; for (const g of r.gaps.concat(r.flat)) x.fillRect(X(g.i), T, Math.max(1.5, g.n / n * w), H - T - B);
    x.strokeStyle = muted; x.lineWidth = 0.5; x.strokeRect(L, T, w, H - T - B);
    x.fillStyle = muted; x.textAlign = 'right'; x.textBaseline = 'middle'; const sy = step(b - a) * 1.5; for (let q = Math.ceil(a / sy) * sy; q <= b; q += sy) x.fillText(fmt(+q.toPrecision(6), 3), L - 4, Y(q));
    const t0 = at(c, 0), dur = n * c.d.dx, st = step(dur); x.textAlign = 'center'; x.textBaseline = 'top'; for (let t = Math.ceil(t0 / st) * st; t <= t0 + dur; t += st) { const s = fmt(+t.toPrecision(8), 6) + ' s'; x.fillText(s, Math.min(W - 2 - x.measureText(s).width / 2, L + (t - t0) / dur * w), H - B + 3); }
    x.strokeStyle = col.trace; x.lineWidth = 1; x.beginPath(); for (let k = 0; k < e.w; k++) if (e.hi[k] >= e.lo[k]) { x.moveTo(L + k + 0.5, Y(e.hi[k]) - 0.5); x.lineTo(L + k + 0.5, Y(e.lo[k]) + 0.5); } x.stroke();
    x.fillStyle = col.clip; for (const g of r.clipped) x.fillRect(X(g.i) - 1, g.side > 0 ? T : H - B - 4, Math.max(2, g.n / n * w), 4);
    x.fillStyle = col.spike; for (const g of r.spikes) { const q = X(g.i); x.beginPath(); x.moveTo(q - 4, T - 9); x.lineTo(q + 4, T - 9); x.lineTo(q, T - 1); x.fill(); }
  }
  function drawSpectrum(f, c) {
    const { x, W, H, ink, muted, col } = f, q = c.r.floor, T = 6, B = 16, w = W - L - R, n = q.psd.length, fa = q.df, fb = (n - 1) * q.df, X = v => L + Math.log(v / fa) / Math.log(fb / fa) * w;
    const dB = Float64Array.from(q.psd, v => 10 * Math.log10(Math.max(v, 1e-300))), fl = 10 * Math.log10(Math.max(q.floor, 1e-300));
    let hi = fl; for (let k = 1; k < n; k++) if (dB[k] > hi) hi = dB[k];
    const a = fl - 12, b = Math.max(hi + 4, fl + 20), Y = v => T + (b - Math.max(a, Math.min(b, v))) / (b - a) * (H - T - B);
    x.fillStyle = col.band; for (const g of q.bands) if (g.snr < 3) x.fillRect(X(g.f0), T, X(Math.min(g.f1, fb)) - X(g.f0), H - T - B);
    x.strokeStyle = muted; x.lineWidth = 0.5; x.strokeRect(L, T, w, H - T - B); x.fillStyle = muted;
    x.textAlign = 'right'; x.textBaseline = 'middle'; const sd = Math.max(10, step(b - a)); for (let v = Math.ceil(a / sd) * sd; v <= b; v += sd) x.fillText(v + ' dB', L - 4, Y(v));
    x.textBaseline = 'top'; x.textAlign = 'center'; for (let e = Math.ceil(Math.log10(fa)); 10 ** e <= fb; e++) { const v = 10 ** e; x.fillText(fmt(v) + ' Hz', Math.min(W - 18, X(v)), H - B + 3); x.globalAlpha = 0.35; x.beginPath(); x.moveTo(X(v), T); x.lineTo(X(v), H - B); x.stroke(); x.globalAlpha = 1; }
    x.strokeStyle = col.trace; x.lineWidth = 1.2; x.beginPath(); for (let k = 1; k < n; k++) k > 1 ? x.lineTo(X(k * q.df), Y(dB[k])) : x.moveTo(X(q.df), Y(dB[1])); x.stroke();
    x.strokeStyle = ink; x.setLineDash([5, 4]); x.beginPath(); x.moveTo(L, Y(fl)); x.lineTo(W - R, Y(fl)); x.stroke(); x.setLineDash([]);
  }

  /* ---------- dialogs ---------- */
  const detectFields = o => [
    { key: 'spikeLen', label: 'Longest spike (samples)', type: 'number', value: o.spikeLen, min: 1, max: 50, step: 1, hint: 'a longer burst is taken as an event, not as noise' },
    { key: 'k', label: 'A spike stands out by (σ)', type: 'number', value: o.k, min: 3, hint: 'robust standard deviations of its surroundings; lower finds more, and more that is none' }];
  const checkDetect = x => !(x.spikeLen >= 1 && x.spikeLen <= 50) ? 'The longest spike is from 1 to 50 samples' : !(x.k >= 3) ? 'A spike stands out by 3 σ or more' : null;
  async function settings(w) {
    const o = settingsOf(P(w)), d = NM.defaults();
    const r = await dialog({ title: 'Noise analysis settings', fields: [...detectFields(o),
      { key: 'clipLen', label: 'Clipping: samples at the limit', type: 'number', value: o.clipLen, min: 2, step: 1, hint: 'in a row, at the largest or smallest value' },
      { key: 'flatSec', label: 'Flat stretch: at least (s)', type: 'number', value: o.flatSec, min: 0, hint: 'the same value for that long, and 10 samples or more; zeros count from 3 samples' },
      { key: 'fc', label: 'Slow wander below (Hz)', type: 'number', value: o.fc, min: 0, hint: 'well below the lowest natural frequency' }],
      validate: x => checkDetect(x) || (!(x.clipLen >= 2) ? 'Clipping needs 2 samples or more' : !(x.flatSec >= 0) ? 'The flat stretch is 0 s or longer' : !(x.fc > 0) ? 'The cutoff is above 0' : null),
      extra: [{ label: 'Defaults', run: (x, inp) => DETECT.forEach(k => { inp[k].value = d[k]; }) }], ok: 'Apply' });
    if (!r) return;
    Object.assign(P(w), r, { spikeLen: Math.round(r.spikeLen), clipLen: Math.round(r.clipLen) }); APP.queueCompute(w); APP.emit();
  }
  // the cleaning dialog. o: the settings shown; found: what an analysis found ({spikes, gaps, flat, clipped} or null);
  // all, one: labels of the choice between all signals and one (or none)
  function askClean(title, o, found, scope, ok) {
    const n = (k, one, many) => found ? { hint: found[k] ? `${plural(found[k], one, many)} found` : 'none found' } : {};
    return dialog({ title, fields: [
      { type: 'section', label: 'Repair' },
      Object.assign({ key: 'spikes', label: 'Spikes: put the median of the samples around in their place', type: 'check', value: !!o.spikes }, n('spikes', 'spike', 'spikes')),
      Object.assign({ key: 'gaps', label: 'Gaps: a straight line across each', type: 'check', value: !!o.gaps }, n('gaps', 'gap', 'gaps')),
      Object.assign({ key: 'flat', label: 'Flat stretches: a straight line across each', type: 'check', value: !!o.flat }, n('flat', 'flat stretch', 'flat stretches')),
      ...(found && found.clipped ? [{ type: 'info', label: 'Clipped peaks stay as they are: what the sensor cut off cannot be known.' }] : []),
      { type: 'section', label: 'Offset and drift' },
      { key: 'drift', label: 'Remove', type: 'radio', value: o.drift || 'none', options: [['none', 'Nothing (for strain, temperature or static deflection the level matters)'], ['offset', 'The offset (the mean)'], ['trend', 'The offset and the straight-line trend'], ['highpass', 'Everything slower than a cutoff (high-pass without phase shift)']] },
      { key: 'fc', label: 'Cutoff (Hz)', type: 'number', value: o.fc, min: 0, show: x => x.drift === 'highpass', hint: 'well below the lowest natural frequency' },
      ...(found ? [] : [{ type: 'section', label: 'What a spike is' }, ...detectFields(o)]),
      ...(scope ? [{ type: 'section', label: 'Signals' }, { key: 'scope', label: 'Clean', type: 'radio', value: 'all', options: [['all', scope.all], ['one', scope.one]] }] : [])],
      validate: x => x.drift === 'highpass' && !(x.fc > 0) ? 'The cutoff is above 0' : !found && checkDetect(x) || (!x.spikes && !x.gaps && !x.flat && x.drift === 'none' ? 'Choose something to repair or remove' : null), ok });
  }
  const cleaned = (win, p) => APP.derive(win, 'denoise', p, { title: `${win.title} (cleaned)` });
  const paramsOf = (r, o) => { const p = { spikes: r.spikes, gaps: r.gaps, flat: r.flat, drift: r.drift }; for (const k of DETECT) p[k] = r[k] != null ? r[k] : o[k]; return p; };
  async function cleanFrom(w, v) {
    const cs = v.chans.filter(c => c.r && !c.r.empty && alive(c.win)); if (!cs.length) throw new Error('There is no signal to clean');
    const one = v.chans[P(w).sel], here = cs.includes(one) ? one : cs[0], sum = k => cs.reduce((s, c) => s + c.r[k].length, 0), o = settingsOf(P(w));
    const found = { spikes: sum('spikes'), gaps: sum('gaps'), flat: sum('flat'), clipped: sum('clipped') };
    const r = await askClean('Clean signals', Object.assign({}, o, { spikes: found.spikes > 0, gaps: found.gaps > 0, flat: found.flat > 0, drift: 'none' }), found,
      cs.length > 1 ? { all: `All ${cs.length} signals, each in a window of its own`, one: `Only ${here.win.label} · ${here.win.title}` } : null, 'Clean');
    if (!r) return;
    const list = r.scope === 'one' || cs.length === 1 ? [here] : cs, p = paramsOf(r, o);
    list.forEach(c => { if (alive(c.win)) cleaned(c.win, p); });
    toast(`${plural(list.length, 'cleaned window', 'cleaned windows')} made; the original signals are unchanged`);
  }
  // Signal tools ▸ Clean signal…: without the analysis window
  async function cleanActive() {
    const w = timeWindow(), o = Object.assign(settingsOf(null), CLEAN()), r = await askClean('Clean signal', o, null, null, 'Clean');
    return r ? cleaned(w, paramsOf(r, o)) : null;
  }
  // the settings of a cleaned window (Properties, its context menu)
  async function cleanSettings(w) {
    const o = Object.assign(settingsOf(P(w)), CLEAN(), P(w)), r = await askClean('Cleaning settings', o, null, null, 'Apply'); if (!r) return;
    const named = w.title !== w.opLabel; w.op.params = paramsOf(r, o); if (!named) w.title = w.opLabel; w.updateTitle(); APP.queueCompute(w); APP.emit();
  }

  /* ---------- copy, Excel ---------- */
  const need = v => { const cs = v.chans.filter(c => c.r); if (!cs.length) throw new Error('There is nothing to save yet'); return cs; };
  function rowsOf(cs) {
    return [['Window', 'Signal', 'Unit', 'Samples', 'Sample rate (Hz)', 'Spikes', 'Clipped runs', 'Clipped (s)', 'Gaps', 'Gaps (s)', 'Flat stretches', 'Flat (s)', 'Offset', 'Trend over the record', 'Slow wander (RMS)', 'RMS without offset', 'Noise floor (per √Hz)', 'Signal up to (Hz)'],
      ...cs.map(c => { const r = c.r, d = r.drift || {}, f = r.floor || {}, t = a => total(a) / r.fs; return [c.win.label, c.win.title, c.d.yUnit || '', r.n, r.fs, r.spikes.length, r.clipped.length, t(r.clipped), r.gaps.length, t(r.gaps), r.flat.length, t(r.flat), d.mean ?? null, d.change ?? null, d.wander ?? null, d.rms ?? null, f.density ?? null, f.fTop ?? null]; })];
  }
  async function copy(v) {
    const cs = need(v), txt = rowsOf(cs).map(r => r.map(x => x == null ? '' : typeof x === 'number' ? String(+x.toPrecision(8)) : x).join('\t')).join('\r\n');
    await navigator.clipboard.writeText(txt); toast('Table of the signals copied: paste it into Excel or Word');
  }
  const MAX = 50000;
  function excel(w, v) {
    const cs = need(v), o = settingsOf(P(w)), all = cs.flatMap(c => c.r.empty ? [] : places(c).map(e => [c.win.label, c.win.title, KIND[e.kind], at(c, e.i), e.n, e.n / c.r.fs, e.size]));
    const book = [{ name: 'Signals', rows: rowsOf(cs), widths: [8, 34, 9, 10, 16, 8, 12, 11, 7, 9, 13, 9, 12, 20, 18, 18, 20, 16] },
      { name: 'Found', rows: [['Window', 'Signal', 'Found', 'At (s)', 'Samples', 'Length (s)', 'Size'], ...all.slice(0, MAX), ...(all.length > MAX ? [[`The first ${MAX} of ${all.length}`]] : [])], widths: [8, 34, 13, 14, 9, 11, 18] },
      { name: 'Bands', rows: [['Window', 'Signal', 'From (Hz)', 'To (Hz)', 'Power in the band', 'Power of the noise floor', 'Above the floor (dB)'], ...cs.flatMap(c => c.r.floor ? c.r.floor.bands.map(b => [c.win.label, c.win.title, b.f0, b.f1, b.power, b.noise, { v: b.snr, fmt: '0.0' }]) : [])], widths: [8, 34, 11, 11, 18, 22, 20] },
      { name: 'Info', header: 0, widths: [30, 90], rows: [[{ v: 'Noise analysis', bold: true }], ['Exported', new Date().toLocaleString()], [],
        ['Spike', `up to ${o.spikeLen} samples, at least ${o.k} robust standard deviations from the median of the samples around it and from the line between its neighbours`],
        ['Clipping', `at least ${o.clipLen} samples in a row at the largest or smallest value (spikes left out)`], ['Flat stretch', `one value for at least ${o.flatSec} s and ${o.flatMin} samples; exact zeros from ${o.zeroMin} samples`],
        ['Slow wander', `what a moving average of 1 / (${o.fc} Hz), run twice, keeps of the signal less its mean and trend`],
        ['Noise floor', 'median of the power spectral density between 60 and 80 % of the Nyquist frequency, taken as white noise; spikes repaired first'], ['Signal up to', 'top of the highest octave band 3 dB or more above the floor']] }];
    download('noise analysis.xlsx', FORMATS.xlsx(book));
  }

  /* ---------- menus ---------- */
  function timeWindow() { const w = S.active; if (!isTime(w)) throw new Error('Select a time-signal window first.'); return w; }
  function open(wins, rect) {
    const ws = wins.filter(isTime); if (!ws.length) throw new Error('Select a time-signal window first.');
    const dw = S.desktop.clientWidth || 1000, dh = S.desktop.clientHeight || 700, rw = Math.min(1080, dw - 20), rh = Math.min(680, dh - 20);
    return APP.createWindow({ kind: 'display', title: 'Noise analysis', op: { type: 'noise', params: { sel: 0 } }, parents: ws.map(x => x.id), rect: rect || { x: Math.max(0, dw - rw - 10), y: Math.max(0, (dh - rh) / 4), w: rw, h: rh } });
  }
  async function openSeveral() { timeWindow(); const ws = await UI.pickWindows('Noise analysis of several signals', 'One table for all of them; Clean… can then clean them all in one go.', 1, isTime); return ws ? open(ws) : null; }
  const menu = UI.MENUS.find(m => m.label === 'Signal tools'), k = menu.items.findIndex(it => it.label === 'Remove peaks…'), en = () => isTime(S.active);
  menu.items.splice(k + 1, 0, { label: 'Noise analysis', en, run: () => open([timeWindow()]) }, { label: 'Noise analysis of several signals…', en, run: openSeveral }, { label: 'Clean signal (spikes, gaps, drift)…', en, run: cleanActive });
  root.CONTROL_EXTRA = (prev => ws => (prev ? prev(ws) : []).concat([{ label: 'Noise analysis of the selected signals', en: () => ws.some(isTime), run: () => open(ws) }]))(root.CONTROL_EXTRA);
  const prevExtra = UI.extraWindowItems;
  UI.extraWindowItems = w => {
    const out = prevExtra ? prevExtra(w) : [];
    if (w.op && w.op.type === 'noise') out.unshift({ label: 'Clean…', run: () => cleanFrom(w, viewOf(w)) }, { label: 'Settings…', run: () => settings(w) }, '-');
    else if (w.op && w.op.type === 'denoise' && !w.frozen) out.unshift({ label: 'Cleaning settings…', run: () => cleanSettings(w) }, '-');
    return out;
  };
  // Help ▸ Examples: three sensors of the bridge deck with the faults real records have
  function example() {
    const d = root.GEOMATH.bridgeDeck({ seconds: 120 }), fs = d.fs, dh = S.desktop.clientHeight || 700, dw = S.desktop.clientWidth || 1000, left = Math.round(dw * 0.34), hh = Math.floor(dh / 3);
    const [a, b, c] = [1, 2, 6].map(i => Float64Array.from(d.signals[i])), rms = y => Math.sqrt(y.reduce((s, v) => s + v * v, 0) / y.length);
    [7.31, 24.8, 41.12, 66.6, 93.05].forEach((t, q) => { a[Math.round(t * fs)] += (q % 2 ? -1 : 1) * (12 + 6 * q) * rms(a); }); // a loose cable
    const lim = 1.8 * rms(b); for (let i = 0; i < b.length; i++) b[i] = Math.max(-lim, Math.min(lim, b[i])); // the range set too small
    const r = rms(c); for (let i = 0; i < c.length; i++) c[i] += r * (3 + 0.02 * i / fs + 1.2 * Math.sin(2 * Math.PI * 0.03 * i / fs)); // warming up
    c.fill(NaN, 3000, 3180); c.fill(0, 7000, 7060);
    const wins = [['Deck 10 m, loose cable', a], ['Deck 15 m, range too small', b], ['Deck 10 m north, drift and dropouts', c]].map(([title, y], q) => APP.createWindow({ kind: '1d', title, source: { type: 'generator' },
      data: { y, x0: 0, dx: 1 / fs, xUnit: 's', yUnit: 'm/s²' }, rect: { x: 0, y: q * hh, w: left - 4, h: hh - 4 } }));
    return open(wins, { x: left, y: 0, w: dw - left, h: dh });
  }
  const EXAMPLE = 'Noisy records: spikes, clipping, dropouts and drift', ex = UI.findItem('Help', 'Examples');
  UI.EXAMPLES[EXAMPLE] = example; if (ex && ex.sub) ex.sub.push({ label: EXAMPLE, run: example });

  // for the report (report.js): the signals of an analysis window with what was found, and their plots on its stage
  function report(w) {
    const v = viewOf(w), o = settingsOf(P(w));
    const cs = w.parents.map(id => S.wins.get(id)).filter(Boolean).map(win => { const c = v.chans.find(x => x.win === win && x.d === win.data); return c || { win, d: win.data, r: isTime(win) ? resultOf(win.data, o) : null, err: 'Not a uniformly sampled time signal' }; });
    return { head: HEAD.map(x => x[0]), signals: cs.map(c => ({ name: c.win.title, cells: cells(c), err: c.err, places: c.r && !c.r.empty ? places(c).map(e => ({ kind: KIND[e.kind], at: at(c, e.i), n: e.n, seconds: e.n / c.r.fs, size: e.size })) : [],
      draw: c.r && !c.r.empty && !c.r.constant ? (st, spectrum) => { Object.assign(st.canvas, { dpr: st.dpr, light: true }); const f = frame(st.canvas), env = c.env; if (!f || spectrum && !c.r.floor) return; if (spectrum) drawSpectrum(f, c); else { drawTime(f, c); c.env = env; } } : null, spectrum: !!(c.r && c.r.floor) })) };
  }

  root.NOISE = { report, open, example, settings, cleanSettings, kit: { fmt, btn, act, frame, canvas, step, mark, isTime, plural } }; // kit: for the windows made like this one (room.js, loudness.js)
})(window);
