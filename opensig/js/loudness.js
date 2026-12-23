/* OpenSig loudness meter (Signal tools ▸ Loudness meter…): how loud a recording or the live input is heard, as broadcast
   and streaming services measure it (ITU-R BS.1770, EBU R 128; the math: audiomath.js). Momentary, short-term and
   integrated loudness, loudness range and true peak of one or two channels, over time and against a target, and a copy
   of the signal brought to that target. It follows its signals, a recording in progress too. */
(function (root) {
  'use strict';
  const { APP, UI, OPS } = root, AM = root.AUDIOMATH, { btn, frame, canvas, step, mark, isTime } = root.NOISE.kit;
  const S = APP.S, { h, toast, dialog } = UI;
  const views = new WeakMap(), P = w => w.op.params, alive = w => S.wins.get(w.id) === w, LEAST = 8000;
  // the loudness and the highest true peak asked for, and how far off is still on target
  const TARGETS = { stream: ['Spotify', -14, -1, 1], podcast: ['Apple Podcasts', -16, -1, 1], ebu: ['TV and radio, EBU R 128', -23, -1, 0.5], atsc: ['TV, ATSC A/85', -24, -2, 2] };
  const num = (v, d = 1) => v == null || !Number.isFinite(v) ? '–' : (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace('-', '−'), signed = v => (v > 0 ? '+' : '') + num(v);
  const target = w => { const t = TARGETS[P(w).target] || TARGETS.stream; return { name: t[0], level: t[1], peak: t[2], tol: t[3] }; };

  OPS.loudness = {
    label: () => 'Loudness meter', kind: 'display', input: 'full', multi: true,
    compute(w, inputs) {
      const v = viewOf(w); v.next = w.parents.map((id, i) => ({ win: S.wins.get(id), d: inputs[i] })).filter(c => c.win); v.live = isLive(v); if (v.live && !v.watch) v.watch = setInterval(() => { if (alive(w) && isLive(v)) return; clearInterval(v.watch); v.watch = v.live = 0; if (alive(w)) render(w, v); }, 500); // the end of a recording changes no data
      // a recording in progress: five times a second, or less often when a long one takes its time
      if (!v.timer) v.timer = setTimeout(() => { v.timer = 0; if (alive(w)) run(w, v); }, v.last ? Math.max(0, Math.max(200, 4 * v.took) - (performance.now() - v.last)) : 0);
      return { dom: v.root };
    }
  };
  const isLive = v => v.next.some(c => c.win.acqShared && c.win.acqShared.running);
  const top = y => { let a = 0; for (const q of y) if (Math.abs(q) > a) a = Math.abs(q); return a; };
  const scaleOf = (p, t) => p.full > 0 ? p.full : t <= 1.5 ? 1 : [32768, 8388608, 2147483648].find(k => t <= k) || t; // decoded audio is ±1; else whole numbers of 16, 24 or 32 bits
  function run(w, v) {
    const t0 = performance.now(), cs = v.next, p = P(w), key = JSON.stringify([p.full]);
    try {
      if (!cs.length) throw new Error('The signals of this window are closed.');
      if (cs.some(c => !c.d || !c.d.y || c.d.x || c.d.xUnit !== 's' || !(c.d.dx > 0))) throw new Error('Not a uniformly sampled time signal'); const fs = 1 / cs[0].d.dx;
      if (cs.some(c => Math.abs(c.d.dx * fs - 1) > 1e-6)) throw new Error('The two channels have different sample rates'); if (fs < LEAST) throw new Error(`Needs a sample rate of ${LEAST} Hz or more`);
      if (!v.r || v.key !== key || !v.of || v.of.length !== cs.length || cs.some((c, i) => c.d.y !== v.of[i])) { const ys = cs.map(c => c.d.y), t = Math.max(...ys.map(top)); v.full = scaleOf(p, t); v.top = t; v.r = AM.meter(ys, fs, v.full); v.of = ys; v.key = key; }
      v.err = null; if (v.r.over.momentary.length < 4) throw new Error('Needs 0.4 s of sound or more');
    } catch (e) { v.err = e.message || String(e); v.r = null; }
    v.last = performance.now(); v.took = v.last - t0; render(w, v);
  }

  function viewOf(w) {
    let v = views.get(w); if (v) return v; w.op.params = Object.assign({ target: 'stream', full: 0 }, w.op.params || {});
    v = { took: 0, info: h('span', { class: 'cab-info' }, 'Measuring…'), body: h('div', { class: 'noi-body' }) };
    const sel = h('select', { class: 'geo-sel', 'aria-label': 'Target', title: 'The loudness and the highest peak to compare with' }, ...Object.entries(TARGETS).map(([k, t]) => h('option', { value: k }, `${t[0]}: ${num(t[1], 0)} LUFS`)));
    sel.value = TARGETS[P(w).target] ? P(w).target : 'stream'; sel.onchange = () => { P(w).target = sel.value; render(w, v); APP.emit(); };
    v.root = h('div', { class: 'geo cab noi aud loud' }, h('div', { class: 'geo-bar' }, h('label', {}, 'Target', ' ', sel), btn('Bring to target…', 'Make a copy of the signal with the loudness of the target', () => bring(w, v)), btn('Settings…', 'The value that counts as full scale', () => settings(w, v)), btn('Copy', 'Copy the values (tab-separated, for Excel or Word)', () => copy(w, v)), v.info), v.body);
    const theme = new MutationObserver(() => { if (v.r) render(w, v); }); for (const el of [document.documentElement, document.body]) theme.observe(el, { attributes: true, attributeFilter: ['data-dark'] });
    const prev = w.onClose; w.onClose = () => { clearTimeout(v.timer); clearInterval(v.watch); theme.disconnect(); if (prev) prev(); };
    views.set(w, v); return v;
  }
  function render(w, v) {
    const r = v.r; v.info.textContent = v.live ? 'Live' : v.next.length === 2 ? 'Two channels' : 'One channel';
    if (!r) { v.body.replaceChildren(h('div', { class: 'cab-empty' }, v.err || 'Measuring…')); return; }
    const t = target(w), keep = v.body.scrollTop, row = (k, big, note, title) => h('tr', { title }, h('th', { scope: 'row' }, k), h('td', {}, h('b', {}, big), ' ', h('span', { class: 'cab-note' }, note)));
    const pair = (k, now, high, title) => row(k, v.live ? `${num(now)} LUFS` : `${num(high)} LUFS`, v.live ? `highest ${num(high)}` : 'highest', title);
    const vals = h('table', { class: 'noi-val room-val' }, h('tbody', {}, row('Integrated', `${num(r.integrated)} LUFS`, r.integrated == null ? 'silence' : `${signed(r.integrated - t.level)} LU from the target`, 'The loudness of the whole recording, quiet passages left out'),
      pair('Short-term', r.now.shortTerm, r.shortTerm, 'The loudness of 3 s'), pair('Momentary', r.now.momentary, r.momentary, 'The loudness of 0.4 s'),
      row('Loudness range', `${num(r.range)} LU`, 'from the quiet to the loud passages', 'Between the 10th and the 95th percentile of the short-term loudness'), row('True peak', `${num(r.peak)} dBTP`, `limit ${num(t.peak, 0)}`, 'The highest value of the sound itself, between the samples too')));
    if (!v.plot) { // kept while the values change, so it does not flicker
      v.plot = canvas('Loudness over time', 210, f => { if (v.r) draw(f, w, v); }, (px, W) => { const c = v.next[0]; if (!v.r || !alive(c.win)) throw new Error('The signal\'s window is closed'); const q = (px - L) / (W - L - R), dur = c.d.y.length * c.d.dx; if (q < 0 || q > 1) return; const a = (c.d.x0 || 0) + q * dur; APP.setViewX(c.win, a - 2, a + 2); APP.activate(c.win); }); v.plot.title = 'Click to see this moment in the signal\'s own window'; v.legend = h('p', { class: 'noi-legend' }); v.left = h('div', { class: 'noi-left' }); v.body.replaceChildren(h('div', { class: 'noi-cols' }, v.left, h('div', { class: 'noi-right' }, v.plot, v.legend)));
    } else if (!v.plot.isConnected) v.body.replaceChildren(h('div', { class: 'noi-cols' }, v.left, h('div', { class: 'noi-right' }, v.plot, v.legend)));
    const c = colors(), line = (col, dash, t) => mark(`background:none;border-top:2px ${dash} ${col};height:0;width:18px;vertical-align:middle`, t); v.legend.replaceChildren(line(c.short, 'solid', 'short-term (3 s)'), line(c.moment, 'solid', 'momentary (0.4 s)'), line('currentColor', 'dashed', 'integrated'), mark('background:rgba(120,130,145,.35)', 'target'));
    v.left.replaceChildren(h('h3', { class: 'noi-name', 'data-notr': '' }, v.next.map(x => `${x.win.label} · ${x.win.title}`).join(', ')), vals, h('ul', { class: 'aud-list' }, ...findings(w, v)), ...(v.live ? [h('p', { class: 'geo-hint' }, 'While recording, the values cover the seconds that the signal window keeps.')] : []));
    v.plot.redraw(); v.body.scrollTop = keep;
  }
  const SIGN = { bad: '✕', note: '!', ok: '✓' }, item = (kind, head, text) => h('li', {}, h('span', { class: 'aud-mark ' + kind, 'aria-hidden': 'true' }, SIGN[kind]), h('div', {}, h('strong', {}, head), ...(text ? [h('p', {}, text)] : [])));
  function findings(w, v) {
    const r = v.r, t = target(w), out = []; if (v.full !== 1) out.push(item('note', `Full scale taken as ${v.full}`, `The signal goes up to ${+v.top.toPrecision(4)}. If it is not a sound recording of that scale, enter its full scale under Settings.`));
    if (r.integrated == null) return out.concat(item('note', 'Silence', 'Nothing is louder than −70 LUFS.')); const d = t.level - r.integrated, after = r.peak + d;
    if (Math.abs(d) <= t.tol) out.push(item('ok', 'On target', `Within ${t.tol} LU of ${num(t.level, 0)} LUFS.`));
    else if (d < 0) out.push(item('note', `${num(-d)} dB louder than the target`, t.name === 'Spotify' || t.name === 'Apple Podcasts' ? 'The service may turn it down.' : 'Turn it down before it is broadcast.'));
    else out.push(item('note', `${num(d)} dB quieter than the target`, after > t.peak + 0.05 ? `Turned up that far, its true peak would reach ${num(after)} dBTP, over the limit of ${num(t.peak, 0)}. Without a limiter, ${num(r.integrated + Math.max(0, t.peak - r.peak))} LUFS is as loud as it gets.` : 'It can be turned up that far without reaching the peak limit.'));
    if (r.peak > t.peak + 0.05) out.push(item(r.peak > 0 ? 'bad' : 'note', `True peak ${num(r.peak - t.peak)} dB over the limit`, r.peak > 0 ? 'It is above full scale: players and MP3 or AAC encoders can distort it.' : 'MP3 and AAC encoders can push it above full scale.')); return out;
  }

  /* ---------- plot ---------- */
  const L = 44, R = 10, T = 8, B = 18, colors = () => APP.isDark() ? { short: '#5aa9ff', moment: '#8a94a6' } : { short: '#06c', moment: '#8b95a5' };
  function draw(f, w, v) {
    const { x, W, H, ink, muted } = f, r = v.r, t = target(w), c = colors(), o = r.over, n = o.momentary.length, d = v.next[0].d, dur = d.y.length * d.dx, w0 = d.x0 || 0, wd = W - L - R; let hi = t.level + 6, lo = t.level - 18;
    for (const q of o.momentary) if (q > hi) hi = q; const mid = r.integrated == null ? t.level : r.integrated; lo = Math.max(-72, Math.min(lo, mid - 20)); hi = Math.min(6, Math.ceil(hi) + 1);
    const X = k => L + (k + 1) * r.step / dur * wd, Y = q => T + (hi - Math.max(lo - 3, q)) / (hi - lo) * (H - T - B); x.save(); x.beginPath(); x.rect(L, T, wd, H - T - B); x.clip();
    x.fillStyle = 'rgba(120,130,145,.28)'; x.fillRect(L, Y(t.level + t.tol), wd, Math.max(2, Y(t.level - t.tol) - Y(t.level + t.tol)));
    const cols = Math.max(1, Math.ceil(n / wd)), curve = (a, style, width) => { // the highest value per pixel
      x.strokeStyle = style; x.lineWidth = width; x.beginPath(); let on = false; for (let k = 0; k < n; k += cols) { let q = -Infinity; for (let i = k; i < Math.min(n, k + cols); i++) if (a[i] > q) q = a[i]; if (a[k] !== a[k] && q === -Infinity) continue; on ? x.lineTo(X(k), Y(q)) : x.moveTo(X(k), Y(q)); on = true; } x.stroke(); };
    curve(o.momentary, c.moment, 1); curve(o.shortTerm, c.short, 2); if (r.integrated != null) { x.strokeStyle = ink; x.lineWidth = 1.3; x.setLineDash([6, 4]); x.beginPath(); x.moveTo(L, Y(r.integrated)); x.lineTo(W - R, Y(r.integrated)); x.stroke(); x.setLineDash([]); }
    x.restore(); x.strokeStyle = muted; x.lineWidth = 0.5; x.strokeRect(L, T, wd, H - T - B); x.fillStyle = muted; x.textAlign = 'right'; x.textBaseline = 'middle';
    const s = Math.max(1, step((hi - lo) * 1.2)); for (let q = Math.ceil(lo / s) * s; q <= hi; q += s) if (Y(q) > T + 5) x.fillText(num(q, 0), L - 5, Y(q)); x.textBaseline = 'top'; x.fillText('LUFS', L - 5, H - B + 4);
    x.textAlign = 'center'; const st = step(dur * 1.2); for (let q = Math.ceil(w0 / st) * st; q <= w0 + dur; q += st) { const a = `${+q.toPrecision(6)} s`; x.fillText(a, Math.max(L + 8, Math.min(W - 2 - x.measureText(a).width / 2, L + (q - w0) / dur * wd)), H - B + 4); }
  }

  /* ---------- actions ---------- */
  async function bring(w, v) {
    const r = v.r, t = target(w); if (!r || r.integrated == null) throw new Error('There is no loudness to change'); if (v.live) throw new Error('Stop the recording first'); const cs = v.next.filter(c => alive(c.win)); if (!cs.length) throw new Error('The signal\'s window is closed');
    const d = t.level - r.integrated, room = t.peak - r.peak, both = d > room + 0.05; let g = d;
    if (both) { const a = await dialog({ title: 'Bring to target', intro: 'OpenSig changes the volume only; it has no limiter.', fields: [{ key: 'how', label: 'Loudness', type: 'radio', value: 'safe', options: [['safe', `${num(r.integrated + room)} LUFS: as loud as the peak limit allows`], ['full', `${num(t.level, 0)} LUFS: the true peak goes to ${num(r.peak + d)} dBTP, over the limit`]] }], ok: 'Make a copy' }); if (!a) return; if (a.how === 'safe') g = room; }
    const k = 10 ** (g / 20) / v.full; cs.forEach(c => APP.derive(c.win, 'scale', { mode: 'coef', a: 0, b: k }, { title: `${c.win.title} (${num(r.integrated + g)} LUFS)` })); toast(`Changed by ${signed(g)} dB; the original signal is unchanged`);
  }
  async function settings(w, v) {
    const p = P(w), r = await dialog({ title: 'Loudness meter settings', fields: [{ key: 'full', label: 'Full scale (0 = found by itself)', type: 'number', value: p.full, min: 0, hint: '1 for audio files and the microphone, 32768 for whole numbers of 16 bits' }], validate: x => !(x.full >= 0) ? 'The full scale is 0 or more' : null, ok: 'Apply' }); if (!r) return; p.full = r.full; run(w, v); APP.emit();
  }
  async function copy(w, v) {
    const r = v.r, t = target(w); if (!r) throw new Error('There is nothing to copy yet'); const q = x => x == null ? '' : String(+x.toFixed(2));
    await navigator.clipboard.writeText([['Signal', 'Integrated (LUFS)', 'Short-term, highest (LUFS)', 'Momentary, highest (LUFS)', 'Loudness range (LU)', 'True peak (dBTP)', 'Target (LUFS)'], [v.next.map(c => c.win.title).join(', '), q(r.integrated), q(r.shortTerm), q(r.momentary), q(r.range), q(r.peak), q(t.level)]].map(a => a.join('\t')).join('\r\n')); toast('Loudness values copied: paste them into Excel or Word');
  }

  // the window's signal and, when it is one of two channels, the other one
  function channels(w) {
    const m = /^(.*\bch )([12])(\b.*)$/.exec(w.title); if (!m) return [w]; const other = [...S.wins.values()].filter(x => x !== w && isTime(x) && x.data.y.length === w.data.y.length && x.data.dx === w.data.dx), third = other.some(x => x.title === `${m[1]}3${m[3]}`), pair = other.find(x => x.title === m[1] + (3 - m[2]) + m[3]);
    return pair && !third ? m[2] === '1' ? [w, pair] : [pair, w] : [w];
  }
  function open(wins, rect) {
    const ws = wins.filter(isTime); if (!ws.length) throw new Error('Select a time-signal window first.'); if (ws.length > 2) throw new Error('The loudness meter takes one or two channels');
    const dw = S.desktop.clientWidth || 1000, dh = S.desktop.clientHeight || 700, rw = Math.min(860, dw - 20), rh = Math.min(400, dh - 20);
    return APP.createWindow({ kind: 'display', title: 'Loudness meter', op: { type: 'loudness', params: {} }, parents: ws.map(x => x.id), rect: rect || { x: Math.max(0, dw - rw - 10), y: Math.max(0, (dh - rh) / 3), w: rw, h: rh } });
  }
  const menu = UI.MENUS.find(m => m.label === 'Signal tools'), at = menu.items.findIndex(it => /^Room acoustics/.test(it.label || ''));
  menu.items.splice(at, 0, { label: 'Loudness meter (LUFS, true peak)', en: () => isTime(S.active), run: () => { if (!isTime(S.active)) throw new Error('Select a time-signal window first.'); return open(channels(S.active)); } });
  root.CONTROL_EXTRA = (prev => ws => (prev ? prev(ws) : []).concat([{ label: 'Loudness of the selected channels', en: () => { const n = ws.filter(isTime).length; return n > 0 && n < 3; }, run: () => open(ws) }]))(root.CONTROL_EXTRA);
  const prevExtra = UI.extraWindowItems; UI.extraWindowItems = w => { const out = prevExtra ? prevExtra(w) : []; if (w.op && w.op.type === 'loudness') out.unshift({ label: 'Bring to target…', run: () => bring(w, viewOf(w)) }, { label: 'Settings…', run: () => settings(w, viewOf(w)) }, '-'); return out; };

  root.LOUDNESS = { open, channels, TARGETS };
})(window);
