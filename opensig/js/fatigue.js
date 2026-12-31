/* OpenSig fatigue (Signal tools ▸ Fatigue…, Control Window): the life of a steel detail from the strain or stress measured
   at it in traffic (the math: fatiguemath.js). The stress cycles are counted by the rainflow method and set against the
   fatigue strength of the detail by EN 1993-1-9 or AASHTO LRFD. The window has one row per signal, and for the signal
   chosen the life, what to know about it, the cycles in classes, and the strength curve with the cycles of the design
   life in it. It follows its signals. */
(function (root) {
  'use strict';
  const { APP, UI, OPS, FORMATS } = root, M = root.FATIGUEMATH, { fmt, btn, act, frame, canvas, step, mark, isTime, plural } = root.NOISE.kit, { dec, item, row, keep, each, follow, view, openWindow, add, onPage, example, addExample, name } = root.CROSSING.kit;
  const S = APP.S, { h, toast, dialog, download } = UI, views = new WeakMap(), results = new WeakMap(), P = w => w.op.params;

  OPS.fatigue = { label: () => 'Fatigue', kind: 'display', input: 'full', multi: true, compute: (w, inputs) => follow(w, inputs, viewOf(w), run),
    remap: (op, id) => ({ type: op.type, params: Object.assign({}, op.params, { sel: id((op.params || {}).sel) || 0 }) }) };
  const START = () => ({ sel: 0, unit: 'auto', E: 200, code: 'en', en: 80, gamma: 1.35, aashto: 'C', gate: 2, hours: 24, years: 100 });
  // the units a signal can have, and MPa per unit; strain times the modulus of elasticity E (GPa)
  const UNITS = { ue: ['µε', E => E / 1000], mm: ['mm/m', E => E], e: ['m/m', E => 1000 * E], mpa: ['MPa', () => 1], ksi: ['ksi', () => M.KSI] };
  const known = u => { u = String(u || '').trim().toLowerCase().replace(/μ/g, 'µ'); return /^(µε|ue|µe|ustrain|µstrain|microstrain|um\/m|µm\/m|µs)$/.test(u) ? 'ue' : /^(mm\/m|‰)$/.test(u) ? 'mm' : /^(ε|strain|m\/m)$/.test(u) ? 'e' : /^(mpa|n\/mm²|n\/mm2|n\/mm\^2)$/.test(u) ? 'mpa' : u === 'ksi' ? 'ksi' : null; };
  const unitOf = (p, d) => p.unit !== 'auto' && UNITS[p.unit] ? p.unit : known(d.yUnit) || 'ue';
  const detail = p => p.code === 'aashto' ? `AASHTO LRFD, category ${p.aashto}` : `EN 1993-1-9, category ${p.en}, γMf ${p.gamma.toFixed(2)}`;

  async function run(w, v) {
    const p = P(w), o = { code: p.code, category: p.code === 'aashto' ? p.aashto : p.en, gamma: p.gamma, gate: p.gate, hours: p.hours };
    const out = await each(w, v, (win, d) => { const u = unitOf(p, d), scale = UNITS[u][1](p.E); return { win, d, u, guessed: p.unit === 'auto' && !known(d.yUnit), r: keep(results, d.y, JSON.stringify([o, scale, d.dx]), () => M.analyse(d.y, 1 / d.dx, Object.assign({ scale }, o))) }; }); if (out) render(w, v);
  }
  function viewOf(w) {
    let v = views.get(w); if (v) return v; w.op.params = Object.assign(START(), w.op.params || {});
    v = view(w, 'room fatigue', v => [btn('Add signals…', 'More strain gauges: the table shows the life at each', () => add(w, 'Other gauges with the same kind of detail.')), btn('Settings…', 'The detail category, the unit of the signal and the traffic', () => settings(w)),
      btn('Copy', 'Copy the table (tab-separated, for Excel or Word)', () => copy(w, v)), btn('Excel…', 'Save the lives and every class of cycles as an Excel workbook (.xlsx)', () => excel(w, v))], render);
    views.set(w, v); return v;
  }
  const years = r => r.endless || r.life === Infinity ? 'endless' : r.life >= 1e4 ? 'over 10000 years' : r.life < 1 ? 'under a year' : `${fmt(r.life, r.life < 100 ? 2 : 3)} years`;
  const share = (p, r) => r.life === Infinity ? 0 : p.years / r.life; // of the damage that ends the life
  const long = s => s >= 2 * 86400 ? `${fmt(s / 86400, 3)} days` : s >= 7200 ? `${fmt(s / 3600, 3)} h` : s >= 120 ? `${fmt(s / 60, 3)} min` : `${fmt(s, 3)} s`;
  const small = v => v == null ? '–' : v === 0 ? '0' : v < 1e-3 || v >= 1e5 ? v.toExponential(1).replace('e-', ' × 10⁻').replace('e+', ' × 10⁺').replace(/⁺/, '').replace(/10(⁻?)(\d+)$/, (_, s, n) => '10' + s + [...n].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')) : fmt(v, 3);

  function render(w, v) {
    const p = P(w), cs = v.out, top = v.body.scrollTop, errs = v.errs.map(e => item('bad', name(e.win), e.text, true)); v.info.textContent = cs.length ? plural(cs.length, 'signal', 'signals') : '';
    if (!cs.length) { v.body.replaceChildren(h('div', { class: 'cab-empty' }, errs.length ? h('ul', { class: 'aud-list' }, ...errs) : 'The signals of this window are closed.')); return; }
    const c = cs.find(x => x.win.id === p.sel) || cs[0], left = h('div', { class: 'noi-left' }, ...(cs.length > 1 ? [signals(w, v, c)] : []), h('h3', { class: 'noi-name', 'data-notr': '' }, name(c.win)), values(p, c), h('ul', { class: 'aud-list' }, ...errs, ...findings(p, c)), classes(c));
    v.body.replaceChildren(h('div', { class: 'noi-cols' }, left, h('div', { class: 'noi-right' }, ...plots(p, c)))); v.body.scrollTop = top;
  }
  function signals(w, v, c) {
    const p = P(w); return h('div', { class: 'noi-scroll' }, h('table', { class: 'cab-tab' }, h('thead', {}, h('tr', {}, ...['Signal', 'Largest range (MPa)', 'Cycles a day', 'Life'].map(t => h('th', {}, t)))),
      h('tbody', {}, ...v.out.map(x => act(h('tr', { class: x === c ? 'sel' : '' }, h('td', { 'data-notr': '' }, name(x.win)), h('td', { 'data-notr': '' }, dec(x.r.largest, 1)), h('td', { 'data-notr': '' }, fmt(x.r.perDay, 3)), h('td', {}, years(x.r))), () => { p.sel = x.win.id; render(w, v); APP.emit(); })))));
  }
  function values(p, { r }) {
    return h('table', { class: 'noi-val room-val' }, h('tbody', {}, row('Life', years(r), r.endless ? 'no cycle is over the endurance limit' : p.hours === 24 ? 'with traffic like in the record, day and night' : `with traffic like in the record ${fmt(p.hours)} h a day`, 'The time until the damage reaches 1 (Palmgren-Miner), counted from new steel'),
      row(`Damage in ${fmt(p.years)} years`, small(share(p, r)), 'at 1 a fatigue crack is to be expected', 'The sum of the cycles divided by the cycles to failure'),
      row('Largest range', `${dec(r.largest, 1)} MPa`, `endurance limit ${dec(r.curve.limit, 1)} MPa`, 'The largest stress range counted, and the one below which constant cycles do no harm'),
      row('Cycles', fmt(r.total, 4), `in ${long(r.seconds)}`, 'Stress cycles counted by the rainflow method'), row('Detail', detail(p), '', 'The fatigue strength used, chosen under Settings')));
  }
  function findings(p, { d, r, u, guessed }) {
    const out = [], D = share(p, r);
    if (r.largest > 600) out.push(item('bad', `Ranges up to ${fmt(r.largest, 3)} MPa`, 'Structural steel does not carry that. Look for spikes and jumps with Noise analysis, and check the unit under Settings.'));
    if (r.endless) out.push(item('ok', 'All cycles are under the endurance limit', 'With this traffic no fatigue crack is to be expected at this detail.')); else out.push(D <= 1 ? item('ok', `Lasts longer than ${fmt(p.years)} years`) : item('bad', `Does not last ${fmt(p.years)} years`, 'By this record and this detail category. The strength curves are on the safe side: at least 95 of 100 test pieces lasted longer.'));
    if (r.days < 1) out.push(item('note', `The record is only ${long(r.seconds)} long`, 'Traffic changes with the hour and the day, and one heavy vehicle counts more than many light ones. Record for several days.'));
    if (guessed) out.push(item('note', 'The signal has no unit', 'It is taken as microstrain (µε). Choose the unit under Settings.'));
    else if (u !== 'mpa' && u !== 'ksi') out.push(item('note', `Stress = strain × ${fmt(p.E)} GPa`, 'This holds for a gauge in the direction of the main stress, outside of the notch of the weld.'));
    return out;
  }
  function classes({ r }) {
    const rows = r.bins.map(b => h('tr', {}, ...[`${fmt(b.from)}–${fmt(b.to)}`, fmt(b.n, 4), fmt(b.n / r.days, 3), r.damage > 0 ? dec(100 * b.damage / r.raw, 1) : '–'].map(t => h('td', { 'data-notr': '' }, t))));
    return h('div', {}, h('div', { class: 'noi-scroll' }, h('table', { class: 'cab-tab room-bands fat-bins' }, h('thead', {}, h('tr', {}, h('th', {}, 'Range (MPa)'), h('th', { title: 'Cycles in the record; half a cycle counts 0.5' }, 'Cycles'), h('th', {}, 'Cycles a day'), h('th', { title: 'What this class adds to the damage' }, 'Damage (%)'))), h('tbody', {}, ...rows))),
      h('p', { class: 'geo-hint' }, `Swings under ${fmt(r.gate, 2)} MPa are left out as noise.`));
  }

  /* ---------- plots ---------- */
  const colors = () => APP.isDark() ? { curve: '#5aa9ff', load: '#ffa64d' } : { curve: '#06c', load: '#a85a00' };
  function plots(p, c) {
    const k = colors(), line = (col, dash, t) => mark(`background:none;border-top:2px ${dash} ${col};height:0;width:18px;vertical-align:middle`, t), bar = (col, t) => mark(`background:${col}`, t);
    return [canvas('Fatigue strength of the detail and the stress ranges measured', 230, f => drawStrength(f, p, c)), h('p', { class: 'noi-legend' }, line(k.curve, 'solid', 'strength of the detail'), line(k.load, 'solid', `ranges in ${fmt(p.years)} years`), ...(c.r.curve.code === 'aashto' ? [line('currentColor', 'dashed', 'endurance limit')] : [])), h('p', { class: 'geo-hint' }, 'Stress range over the number of cycles. The measured line shows how many cycles reach each range or more.'),
      canvas('Cycles and damage in each class of stress range', 170, f => drawClasses(f, c)), h('p', { class: 'noi-legend' }, bar(k.curve, 'cycles (each step is 10 times more)'), ...(c.r.damage > 0 ? [bar(k.load, 'share of the damage')] : []))];
  }
  const L = 46, R = 10, T = 8, B = 18, pow = n => '10' + [...String(n)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] || '⁻').join('');
  function drawStrength(f, p, { r }) {
    const { x, W, H, ink, muted, col } = f, w = W - L - R, ht = H - T - B, times = p.years * 365.25 / r.days, ex = M.exceed(r.cycles).map(([a, n]) => [a, n * times]), lg = Math.log10, last = ex[ex.length - 1][1];
    const x0 = 3, x1 = Math.max(9, Math.ceil(lg(Math.max(1e9, last)))), hi = lg(Math.max(500, 1.4 * r.largest, 1.5 * r.curve.limit)), lo = lg(Math.max(0.5, Math.min(10, r.curve.limit / 4))), X = n => L + (lg(n) - x0) / (x1 - x0) * w, Y = s => T + (hi - lg(s)) / (hi - lo) * ht;
    x.strokeStyle = x.fillStyle = muted; x.lineWidth = 0.5; x.strokeRect(L, T, w, ht); x.textAlign = 'right'; x.textBaseline = 'middle';
    for (const s of [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000]) if (lg(s) >= lo && lg(s) <= hi) { if (Y(s) > T + 4) x.fillText(String(s), L - 4, Y(s)); x.globalAlpha = 0.3; x.beginPath(); x.moveTo(L, Y(s)); x.lineTo(W - R, Y(s)); x.stroke(); x.globalAlpha = 1; }
    x.textBaseline = 'top'; x.fillText('MPa', L - 4, H - B + 4); x.textAlign = 'center'; for (let n = x0; n <= x1; n++) { x.fillText(pow(n), Math.max(L + 11, Math.min(W - 12, X(10 ** n))), H - B + 4); x.globalAlpha = 0.3; x.beginPath(); x.moveTo(X(10 ** n), T); x.lineTo(X(10 ** n), H - B); x.stroke(); x.globalAlpha = 1; }
    x.save(); x.beginPath(); x.rect(L, T, w, ht); x.clip(); x.strokeStyle = col.trace; x.lineWidth = 2; x.beginPath(); let on = false; const c = r.curve;
    for (let i = 0; i <= 300; i++) { const s = 10 ** (hi + (lo - hi) * i / 300), n = c.N(s); if (!Number.isFinite(n)) { x.lineTo(X(1e8), Y(c.cutoff)); x.lineTo(W - R, Y(c.cutoff)); break; } on ? x.lineTo(X(n), Y(s)) : x.moveTo(X(n), Y(s)); on = true; } x.stroke();
    if (c.code === 'aashto') { x.strokeStyle = ink; x.lineWidth = 1.2; x.setLineDash([6, 4]); x.beginPath(); x.moveTo(X(c.N(c.limit)), Y(c.limit)); x.lineTo(W - R, Y(c.limit)); x.stroke(); x.setLineDash([]); }
    x.strokeStyle = col.clip; x.lineWidth = 2; x.beginPath(); x.moveTo(L, Y(ex[0][0])); let px = L; for (const [s, n] of ex) { const q = X(Math.max(n, 10 ** x0)); x.lineTo(px, Y(s)); x.lineTo(q, Y(s)); px = q; } x.stroke(); x.restore();
  }
  function drawClasses(f, { r }) {
    const { x, W, H, muted, col } = f, w = W - L - R, ht = H - T - B, n = r.bins.length, each = w / n, top = Math.max(1, Math.ceil(Math.log10(Math.max(...r.bins.map(b => b.n))))), most = Math.max(...r.bins.map(b => b.damage), 1e-300);
    x.strokeStyle = x.fillStyle = muted; x.lineWidth = 0.5; x.strokeRect(L, T, w, ht); x.textAlign = 'right'; x.textBaseline = 'middle'; const Y = v => H - B - (Math.log10(Math.max(v, 0.3)) + 0.55) / (top + 0.55) * ht; // half a cycle can be seen
    for (let k = 0; k <= top; k++) { const y = Y(10 ** k); x.fillText(String(10 ** k), L - 4, Math.max(T + 4, y)); x.globalAlpha = 0.3; x.beginPath(); x.moveTo(L, y); x.lineTo(W - R, y); x.stroke(); x.globalAlpha = 1; }
    const gap = Math.max(1, 0.1 * each), bw = (each - 2 * gap) / 2; r.bins.forEach((b, i) => { const a = L + i * each + gap; if (b.n > 0) { x.fillStyle = col.trace; x.fillRect(a, Y(b.n), bw, H - B - Y(b.n)); } if (r.damage > 0 && b.damage > 0) { const s = b.damage / most * (ht - 6); x.fillStyle = col.clip; x.fillRect(a + bw, H - B - s, bw, s); } });
    x.fillStyle = muted; x.textBaseline = 'top'; x.textAlign = 'center'; const skip = Math.ceil(30 / each); for (let i = 0; i <= n; i += skip) x.fillText(fmt(i * r.width), Math.min(W - 10, L + i * each), H - B + 4); x.textAlign = 'right'; x.fillText('MPa', L - 6, H - B + 4);
  }

  /* ---------- settings, copy, Excel, report ---------- */
  async function settings(w) {
    const p = P(w), r = await dialog({ title: 'Fatigue settings', fields: [
      { key: 'code', label: 'Fatigue strength', type: 'select', value: p.code, options: [['en', 'EN 1993-1-9'], ['aashto', 'AASHTO LRFD']] },
      { key: 'en', label: 'Detail category', type: 'select', value: p.en, options: M.EN.map(c => [c, String(c)]), show: x => x.code === 'en', hint: 'MPa at 2 million cycles, from the tables of the code' },
      { key: 'gamma', label: 'Partial factor γMf', type: 'number', value: p.gamma, min: 1, step: 0.05, show: x => x.code === 'en', hint: '1.35: safe life, high consequence of failure; 1.0: damage tolerant, low' },
      { key: 'aashto', label: 'Detail category', type: 'select', value: p.aashto, options: Object.keys(M.AASHTO).map(c => [c, c]), show: x => x.code === 'aashto' },
      { type: 'section', label: 'Signal' }, { key: 'unit', label: 'Unit', type: 'select', value: p.unit, options: [['auto', 'as the signal says'], ...Object.entries(UNITS).map(([k, u]) => [k, u[0]])] },
      { key: 'E', label: 'Modulus of elasticity (GPa)', type: 'number', value: p.E, min: 1, hint: 'steel 200 to 210; only for strain' }, { key: 'gate', label: 'Leave out swings under (% of the largest)', type: 'number', value: p.gate, min: 0, max: 50 },
      { type: 'section', label: 'Traffic' }, { key: 'hours', label: 'Hours a day with traffic like in the record', type: 'number', value: p.hours, min: 0.1, max: 24 }, { key: 'years', label: 'Life asked for (years)', type: 'number', value: p.years, min: 1 }],
      validate: x => !(x.gamma >= 1) ? 'The partial factor is 1 or more' : !(x.E > 0) ? 'Enter the modulus of elasticity' : !(x.gate >= 0 && x.gate <= 50) ? 'The swings left out are between 0 and 50 %' : !(x.hours > 0 && x.hours <= 24) ? 'A day has up to 24 hours' : !(x.years > 0) ? 'Enter the life asked for' : null, ok: 'Apply' });
    if (!r) return; Object.assign(p, { code: r.code, en: +r.en, gamma: r.gamma, aashto: r.aashto, unit: r.unit, E: r.E, gate: r.gate, hours: r.hours, years: r.years }); APP.queueCompute(w); APP.emit();
  }
  const HEAD = ['Signal', 'Largest range (MPa)', 'Cycles', 'Cycles a day', 'Equivalent range (MPa)', 'Damage in the record', 'Life (years)'], line = c => [c.win.title, c.r.largest, c.r.total, c.r.perDay, c.r.equivalent, c.r.damage, c.r.life === Infinity ? 'endless' : c.r.life];
  const need = v => { if (!v.out.length) throw new Error('There is nothing to save yet'); };
  async function copy(w, v) { need(v); await navigator.clipboard.writeText([HEAD, ...v.out.map(line)].map(r => r.map(x => typeof x === 'number' ? String(+x.toPrecision(5)) : x).join('\t')).join('\r\n')); toast('Table copied: paste it into Excel or Word'); }
  function excel(w, v) {
    need(v); const p = P(w), F = [null, '0.0', '0.0', '0', '0.0', '0.00E+00', '0.0'], num = (x, i) => typeof x === 'number' && F[i] ? { v: x, fmt: F[i] } : x, r0 = v.out[0].r;
    download('fatigue.xlsx', FORMATS.xlsx([{ name: 'Life', rows: [HEAD, ...v.out.map(c => line(c).map(num))], widths: [36, 19, 10, 13, 22, 21, 13] },
      { name: 'Cycles', rows: [['Signal', 'Range from (MPa)', 'to (MPa)', 'Cycles', 'Damage'], ...v.out.flatMap(c => c.r.bins.map(b => [c.win.title, b.from, b.to, b.n, { v: b.damage, fmt: '0.00E+00' }]))], widths: [36, 17, 10, 10, 12] },
      { name: 'Info', header: 0, widths: [32, 100], rows: [[{ v: 'Fatigue', bold: true }], ['Exported', new Date().toLocaleString()], ['Detail', detail(p)], ['Endurance limit (MPa)', { v: r0.curve.limit, fmt: '0.0' }], ...(r0.curve.cutoff ? [['Cut-off limit (MPa)', { v: r0.curve.cutoff, fmt: '0.0' }]] : []), ['Modulus of elasticity (GPa)', p.E], ['Traffic like in the record', `${p.hours} hours a day`], [],
        ['Counting', 'rainflow method of ASTM E1049-85, 5.4.4; what is left open at the ends counts as half cycles'], ['Damage', 'Palmgren-Miner: sum of the cycles / cycles to failure'], ['Strength', p.code === 'aashto' ? 'N = A / range³ for every range; endless when all ranges are under the threshold' : 'slope 3 up to 5 million cycles, slope 5 up to 100 million, no damage below; endless when all ranges are under the limit at 5 million'], ['Equivalent range', 'cube root of the mean cube of all ranges']] }]));
  }
  // for the report (report.js)
  function report(w) {
    const v = viewOf(w), p = P(w), cs = v.out; return { p, detail: detail(p), errs: v.errs, signals: cs.map(c => ({ name: c.win.title, r: c.r, years: years(c.r), share: small(share(p, c.r)), long: long(c.r.seconds), draw: onPage(f => drawStrength(f, p, c)), drawClasses: onPage(f => drawClasses(f, c)) })) };
  }

  /* ---------- menus ---------- */
  const open = (wins, rect, params) => openWindow('fatigue', 'Fatigue', wins, rect, params);
  const menu = UI.MENUS.find(m => m.label === 'Signal tools'), k = menu.items.findIndex(it => /^Vehicle crossings/.test(it.label || '')), en = () => isTime(S.active);
  menu.items.splice(k + 1, 0, { label: 'Fatigue (rainflow counting, life)', en, run: () => open([S.active]) });
  root.CONTROL_EXTRA = (prev => ws => (prev ? prev(ws) : []).concat([{ label: 'Fatigue of the selected signals', en: () => ws.some(isTime), run: () => open(ws) }]))(root.CONTROL_EXTRA);
  const prevExtra = UI.extraWindowItems; UI.extraWindowItems = w => { const out = prevExtra ? prevExtra(w) : []; if (w.op && w.op.type === 'fatigue') out.unshift({ label: 'Add signals…', run: () => add(w, 'Other gauges with the same kind of detail.') }, { label: 'Settings…', run: () => settings(w) }, '-'); return out; };
  addExample('Steel girder: fatigue from an hour of traffic', () => example('Strain in the bottom flange', M.example(), 50, 'µε', (ws, rect) => open(ws, rect)));

  root.FATIGUE = { open, settings, report, known };
})(window);
