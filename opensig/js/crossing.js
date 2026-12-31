/* OpenSig vehicle crossings (Signal tools ▸ Vehicle crossings…, Control Window): the dynamic load test of a bridge from the
   strain or deflection of one or many gauges (the math: crossmath.js). Every crossing is found by itself; the window has
   the dynamic load allowance against that of a code, the natural frequency and the damping from the free vibration after
   each vehicle, one row per crossing, and for the crossing chosen the signal with its static part and the decay with the
   line its damping comes from. It follows its signals.
   CROSSING.kit: for the Fatigue window, which is made like this one (fatigue.js). */
(function (root) {
  'use strict';
  const { APP, UI, OPS, FORMATS } = root, X = root.CROSSMATH, { fmt, btn, act, frame, canvas, step, mark, isTime, plural } = root.NOISE.kit;
  const S = APP.S, { h, toast, dialog, download } = UI;
  const views = new WeakMap(), results = new WeakMap(); // results: samples → {key: result}
  const P = w => w.op.params, alive = w => S.wins.get(w.id) === w, name = w => `${w.label} · ${w.title}`;
  const dec = (v, d) => v == null || !Number.isFinite(v) ? '–' : (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('-', '−'), pct = (v, d = 1) => dec(v == null ? v : 100 * v, d);
  const pause = () => new Promise(go => setTimeout(go, 0));

  /* ---------- shared with the Fatigue window ---------- */
  const SIGN = { bad: '✕', note: '!', ok: '✓' };
  const item = (kind, head, text, raw) => h('li', {}, h('span', { class: 'aud-mark ' + kind, 'aria-hidden': 'true' }, SIGN[kind]), h('div', {}, h('strong', raw ? { 'data-notr': '' } : {}, head), ...(text ? [h('p', {}, text)] : [])));
  const row = (k, big, note, title) => h('tr', { title }, h('th', { scope: 'row' }, k), h('td', {}, h('b', {}, big), ' ', h('span', { class: 'cab-note' }, note)));
  // the result of `make` for these samples and settings, kept as long as the samples are
  function keep(store, y, key, make) { let c = store.get(y); if (!c) store.set(y, c = {}); return c[key] || (c[key] = make()); }
  // one signal after the other, with the page alive in between: each {win, d} → out or errs
  async function each(w, v, one) {
    const token = v.token = {}, out = [], errs = []; v.last = performance.now();
    for (const c of v.next) {
      if (v.next.length > 1 || !v.done) { v.info.textContent = 'Analysing…'; await pause(); } if (v.token !== token || !alive(w)) return null;
      try { const d = c.d; if (!d || !d.y || d.x || d.xUnit !== 's' || !(d.dx > 0)) throw new Error('Not a uniformly sampled time signal'); out.push(one(c.win, d)); } catch (e) { errs.push({ win: c.win, text: e.message || String(e) }); }
    }
    v.out = out; v.errs = errs; v.done = true; v.last = performance.now(); return out;
  }
  // the compute of an operation whose window shows its own content; run: called at most once a second
  function follow(w, inputs, v, run) {
    v.next = w.parents.map((id, i) => ({ win: S.wins.get(id), d: inputs[i] })).filter(c => c.win);
    clearTimeout(v.timer); v.timer = setTimeout(() => run(w, v), v.last ? Math.max(0, 1000 - (performance.now() - v.last)) : 0); return { dom: v.root };
  }
  function view(w, cls, buttons, render) {
    const v = { out: [], errs: [], info: h('span', { class: 'cab-info' }, 'Analysing…'), body: h('div', { class: 'noi-body' }) };
    v.root = h('div', { class: `geo cab noi aud ${cls}` }, h('div', { class: 'geo-bar' }, ...buttons(v), v.info), v.body);
    const theme = new MutationObserver(() => { if (v.done) render(w, v); }); for (const el of [document.documentElement, document.body]) theme.observe(el, { attributes: true, attributeFilter: ['data-dark'] });
    const prev = w.onClose; w.onClose = () => { clearTimeout(v.timer); v.token = null; theme.disconnect(); if (prev) prev(); }; return v;
  }
  function openWindow(type, title, wins, rect, params) {
    const ws = wins.filter(isTime); if (!ws.length) throw new Error('Select a time-signal window first.');
    const dw = S.desktop.clientWidth || 1000, dh = S.desktop.clientHeight || 700, rw = Math.min(1000, dw - 20), rh = Math.min(700, dh - 20);
    return APP.createWindow({ kind: 'display', title, op: { type, params: params || {} }, parents: ws.map(x => x.id), rect: rect || { x: Math.max(0, dw - rw - 10), y: Math.max(0, (dh - rh) / 4), w: rw, h: rh } });
  }
  async function add(w, intro) {
    const rest = [...S.wins.values()].filter(x => isTime(x) && !w.parents.includes(x.id)); if (!rest.length) throw new Error('There is no other time signal. Open or record one first.');
    const r = await dialog({ title: 'Add signals', intro, fields: rest.map((o, i) => ({ key: 'w' + i, label: name(o), type: 'check', value: false })), ok: 'Add' }); if (!r) return;
    const ids = rest.filter((o, i) => r['w' + i]).map(o => o.id); if (!ids.length) return; w.parents = w.parents.concat(ids); APP.queueCompute(w); APP.emit();
  }
  // the box of a plot with its axes; x and y: [from, to]; ticks as text by tx, ty. {X, Y, w, h}
  const L = 50, R = 10, T = 8, B = 18;
  function axes(f, [x0, x1], [y0, y1], unitX, unitY, tx = v => String(+v.toPrecision(6))) {
    const { x, W, H, muted } = f, w = W - L - R, ht = H - T - B, X = v => L + (v - x0) / (x1 - x0) * w, Y = v => T + (y1 - v) / (y1 - y0) * ht;
    x.strokeStyle = x.fillStyle = muted; x.lineWidth = 0.5; x.strokeRect(L, T, w, ht); x.textAlign = 'right'; x.textBaseline = 'middle';
    const sy = step((y1 - y0) * 1.2); for (let i = Math.ceil(y0 / sy); i * sy <= y1 + 1e-9 * sy; i++) { const v = i * sy; if (Y(v) < T + 4) continue; x.fillText(String(+v.toPrecision(4)).replace('-', '−'), L - 4, Y(v)); x.globalAlpha = 0.3; x.beginPath(); x.moveTo(L, Y(v)); x.lineTo(W - R, Y(v)); x.stroke(); x.globalAlpha = 1; }
    x.textBaseline = 'top'; x.fillText(unitY, L - 4, H - B + 4); x.textAlign = 'center'; const sx = step((x1 - x0) * 1.2);
    for (let i = Math.ceil(x0 / sx); i * sx <= x1 + 1e-9 * sx; i++) { const v = i * sx, s = `${tx(v)}${unitX}`, half = x.measureText(s).width / 2; x.fillText(s, Math.max(L + 3 + half, Math.min(W - 2 - half, X(v))), H - B + 4); } return { X, Y, w, h: ht };
  }
  // samples a … b of get(i) as a line: the lowest and the highest value per pixel
  function trace(x, a, b, get, X, Y, width) {
    const n = b - a + 1, per = Math.max(1, Math.floor(n / Math.max(1, width))); x.beginPath(); let on = false;
    for (let k = a; k <= b; k += per) { let lo = Infinity, hi = -Infinity; for (let i = k; i < Math.min(b + 1, k + per); i++) { const q = get(i); if (q < lo) lo = q; if (q > hi) hi = q; } if (lo > hi) { on = false; continue; } const px = X(k); on ? x.lineTo(px, Y(lo)) : x.moveTo(px, Y(lo)); if (hi > lo) x.lineTo(px, Y(hi)); on = true; } x.stroke();
  }
  // a picture of the report: a plot drawn on the report's page
  const onPage = draw => st => { Object.assign(st.canvas, { dpr: st.dpr, light: true }); const f = frame(st.canvas); if (f) draw(f); };

  /* ---------- the analysis ---------- */
  OPS.crossing = { label: () => 'Vehicle crossings', kind: 'display', input: 'full', multi: true, compute: (w, inputs) => follow(w, inputs, viewOf(w), run),
    remap: (op, id) => { const to = k => String(k).replace(/^\d+/, n => id(+n) || n), p = op.params || {}; return { type: op.type, params: Object.assign({}, p, { sel: to(p.sel || ''), skip: (p.skip || []).map(to) }) }; } }; // the keys of the crossings begin with their window's number
  const START = () => ({ sel: '', skip: [], how: 'filter', slow: 0, value: 0, f1: 0, cut: 0, fmax: 0, part: 25, code: '', span: 0, own: 0 });
  async function run(w, v) {
    const p = P(w), o = { f1: p.f1, cut: p.cut, fmax: p.fmax, part: p.part / 100 }, key = JSON.stringify(o);
    const out = await each(w, v, (win, d) => { const q = keep(results, d.y, key + d.dx, () => X.analyse(d.y, 1 / d.dx, o)); return { win, d, q: X.reference(Object.assign({}, q, { list: q.list.map(e => Object.assign({}, e)) }), p) }; }); if (!out) return;
    v.rows = out.flatMap(c => c.q.list.map((e, k) => ({ c, e, n: k + 1, key: `${c.win.id}:${Math.round(e.peak * c.d.dx * 10)}`, at: (c.d.x0 || 0) + e.start * c.d.dx }))); render(w, v);
  }
  function viewOf(w) {
    let v = views.get(w); if (v) return v; w.op.params = Object.assign(START(), w.op.params || {});
    v = view(w, 'room cross', v => [btn('Add signals…', 'More gauges of the same test: the table shows the crossings of all', () => add(w, 'Other gauges, or other records of the same bridge.')), btn('Settings…', 'The static response, the code to compare with and the natural frequency', () => settings(w)),
      btn('Copy', 'Copy the table (tab-separated, for Excel or Word)', () => copy(w, v)), btn('Excel…', 'Save every crossing as an Excel workbook (.xlsx)', () => excel(w, v))], render);
    v.rows = []; views.set(w, v); return v;
  }
  const used = (w, v) => v.rows.filter(r => !P(w).skip.includes(r.key)), place = r => `${r.c.win.label} · ${r.at.toFixed(1)} s`;
  const damped = r => r.e.free && r.e.free.ok ? r.e.free : null;
  function summary(w, v) {
    const p = P(w), u = used(w, v), units = new Set(u.map(r => r.c.d.yUnit || '')), big = u.reduce((a, r) => !a || Math.abs(r.e.total) > Math.abs(a.e.total) ? r : a, null);
    return { u, dla: X.stats(u.map(r => r.e.dla)), f: X.stats(u.map(r => damped(r) && r.e.free.f)), z: X.stats(u.map(r => damped(r) && r.e.free.zeta)), big: units.size === 1 ? big : null, design: X.design(p.code, p.span, p.own / 100) };
  }
  const CODES = { sniD: 'SNI 1725:2016, lane load D', sniT: 'SNI 1725:2016, truck load T', aashto: 'AASHTO LRFD', own: 'a value of your own' };
  const chosen = (w, v) => v.rows.find(r => r.key === P(w).sel) || used(w, v).reduce((a, r) => r.e.dla != null && (!a || r.e.dla > a.e.dla) ? r : a, null) || v.rows[0];

  function render(w, v) {
    const p = P(w), n = v.rows.length, top = v.body.scrollTop, errs = v.errs.map(e => item('bad', name(e.win), e.text, true)); v.info.textContent = n ? plural(n, 'crossing', 'crossings') : '';
    if (!n) { v.body.replaceChildren(h('div', { class: 'cab-empty' }, errs.length ? h('ul', { class: 'aud-list' }, ...errs) : 'The signals of this window are closed.')); return; }
    const q = summary(w, v), one = chosen(w, v), left = h('div', { class: 'noi-left' }, values(p, q), h('ul', { class: 'aud-list' }, ...errs, ...findings(w, v, q)), table(w, v, one));
    v.body.replaceChildren(h('div', { class: 'noi-cols' }, left, h('div', { class: 'noi-right' }, ...plots(p, one)))); v.body.scrollTop = top;
  }

  function values(p, q) {
    const { dla, f, z, big, design } = q, u = big && big.c.d.yUnit ? ' ' + big.c.d.yUnit : '', rows = [
      row('Dynamic load allowance', dla ? `${pct(dla.mean)} %` : '–', dla ? dla.n > 1 ? `mean of ${dla.n} crossings, largest ${pct(dla.max)} %` : 'one crossing' : 'no crossing to compare', 'How much larger the response is than the static one: (total − static) / static')];
    if (p.code) rows.push(row('Design value', design == null ? '–' : `${pct(design)} %`, design == null ? 'enter the span under Settings' : p.code === 'sniD' ? `SNI 1725:2016, lane load D, span ${fmt(p.span)} m` : CODES[p.code], 'The allowance that the code asks for'));
    rows.push(row('Natural frequency', f ? `${dec(f.mean, 3)} Hz` : '–', f ? 'from the free vibration' : 'no clear free vibration', 'The frequency at which the empty bridge goes on vibrating'),
      row('Damping', z ? `${pct(z.mean, 2)} %` : '–', z ? z.n > 1 ? `± ${pct(z.sd, 2)} %, ${z.n} decays` : 'one decay' : 'no clear free vibration', 'Damping ratio, from the logarithmic decrement of the free vibration'));
    if (big) rows.push(row('Largest response', `${fmt(big.e.total)}${u}`, `static ${fmt(big.e.ref)}${u}`, 'The largest total response of the crossings used, and the static response it is compared with'));
    return h('table', { class: 'noi-val room-val' }, h('tbody', {}, ...rows));
  }
  function findings(w, v, q) {
    const p = P(w), out = [], u = q.u; if (!u.length) return [item('note', 'Every crossing is left out', 'Tick one in the table to use it.')];
    if (q.design != null && q.dla) {
      const over = u.filter(r => r.e.dla > q.design).length; if (!over) out.push(item('ok', 'No crossing is over the design value'));
      else out.push(item('note', plural(over, 'crossing is over the design value', 'crossings are over the design value'), 'The design value goes with the full design load. Light vehicles often shake a bridge more, in per cent, than heavy ones.'));
    }
    if (p.how === 'filter') {
      const t = u.map(r => r.e.seconds).sort((a, b) => a - b), slow = u.find(r => r.e.seconds > 2.5 * t[t.length >> 1]);
      if (slow) out.push(item('note', `A slow crossing at ${slow.at.toFixed(1)} s`, 'If it was the same vehicle, choose it under Settings as the static response: that is more accurate than filtering.'));
      else out.push(item('note', 'Static response by filtering', 'The allowance is good to about 5 points per cent, and to 9 on spans under 30 m. A slow crossing of the same vehicle is more accurate.'));
    } else if (p.how === 'slow') for (const c of v.out) { const s = c.q.list[c.q.slow]; out.push(s ? item('ok', `Compared with the crossing at ${((c.d.x0 || 0) + s.start * c.d.dx).toFixed(1)} s`, v.out.length > 1 ? c.win.label : 'It must be the same vehicle on the same lane.') : item('bad', 'The slow crossing is not there', `${c.win.label} has ${c.q.list.length} crossings.`)); }
    else out.push(item(p.value ? 'ok' : 'bad', p.value ? `Compared with ${fmt(p.value)}` : 'No static response entered', 'The value under Settings, in the units of the signal.'));
    const cut = u.filter(r => r.e.cut).length, few = u.filter(r => !damped(r) && !(p.how === 'slow' && r.c.q.list[r.c.q.slow] === r.e)).length, bad = v.out.reduce((s, c) => s + c.q.bad, 0);
    if (cut) out.push(item('note', 'The record starts or ends during a crossing', 'Its values may be too small. Untick it to leave it out.'));
    if (few) out.push(item('note', `No damping from ${plural(few, 'crossing', 'crossings')}`, 'The free vibration there is too weak or too short, or two modes beat against each other.'));
    if (bad) out.push(item('note', plural(bad, 'sample is missing', 'samples are missing'), 'The last value before was taken in their place.')); return out;
  }
  const COLS = [['Duration (s)', 'How long the static part lasts', r => dec(r.e.seconds, 1)], ['Static peak', 'Largest static response', r => fmt(r.e.ref)], ['Total peak', 'Largest response, static and dynamic', r => fmt(r.e.total)], ['Allowance (%)', 'Dynamic load allowance: (total − static) / static', r => pct(r.e.dla)],
    ['f (Hz)', 'Frequency of the free vibration', r => damped(r) ? dec(r.e.free.f, 3) : '–'], ['Damping (%)', 'Damping ratio of the free vibration', r => damped(r) ? pct(r.e.free.zeta, 2) : '–']];
  function table(w, v, one) {
    const p = P(w), rows = v.rows.map(r => {
      const box = h('input', { type: 'checkbox', 'aria-label': 'Use this crossing' }); box.checked = !p.skip.includes(r.key); box.onclick = box.onkeydown = e => e.stopPropagation();
      box.onchange = () => { p.skip = box.checked ? p.skip.filter(k => k !== r.key) : p.skip.concat(r.key); render(w, v); APP.emit(); };
      return act(h('tr', { class: r === one ? 'sel' : '' }, h('td', { class: 'room-use' }, box), h('td', { 'data-notr': '' }, place(r)), ...COLS.map(c => h('td', { 'data-notr': '' }, c[2](r)))), () => { p.sel = r.key; render(w, v); APP.emit(); });
    }), u = [...new Set(v.rows.map(r => r.c.d.yUnit || ''))], unit = u.length === 1 && u[0] ? ` (${u[0]})` : '';
    return h('div', {}, h('div', { class: 'noi-scroll cross-list' }, h('table', { class: 'cab-tab room-bangs' }, h('thead', {}, h('tr', {}, h('th', { title: 'Untick a crossing to leave it out of the mean' }, 'Use'), h('th', {}, 'Crossing'), ...COLS.map(([t, title]) => h('th', { title }, t, ...(/peak$/.test(t) ? [h('span', { 'data-notr': '' }, unit)] : []))))), h('tbody', {}, ...rows))),
      h('p', { class: 'geo-hint' }, 'A dash: not measurable. Click a crossing to see it.'));
  }

  /* ---------- plots ---------- */
  function plots(p, r) {
    const c = APP.isDark() ? { sig: '#5aa9ff', st: '#ffa64d' } : { sig: '#06c', st: '#a85a00' }, line = (col, dash, t) => mark(`background:none;border-top:2px ${dash} ${col};height:0;width:18px;vertical-align:middle`, t), u = r.c.d.yUnit || '', free = r.e.free;
    const one = canvas('The crossing chosen with its static part', 210, f => drawCrossing(f, p, r), () => { if (!alive(r.c.win)) throw new Error('The signal\'s window is closed'); const d = r.c.d, t = i => (d.x0 || 0) + i * d.dx, s = r.e.seconds; APP.setViewX(r.c.win, t(r.e.start) - Math.max(1, s / 2), t(r.e.end) + Math.max(4, s)); APP.activate(r.c.win); }); one.title = 'Click to show the crossing in the signal\'s window';
    return [h('h3', { class: 'noi-name', 'data-notr': '' }, `${name(r.c.win)}, ${r.at.toFixed(1)} s`), one, h('p', { class: 'noi-legend' }, line(c.sig, 'solid', 'signal'), line(c.st, 'solid', 'static part'), ...(p.how === 'filter' ? [] : [line('currentColor', 'dashed', 'static response compared with')])),
      ...(free ? [canvas('Free vibration after the crossing', 170, f => drawFree(f, r)), h('p', { class: 'geo-hint' }, free.ok ? `Free vibration after the crossing: ${dec(free.f, 3)} Hz, damping ${pct(free.zeta, 2)} % from ${Math.floor(free.cycles)} cycles.` : 'The peaks of this free vibration do not fall evenly, so it gives no damping.')] : [h('p', { class: 'geo-hint' }, 'The free vibration after this crossing is too weak or too short for a damping.')])];
  }
  function drawCrossing(f, p, r) {
    const { x, ink, col } = f, { e, c } = r, q = c.q, dx = c.d.dx, n = q.y.length, s = e.end - e.start, a = Math.max(0, Math.round(e.start - Math.max(0.5 / dx, 0.25 * s))), b = Math.min(n - 1, Math.round(e.end + Math.max(4 / dx, 0.6 * s))), zero = i => e.before + (e.after - e.before) * Math.max(0, Math.min(1, (i - e.start) / Math.max(1, s)));
    let lo = 0, hi = 0; for (let i = a; i <= b; i++) { const v = q.y[i] - zero(i); if (v < lo) lo = v; if (v > hi) hi = v; } const m = 0.08 * (hi - lo || 1), t = i => (c.d.x0 || 0) + i * dx, k = axes(f, [t(a), t(b)], [lo - m, hi + m], ' s', c.d.yUnit || ''), X = i => k.X(t(i));
    x.strokeStyle = col.trace; x.lineWidth = 1.2; trace(x, a, b, i => q.y[i] - zero(i), X, k.Y, k.w); x.strokeStyle = col.clip; x.lineWidth = 2; trace(x, a, b, i => q.st[i] - zero(i), X, k.Y, k.w);
    if (p.how !== 'filter' && Number.isFinite(e.ref)) { x.strokeStyle = ink; x.lineWidth = 1.2; x.setLineDash([6, 4]); x.beginPath(); x.moveTo(L, k.Y(e.ref)); x.lineTo(L + k.w, k.Y(e.ref)); x.stroke(); x.setLineDash([]); }
    x.fillStyle = col.trace; x.beginPath(); x.arc(X(e.peak), k.Y(e.total), 4, 0, 7); x.fill();
  }
  function drawFree(f, r) {
    const { x, ink, col } = f, { e, c } = r, d = e.free, dx = c.d.dx, n = Math.min(d.x.length - 1, Math.round((d.times[Math.min(d.times.length - 1, d.hi)] + 4 / d.f) / dx)), t0 = (c.d.x0 || 0) + e.from * dx; let top = 0; for (let i = 0; i <= n; i++) top = Math.max(top, Math.abs(d.x[i]));
    const k = axes(f, [t0, t0 + n * dx], [-1.1 * top, 1.1 * top], ' s', c.d.yUnit || ''); x.strokeStyle = col.trace; x.lineWidth = 1.2; trace(x, 0, n, i => d.x[i], i => k.X(t0 + i * dx), k.Y, k.w); if (!d.ok) return;
    x.strokeStyle = ink; x.lineWidth = 1.3; x.setLineDash([6, 4]); const a = d.times[d.lo], b = d.times[Math.min(d.times.length - 1, d.hi)]; for (const s of [1, -1]) { x.beginPath(); for (let i = 0; i <= 60; i++) { const q = a + (b - a) * i / 60, y = s * Math.exp(d.at0 - d.rate * q); i ? x.lineTo(k.X(t0 + q), k.Y(y)) : x.moveTo(k.X(t0 + q), k.Y(y)); } x.stroke(); } x.setLineDash([]);
  }

  /* ---------- settings, copy, Excel, report ---------- */
  async function settings(w) {
    const p = P(w), r = await dialog({ title: 'Vehicle crossings settings', fields: [
      { key: 'how', label: 'Static response from', type: 'select', value: p.how, options: [['filter', 'each crossing, filtered'], ['slow', 'a slow crossing of the same vehicle'], ['value', 'a value']] },
      { key: 'slow', label: 'Number of the slow crossing (0 = the longest)', type: 'number', value: p.slow, min: 0, step: 1, show: x => x.how === 'slow', hint: 'counted from the start of each signal' },
      { key: 'value', label: 'Static response, in the units of the signal', type: 'number', value: p.value, show: x => x.how === 'value', hint: 'negative when the signal goes down' },
      { key: 'code', label: 'Compare with', type: 'select', value: p.code, options: [['', 'no design value'], ['sniD', `${CODES.sniD}: 30 to 40 %`], ['sniT', `${CODES.sniT}: 30 %`], ['aashto', `${CODES.aashto}: 33 %`], ['own', CODES.own]] },
      { key: 'span', label: 'Span (m)', type: 'number', value: p.span, min: 0, show: x => x.code === 'sniD' }, { key: 'own', label: 'Design value (%)', type: 'number', value: p.own, min: 0, show: x => x.code === 'own' },
      { type: 'section', label: 'Finding the crossings' },
      { key: 'part', label: 'Smallest crossing (% of the largest)', type: 'number', value: p.part, min: 5, max: 95 }, { key: 'f1', label: 'Natural frequency (Hz, 0 = found by itself)', type: 'number', value: p.f1, min: 0 },
      { key: 'cut', label: 'Static part up to (part of the natural frequency, 0 = found by itself)', type: 'number', value: p.cut, min: 0, max: 1, step: 0.05 }, { key: 'fmax', label: 'Leave out faster than (Hz, 0 = found by itself)', type: 'number', value: p.fmax, min: 0, hint: 'noise and electric hum; by itself 20 Hz or 5 times the natural frequency' }],
      validate: x => !(x.part >= 5 && x.part <= 95) ? 'The smallest crossing is between 5 and 95 %' : !(x.f1 >= 0 && x.fmax >= 0 && x.cut >= 0 && x.cut <= 1) ? 'The frequencies are 0 or more, and the part is between 0 and 1' : x.how === 'value' && !x.value ? 'Enter the static response' : x.code === 'sniD' && !(x.span > 0) ? 'Enter the span' : x.code === 'own' && !(x.own > 0) ? 'Enter the design value' : null, ok: 'Apply' });
    if (!r) return; for (const k of ['how', 'slow', 'value', 'code', 'span', 'own', 'part', 'f1', 'cut', 'fmax']) p[k] = r[k]; APP.queueCompute(w); APP.emit();
  }
  const HEAD = ['Signal', 'Crossing', 'At (s)', 'Used', 'Duration (s)', 'Static peak', 'Total peak', 'Unit', 'Allowance (%)', 'f (Hz)', 'Damping (%)', 'Cycles'];
  const cells = (w, v) => v.rows.map(r => { const d = damped(r); return [r.c.win.title, r.n, r.at, P(w).skip.includes(r.key) ? 'no' : 'yes', r.e.seconds, Number.isFinite(r.e.ref) ? r.e.ref : null, r.e.total, r.c.d.yUnit || '', r.e.dla == null ? null : 100 * r.e.dla, d ? d.f : null, d ? 100 * d.zeta : null, d ? Math.floor(d.cycles) : null]; });
  const need = v => { if (!v.rows.length) throw new Error('There is nothing to save yet'); };
  async function copy(w, v) { need(v); await navigator.clipboard.writeText([HEAD, ...cells(w, v)].map(r => r.map(x => x == null ? '' : typeof x === 'number' ? String(+x.toPrecision(5)) : x).join('\t')).join('\r\n')); toast('Table copied: paste it into Excel or Word'); }
  function excel(w, v) {
    need(v); const p = P(w), q = summary(w, v), F = [null, '0', '0.00', null, '0.0', '0.00', '0.00', null, '0.0', '0.000', '0.00', '0'], num = (x, i) => typeof x === 'number' && F[i] ? { v: x, fmt: F[i] } : x;
    const how = p.how === 'slow' ? 'the largest response of a slow crossing' : p.how === 'value' ? 'a value entered' : `each crossing: low-pass without delay (Butterworth of order 4, forwards and backwards) at ${p.cut || X.CUT} of the natural frequency, lower for slow vehicles`;
    download('vehicle crossings.xlsx', FORMATS.xlsx([{ name: 'Crossings', rows: [HEAD, ...cells(w, v).map(r => r.map(num))], widths: [34, 9, 9, 7, 12, 11, 11, 7, 13, 9, 12, 8] },
      { name: 'Info', header: 0, widths: [32, 100], rows: [[{ v: 'Vehicle crossings', bold: true }], ['Exported', new Date().toLocaleString()], ...(q.dla ? [['Allowance, mean (%)', { v: 100 * q.dla.mean, fmt: '0.0' }], ['Allowance, largest (%)', { v: 100 * q.dla.max, fmt: '0.0' }]] : []), ...(q.design != null ? [['Design value (%)', { v: 100 * q.design, fmt: '0.0' }], ['Code', CODES[p.code]]] : []),
        ...(q.f ? [['Natural frequency (Hz)', { v: q.f.mean, fmt: '0.000' }]] : []), ...(q.z ? [['Damping (%)', { v: 100 * q.z.mean, fmt: '0.00' }]] : []), [], ['Allowance', '(largest total − largest static) / largest static response'], ['Static response', how],
        ['Damping', 'band-pass around the natural frequency, run backwards in time; line of least squares through the logarithm of the peaks above 3 times the noise'], ...v.out.map(c => [`Filters of ${c.win.label}`, `static up to ${fmt(c.q.fc)} Hz, total up to ${fmt(c.q.fmax)} Hz`])] }]));
  }
  // for the report (report.js)
  function report(w) {
    const v = viewOf(w), p = P(w), q = summary(w, v), one = v.rows.length ? chosen(w, v) : null;
    return { p, q, code: CODES[p.code], rows: v.rows.map(r => ({ name: r.c.win.title, at: r.at, used: !p.skip.includes(r.key), unit: r.c.d.yUnit || '', cells: COLS.map(c => c[2](r)) })), errs: v.errs, one: one && { name: one.c.win.title, at: one.at }, draw: one ? onPage(f => drawCrossing(f, p, one)) : null, drawFree: one && damped(one) ? onPage(f => drawFree(f, one)) : null, many: v.out.length > 1 };
  }

  /* ---------- menus ---------- */
  const open = (wins, rect, params) => openWindow('crossing', 'Vehicle crossings', wins, rect, params);
  const menu = UI.MENUS.find(m => m.label === 'Signal tools'), k = menu.items.findIndex(it => /^Clean signal/.test(it.label || '')), en = () => isTime(S.active);
  menu.items.splice(k + 1, 0, '-', { label: 'Vehicle crossings (dynamic load allowance, damping)', en, run: () => open([S.active]) });
  root.CONTROL_EXTRA = (prev => ws => (prev ? prev(ws) : []).concat([{ label: 'Vehicle crossings of the selected signals', en: () => ws.some(isTime), run: () => open(ws) }]))(root.CONTROL_EXTRA);
  const prevExtra = UI.extraWindowItems; UI.extraWindowItems = w => { const out = prevExtra ? prevExtra(w) : []; if (w.op && w.op.type === 'crossing') out.unshift({ label: 'Add signals…', run: () => add(w, 'Other gauges, or other records of the same bridge.') }, { label: 'Settings…', run: () => settings(w) }, '-'); return out; };
  // a signal above and its analysis below
  function example(title, y, fs, yUnit, make) {
    const dw = S.desktop.clientWidth || 1000, dh = S.desktop.clientHeight || 700, low = Math.min(170, Math.round(dh * 0.25));
    const sig = APP.createWindow({ kind: '1d', title, source: { type: 'generator' }, data: { y, x0: 0, dx: 1 / fs, xUnit: 's', yUnit }, rect: { x: 0, y: 0, w: dw, h: low - 4 } }); return make([sig], { x: 0, y: low, w: dw, h: dh - low });
  }
  function addExample(label, run) { UI.EXAMPLES[label] = run; const ex = UI.findItem('Help', 'Examples'); if (ex && ex.sub) ex.sub.push({ label, run }); }
  addExample('Bridge: dynamic load test with one truck', () => example('Strain at midspan, 40 m span', X.example(200).y, 200, 'µε', (ws, rect) => open(ws, rect, { how: 'slow', code: 'sniD', span: 40 })));

  root.CROSSING = { open, settings, report, kit: { dec, item, row, keep, each, follow, view, openWindow, add, axes, trace, onPage, example, addExample, name } };
})(window);
