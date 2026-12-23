/* OpenSig room acoustics (Signal tools ▸ Room acoustics…, Control Window): how long a room reverberates and how clear
   speech and music are in it (the math: roommath.js). From recordings of bangs, every bang found by itself, or from a
   recorded sweep and the sweep that was played; the sweep can also be played and recorded here. The window has the
   values of the room, what to know about them, one row per bang with their mean, the reverberation time over frequency,
   and for the band chosen the decay with the line its time comes from. It follows its signals. */
(function (root) {
  'use strict';
  const { APP, UI, OPS, FORMATS, DSP } = root, RM = root.ROOMMATH, { btn, act, frame, canvas, step, mark, isTime, plural } = root.NOISE.kit;
  const S = APP.S, { h, toast, dialog, download, guard } = UI;
  const views = new WeakMap(), ready = new WeakMap(), results = new WeakMap(); // ready: a signal → its samples without offset and gaps; results: samples → {key: result}
  const P = w => w.op.params, alive = w => S.wins.get(w.id) === w;
  const dec = (v, d) => v == null || !Number.isFinite(v) ? '–' : (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d);
  const LEAST = 4000; // Hz: with less there is no 1000 Hz band
  const name = w => `${w.label} · ${w.title}`, list = fs => fs.map(f => String(f)).join(', ') + ' Hz';
  const pause = () => new Promise(go => setTimeout(go, 0));

  OPS.room = {
    label: () => 'Room acoustics', kind: 'display', input: 'full', multi: true,
    compute(w, inputs) {
      const v = viewOf(w); v.next = w.parents.map((id, i) => ({ win: S.wins.get(id), d: inputs[i] })).filter(c => c.win);
      clearTimeout(v.timer); v.timer = setTimeout(() => run(w, v), v.last ? Math.max(0, 1000 - (performance.now() - v.last)) : 0); // a recording in progress changes many times a second
      return { dom: v.root };
    }
  };
  function samples(y) {
    let c = ready.get(y); if (c) return c;
    let s = 0, n = 0; for (const q of y) if (Number.isFinite(q)) { s += q; n++; } const m = n ? s / n : 0;
    c = Float64Array.from(y, q => Number.isFinite(q) ? q - m : 0); ready.set(y, c); return c;
  }
  const keep = (y, key, make) => { let c = results.get(y); if (!c) results.set(y, c = {}); return c[key] || (c[key] = make()); };
  // the impulse response of a recorded sweep
  function response(d, ref) {
    const fs = 1 / d.dx, y = samples(d.y), x = Math.abs(ref.dx / d.dx - 1) < 1e-6 ? samples(ref.y) : DSP.resample(samples(ref.y), 1 / ref.dx, fs);
    let c = results.get(y); if (!c) results.set(y, c = {}); if (c.ref !== ref.y) { c.ref = ref.y; c.ir = RM.deconvolve(y, x, fs); } return c.ir;
  }

  async function run(w, v) {
    const token = v.token = {}, p = P(w), sweep = p.how === 'sweep', out = [], errs = []; v.last = performance.now(); let since = v.last;
    const recs = sweep ? v.next.slice(1) : v.next, ref = sweep && v.next[0] ? v.next[0].d : null, stopped = async () => { if (performance.now() - since > 120) { v.info.textContent = `Analysing ${out.length + 1}`; await pause(); since = performance.now(); } return v.token !== token || !alive(w); };
    const usable = d => d && d.y && !d.x && d.xUnit === 's' && d.dx > 0;
    for (const [i, c] of recs.entries()) {
      if (await stopped()) return;
      try {
        if (!usable(c.d) || sweep && !usable(ref)) throw new Error('Not a uniformly sampled time signal');
        const fs = 1 / c.d.dx; if (fs < LEAST) throw new Error(`Needs a sample rate of ${LEAST} Hz or more`);
        const y = sweep ? response(c.d, ref) : samples(c.d.y), evs = sweep ? [Object.assign(RM.arrival(y, fs), { end: y.length })] : RM.events(y, fs);
        if (!evs.length) throw new Error('No bang found: it must stand out of the noise by 15 dB or more');
        for (const ev of evs) {
          if (await stopped()) return;
          out.push({ rec: i, win: c.win, y, fs, ev, at: sweep ? null : (c.d.x0 || 0) + ev.start / fs, key: `${i}:${sweep ? 0 : Math.round(ev.start / fs * 100)}`, r: keep(y, `${ev.start} ${ev.end} ${!!p.third}`, () => RM.analyse(y, fs, ev, { third: !!p.third })), over: !sweep && RM.overloaded(y, ev, fs) });
        }
      } catch (e) { errs.push({ win: c.win, text: e.message || String(e) }); }
    }
    // recordings with different sample rates: the bands they all have
    const n = Math.min(...out.map(b => b.r.bands.length)); out.forEach(b => { if (b.r.bands.length > n) b.r = Object.assign({}, b.r, { bands: b.r.bands.slice(0, n) }); });
    v.bangs = out; v.errs = errs; v.done = true; v.last = performance.now(); render(w, v);
  }

  function viewOf(w) {
    let v = views.get(w); if (v) return v;
    w.op.params = Object.assign({ how: 'bang', sel: '', band: 1000, third: false, volume: 0, skip: [] }, w.op.params || {});
    v = { bangs: [], errs: [], info: h('span', { class: 'cab-info' }, 'Analysing…'), body: h('div', { class: 'noi-body' }) };
    v.bar = h('div', { class: 'geo-bar' }, btn('Add recordings…', 'Other places in the same room: the table shows the mean of all', () => add(w)), btn('Settings…', 'Octave or third-octave bands, and the volume of the room', () => settings(w)),
      btn('Open as signal', 'Open the impulse response of the row chosen as a signal, for example to hear music in this room by convolution', () => openSignals(w, v)), btn('Copy', 'Copy the values per band (tab-separated, for Excel or Word)', () => copy(w, v)),
      btn('Excel…', 'Save the mean and every bang as an Excel workbook (.xlsx)', () => excel(w, v)), v.info);
    v.root = h('div', { class: 'geo cab noi aud room' }, v.bar, v.body);
    const theme = new MutationObserver(() => { if (v.done) render(w, v); }); for (const el of [document.documentElement, document.body]) theme.observe(el, { attributes: true, attributeFilter: ['data-dark'] });
    const prev = w.onClose; w.onClose = () => { clearTimeout(v.timer); v.token = null; theme.disconnect(); if (prev) prev(); };
    views.set(w, v); return v;
  }
  const used = (w, v) => v.bangs.filter(b => !P(w).skip.includes(b.key));
  // what is shown: the bang chosen, or the mean of those used
  function shown(w, v) { const one = v.bangs.find(b => b.key === P(w).sel); if (one) return { r: one.r, bangs: [one], one: true }; const u = used(w, v); return u.length ? { r: u.length > 1 ? RM.mean(u.map(b => b.r)) : u[0].r, bangs: u, one: u.length === 1 } : null; }
  const place = b => b.at == null ? name(b.win) : `${b.win.label} · ${b.at.toFixed(2)} s`;

  function render(w, v) {
    const p = P(w), n = v.bangs.length, top = v.body.scrollTop, q = shown(w, v);
    v.info.textContent = !n ? '' : p.how === 'sweep' ? plural(n, 'sweep', 'sweeps') : plural(n, 'bang', 'bangs');
    const errs = v.errs.map(e => item('bad', name(e.win), e.text, true));
    if (!n) { v.body.replaceChildren(h('div', { class: 'cab-empty' }, errs.length ? h('ul', { class: 'aud-list' }, ...errs) : 'The signals of this window are closed.')); return; }
    const left = h('div', { class: 'noi-left' }), right = h('div', { class: 'noi-right' });
    if (!q) left.append(h('div', { class: 'cab-empty' }, 'Every bang is left out. Tick one in the table to use it.')), v.body.replaceChildren(bangs(w, v), left);
    else {
      if (!q.r.bands.some(b => b.f === p.band)) p.band = q.r.bands.reduce((a, b) => Math.abs(Math.log(b.f / 1000)) < Math.abs(Math.log(a / 1000)) ? b.f : a, q.r.bands[0].f);
      left.append(values(w, q), h('ul', { class: 'aud-list' }, ...errs, ...findings(w, v, q)), ...(n > 1 ? [bangs(w, v)] : []), table(w, v, q)); right.append(...plots(w, v, q)); v.body.replaceChildren(h('div', { class: 'noi-cols' }, left, right));
    }
    v.body.scrollTop = top;
  }
  const SIGN = { bad: '✕', note: '!', ok: '✓' };
  const item = (kind, head, text, raw) => h('li', {}, h('span', { class: 'aud-mark ' + kind, 'aria-hidden': 'true' }, SIGN[kind]), h('div', {}, h('strong', raw ? { 'data-notr': '' } : {}, head), h('p', {}, text)));

  /* ---------- the values of the room ---------- */
  const middle = p => p.third ? '400 to 1250 Hz' : '500 and 1000 Hz';
  // the reverberation time from the longest part of the decay that is free of noise
  const reverb = m => m.t30 != null ? ['T30', m.t30] : m.t20 != null ? ['T20', m.t20] : m.edt != null ? ['EDT', m.edt] : null;
  const RATING = { bad: 'bad', poor: 'poor', fair: 'fair', good: 'good', excellent: 'excellent' };
  function values(w, q) {
    const p = P(w), m = q.r.mid, T = reverb(m), row = (k, big, t, title) => h('tr', { title }, h('th', { scope: 'row' }, k), h('td', {}, h('b', {}, big), ' ', h('span', { class: 'cab-note' }, t))), sd = q.r.midSd && T && q.r.midSd[T[0].toLowerCase()];
    const rows = [row('Reverberation time', T ? `${dec(T[1], 2)} s` : '–', T ? `${T[0]}, mean of ${middle(p)}` : 'too much noise', 'The time in which the sound falls by 60 dB'),
      row('Speech', q.r.sti == null ? '–' : `STI ${dec(q.r.sti, 2)}`, q.r.sti == null ? 'needs all octave bands from 125 to 8000 Hz' : RATING[RM.rating(q.r.sti)], 'Speech transmission index: from 0, nothing understood, to 1, everything. From the decay alone, without noise and hearing thresholds'),
      row('Clarity', m.c50 == null ? '–' : `C50 ${dec(m.c50, 1)} dB, C80 ${dec(m.c80, 1)} dB`, `mean of ${middle(p)}`, 'Early sound against late sound: in the first 50 ms for speech, 80 ms for music')];
    if (sd != null) rows.splice(1, 0, row('Spread', `± ${dec(sd, 2)} s`, 'standard deviation of the bangs', 'How much the reverberation time differs from bang to bang'));
    if (p.volume > 0 && T) rows.push(row('Absorption area', `${dec(RM.absorption(p.volume, T[1]), 1)} m²`, `for ${p.volume} m³ (Sabine)`, 'The area of a perfectly absorbing surface with the same effect'), row('Single modes below', `${Math.round(RM.schroeder(p.volume, T[1]))} Hz`, 'the reverberation time says less there', 'The Schroeder frequency of the room'));
    return h('table', { class: 'noi-val room-val' }, h('tbody', {}, ...rows));
  }
  function findings(w, v, q) {
    const p = P(w), b = q.r.bands, out = [], n = q.bangs.length, at = f => b.filter(f).map(x => x.f), chance = x => 300 * RM.scatter(1, x.f, p.third, n) / Math.sqrt(x.t20); // %, three standard deviations
    const over = q.bangs.filter(x => x.over); if (over.length) out.push(item('bad', 'The recording is overloaded', `The peak is cut off in ${plural(over.length, 'bang', 'bangs')}. EDT, clarity and speech are not reliable then: record again with a lower input level.`));
    const none = at(x => x.t20 == null), some = at(x => x.t20 != null && x.t30 == null), bent = at(x => x.bend != null && Math.abs(x.bend) > Math.max(10, chance(x))), tight = at(x => x.t20 != null && x.t20 * RM.width(x.f, p.third) < 4);
    const louder = p.how === 'sweep' ? 'Play the sweep louder or longer, and switch off ventilation and machines.' : 'Use a louder bang or a sweep, and switch off ventilation and machines.';
    if (none.length) out.push(item('bad', `Too much noise at ${list(none)}`, louder));
    if (some.length) out.push(item('note', `Too much noise for T30 at ${list(some)}`, 'T20 is shown there; it uses less of the decay.'));
    if (bent.length) out.push(item('note', `The decay bends at ${list(bent)}`, 'T20 and T30 differ by more than 10 %. The room may be open to another one, or a strong echo comes back.'));
    if (tight.length) out.push(item('note', `Decay as short as the filter at ${list(tight)}`, p.third ? 'The time there may be that of the filter. Octave bands can measure shorter times.' : 'The time there may be that of the filter.'));
    if (!out.length) out.push(item('ok', 'Clear decays', 'They stand out of the noise far enough for T30 in every band.'));
    if (v.bangs.length === 1) out.push(item('note', p.how === 'sweep' ? 'Only one place' : 'Only one bang', 'A room differs from place to place. Record at several and add the recordings: this window then shows the mean and the spread.'));
    return out;
  }
  function bangs(w, v) {
    const p = P(w), u = used(w, v), pick = key => { p.sel = key; render(w, v); APP.emit(); }, cells = r => { const T = reverb(r.mid); return [T ? dec(T[1], 2) : '–', dec(r.mid.c80, 1), dec(r.sti, 2)].map(t => h('td', { 'data-notr': '' }, t)); };
    const rows = v.bangs.map(b => {
      const box = h('input', { type: 'checkbox', 'aria-label': 'Use in the mean' }); box.checked = !p.skip.includes(b.key); box.onclick = e => e.stopPropagation(); box.onkeydown = e => e.stopPropagation();
      box.onchange = () => { p.skip = box.checked ? p.skip.filter(k => k !== b.key) : p.skip.concat(b.key); render(w, v); APP.emit(); }; // the marks of bangs that are gone stay: a signal can come back
      return act(h('tr', { class: p.sel === b.key ? 'sel' : '' }, h('td', { class: 'room-use' }, box), h('td', { 'data-notr': '' }, place(b)), ...cells(b.r)), () => pick(b.key));
    });
    const all = u.length > 1 ? [act(h('tr', { class: v.bangs.some(b => b.key === p.sel) ? '' : 'sel' }, h('td', {}), h('td', {}, `Mean of ${u.length}`), ...cells(RM.mean(u.map(b => b.r)))), () => pick(''))] : [];
    return h('div', { class: 'noi-scroll' }, h('table', { class: 'cab-tab room-bangs' }, h('thead', {}, h('tr', {}, h('th', { title: 'Untick a bang to leave it out of the mean' }, 'Use'), h('th', {}, p.how === 'sweep' ? 'Recording' : 'Bang'), h('th', { title: `Reverberation time, mean of ${middle(p)}` }, 'T (s)'), h('th', { title: 'Clarity for music' }, 'C80 (dB)'), h('th', { title: 'Speech transmission index' }, 'STI'))), h('tbody', {}, ...all, ...rows)));
  }
  const COLS = [['EDT (s)', 'edt', 2, 'Early decay time, from the first 10 dB: how reverberant it sounds'], ['T20 (s)', 't20', 2, 'Reverberation time from −5 to −25 dB'], ['T30 (s)', 't30', 2, 'Reverberation time from −5 to −35 dB'],
    ['C50 (dB)', 'c50', 1, 'Early against late sound, 50 ms: for speech'], ['C80 (dB)', 'c80', 1, 'Early against late sound, 80 ms: for music'], ['D50 (%)', 'd50', 0, 'Share of the energy in the first 50 ms'], ['Range (dB)', 'range', 0, 'From the peak down to the noise']];
  function table(w, v, q) {
    const p = P(w), rows = q.r.bands.map(b => act(h('tr', { class: b.f === p.band ? 'sel' : '' }, h('td', { 'data-notr': '' }, String(b.f)), ...COLS.map(([, k, d]) => h('td', { 'data-notr': '' }, dec(k === 'd50' && b[k] != null ? 100 * b[k] : b[k], d)))), () => { p.band = b.f; render(w, v); APP.emit(); }));
    return h('div', {}, h('div', { class: 'noi-scroll' }, h('table', { class: 'cab-tab room-bands' }, h('thead', {}, h('tr', {}, h('th', {}, 'Band (Hz)'), ...COLS.map(([t, , , title]) => h('th', { title }, t)))), h('tbody', {}, ...rows))),
      h('p', { class: 'geo-hint' }, 'A dash: too much noise. EDT and clarity need a range of 20 dB, T20 35 dB, T30 45 dB. Click a band to see its decay.'));
  }

  /* ---------- plots ---------- */
  const L = 40, R = 10, T = 8, B = 18;
  function plots(w, v, q) {
    const p = P(w), c = APP.isDark() ? { t30: '#5aa9ff', t20: '#ffa64d' } : { t30: '#06c', t20: '#a85a00' }, n = q.r.bands.length, b = q.r.bands.find(x => x.f === p.band);
    const over = canvas('Reverberation time over frequency', 170, f => drawTimes(f, q, p), (px, W) => { const k = Math.floor((px - L) / (W - L - R) * n); if (k >= 0 && k < n) { p.band = q.r.bands[k].f; render(w, v); APP.emit(); } }); over.title = 'Click a band to see its decay';
    const fall = canvas('Decay of the sound in the band chosen', 190, f => drawDecay(f, q, p)), one = q.one && q.bangs[0].r.bands.find(x => x.f === p.band), fit = one && (one.fits.t30 ? 'T30' : one.fits.t20 ? 'T20' : null);
    return [over, h('p', { class: 'noi-legend' }, mark(`background:${c.t30};border-radius:50%;width:9px`, 'T30'), mark(`background:${c.t20};width:9px`, 'T20'), mark('background:none;border-top:2px dashed currentColor;height:0;width:18px;vertical-align:middle', 'EDT')),
      fall, h('p', { class: 'geo-hint' }, !b ? '' : q.one ? fit ? `Decay at ${p.band} Hz. The dashed line is the one ${fit} comes from.` : `Decay at ${p.band} Hz. There is too much noise for a reverberation time.` : `Decays at ${p.band} Hz of all ${q.bangs.length} bangs. Choose one in the table to see the line its time comes from.`)];
  }
  function drawTimes(f, q, p) {
    const { x, W, H, ink, muted, col } = f, bs = q.r.bands, n = bs.length, w = W - L - R, X = k => L + (k + 0.5) / n * w; let top = 0.2; for (const b of bs) for (const k of ['edt', 't20', 't30']) if (b[k] > top) top = b[k];
    top *= 1.1; const Y = s => H - B - s / top * (H - T - B), sel = bs.findIndex(b => b.f === p.band); x.fillStyle = col.band; if (sel >= 0) x.fillRect(L + sel / n * w, T, w / n, H - T - B);
    x.strokeStyle = muted; x.lineWidth = 0.5; x.strokeRect(L, T, w, H - T - B); x.fillStyle = muted; x.textAlign = 'right'; x.textBaseline = 'middle';
    const st = step(top * 1.8); for (let s = 0; s <= top; s += st) { x.fillText(`${+s.toPrecision(3)} s`, L - 4, Y(s)); x.globalAlpha = 0.3; x.beginPath(); x.moveTo(L, Y(s)); x.lineTo(W - R, Y(s)); x.stroke(); x.globalAlpha = 1; }
    x.textAlign = 'center'; x.textBaseline = 'top'; const every = Math.ceil(34 / (w / n)); bs.forEach((b, k) => { if (k % every === 0) x.fillText(b.f >= 1000 ? `${b.f / 1000}k` : String(b.f), X(k), H - B + 4); }); x.textAlign = 'right'; x.fillText('Hz', L - 6, H - B + 4);
    const curve = (key, style, draw) => { x.strokeStyle = x.fillStyle = style; x.lineWidth = 1.6; x.beginPath(); let on = false; bs.forEach((b, k) => { if (b[key] == null) { on = false; return; } on ? x.lineTo(X(k), Y(b[key])) : x.moveTo(X(k), Y(b[key])); on = true; }); x.stroke(); if (draw) bs.forEach((b, k) => { if (b[key] != null) draw(X(k), Y(b[key]), b); }); };
    x.setLineDash([5, 4]); curve('edt', ink); x.setLineDash([]); curve('t20', col.clip, (a, b) => x.fillRect(a - 3.5, b - 3.5, 7, 7));
    curve('t30', col.trace, (a, b, q) => { x.beginPath(); x.arc(a, b, 4, 0, 7); x.fill(); const s = q.sd && q.sd.t30; if (s > 0) { x.lineWidth = 1; x.beginPath(); x.moveTo(a, Y(q.t30 - s)); x.lineTo(a, Y(q.t30 + s)); x.stroke(); } });
  }
  function drawDecay(f, q, p) {
    const { x, W, H, ink, muted, col } = f, w = W - L - R, cs = q.bangs.map(b => b.r.bands.find(a => a.f === p.band)).filter(b => b && b.curve.y.length > 2); if (!cs.length) return;
    let end = 0; for (const b of cs) { const y = b.curve.y; let k = 0; while (k < y.length && y[k] > -65) k++; end = Math.max(end, k * b.curve.dt); } const lo = -65, X = t => L + t / end * w, Y = v => T + -v / -lo * (H - T - B);
    x.strokeStyle = muted; x.fillStyle = muted; x.lineWidth = 0.5; x.strokeRect(L, T, w, H - T - B); x.textAlign = 'right'; x.textBaseline = 'middle';
    for (let v = 0; v > lo; v -= 20) { x.fillText(`${String(v).replace('-', '−')} dB`, L - 4, Y(v) + (v ? 0 : 4)); x.globalAlpha = 0.3; x.beginPath(); x.moveTo(L, Y(v)); x.lineTo(W - R, Y(v)); x.stroke(); x.globalAlpha = 1; }
    x.textBaseline = 'top'; x.textAlign = 'center'; const st = step(end * 1.3); for (let t = 0; t <= end; t += st) { const s = `${+t.toPrecision(3)} s`; x.fillText(s, Math.max(L + 8, Math.min(W - 2 - x.measureText(s).width / 2, X(t))), H - B + 4); }
    x.save(); x.beginPath(); x.rect(L, T, w, H - T - B); x.clip(); x.strokeStyle = col.trace; x.lineWidth = cs.length > 1 ? 1.1 : 2;
    for (const b of cs) { const y = b.curve.y; x.beginPath(); for (let k = 0; k < y.length && y[k] > lo - 5; k++) k ? x.lineTo(X(k * b.curve.dt), Y(y[k])) : x.moveTo(X(0), Y(y[0])); x.stroke(); }
    const fit = cs.length === 1 && (cs[0].fits.t30 || cs[0].fits.t20); if (fit) { x.strokeStyle = ink; x.lineWidth = 1.4; x.setLineDash([6, 4]); x.beginPath(); x.moveTo(X(0), Y(fit.at0)); x.lineTo(X(end), Y(fit.at0 + fit.slope * end)); x.stroke(); x.setLineDash([]); }
    x.restore();
  }

  /* ---------- dialogs ---------- */
  async function settings(w) {
    const p = P(w), r = await dialog({ title: 'Room acoustics settings', fields: [
      { key: 'third', label: 'Bands', type: 'select', options: [['', 'Octaves'], ['1', 'Third octaves']], value: p.third ? '1' : '' },
      { key: 'volume', label: 'Volume of the room (m³, 0 = not known)', type: 'number', value: p.volume, min: 0, hint: 'for the absorption area and the frequency of single modes' }], validate: x => !(x.volume >= 0) ? 'The volume is 0 or more' : null, ok: 'Apply' });
    if (!r) return; p.third = !!r.third; p.volume = r.volume; APP.queueCompute(w); APP.emit();
  }
  const signals = () => [...S.wins.values()].filter(isTime);
  async function add(w) {
    const rest = signals().filter(x => !w.parents.includes(x.id)); if (!rest.length) throw new Error('There is no other time signal. Open or record one first.');
    const r = await dialog({ title: 'Add recordings', intro: 'Recordings of the same room, for example at other places.', fields: rest.map((o, i) => ({ key: 'w' + i, label: name(o), type: 'check', value: false })), ok: 'Add' }); if (!r) return;
    const ids = rest.filter((o, i) => r['w' + i]).map(o => o.id); if (!ids.length) return; w.parents = w.parents.concat(ids); APP.queueCompute(w); APP.emit();
  }
  async function start() {
    const all = signals(), opts = all.map(x => [x.id, name(x)]), active = isTime(S.active) ? S.active.id : all.length ? all[0].id : '', has = all.length > 0, other = all.find(x => /sweep/i.test(x.title) && x.id !== active) || all.find(x => x.id !== active);
    const r = await dialog({ title: 'Room acoustics', intro: 'Reverberation time, clarity and speech intelligibility of a room.', fields: [
      { key: 'how', label: 'Measure with', type: 'radio', value: has ? 'bang' : 'measure', options: [...(has ? [['bang', 'Bangs in a recording (claps, balloons, a starting pistol)']] : []), ...(all.length > 1 ? [['sweep', 'A recording of a sweep, and the sweep that was played']] : []), ['measure', 'A sweep, now: play it and record it with a microphone']] },
      ...(has ? [{ key: 'rec', label: 'Recording', type: 'select', options: opts, value: active, show: x => x.how !== 'measure' }] : []),
      ...(all.length > 1 ? [{ key: 'ref', label: 'Sweep that was played', type: 'select', options: opts, value: other.id, show: x => x.how === 'sweep' }] : []),
      { key: 'seconds', label: 'Length of the sweep', type: 'select', options: [[5, '5 s'], [10, '10 s'], [20, '20 s (for noisy rooms)']], value: 10, show: x => x.how === 'measure', hint: '50 Hz to 16 kHz, then 3 s of silence' },
      { key: 'loud', type: 'info', show: x => x.how === 'measure', label: 'Use a loudspeaker, not headphones, and turn the volume up slowly: the tone is loud. Keep quiet until the recording ends.' }],
      validate: x => x.how === 'sweep' && x.rec === x.ref ? 'The recording and the sweep are the same signal' : null, ok: 'Continue' });
    if (!r) return null; const win = id => all.find(x => String(x.id) === String(id));
    return r.how === 'measure' ? measure(+r.seconds) : r.how === 'sweep' ? open([win(r.ref), win(r.rec)], 'sweep') : open([win(r.rec)]);
  }
  // plays a sweep and records it: a window for each, and the results
  async function measure(seconds) {
    const SILENCE = 3, wins = await APP.startAcquisition({ channels: 1, mode: 'timed', seconds: seconds + SILENCE + 1.5 }), rec = wins[0], sh = rec.acqShared, x = RM.testSweep(sh.fs, seconds, 50, 16000, SILENCE);
    rec.title = 'Room, sweep recorded'; rec.updateTitle(); const played = APP.openSignal(x, sh.fs, 'Sweep played', { type: 'generator' }), loop = S.settings.playLoop;
    try { S.settings.playLoop = false; APP.playSound(played, 'all'); } catch (e) { APP.stopAcquisition(rec); throw e; } finally { S.settings.playLoop = loop; }
    toast('Recording: keep quiet until the tone and the silence after it have ended');
    while (sh.running && alive(rec) && alive(played)) await new Promise(go => setTimeout(go, 200));
    if (sh.running) { APP.stopAcquisition(rec); return null; } if (!alive(rec) || !alive(played)) return null;
    const y = rec.data.y; if (y.length < x.length) { toast('Recording stopped before the end: nothing measured'); return null; }
    if (!y.some(q => Math.abs(q) > 1e-6)) throw new Error('The recording is silent. Check the microphone.');
    return open([played, rec], 'sweep');
  }
  function open(wins, how = 'bang', rect) {
    const ws = wins.filter(isTime); if (!ws.length) throw new Error('Select a time-signal window first.');
    const dw = S.desktop.clientWidth || 1000, dh = S.desktop.clientHeight || 700, rw = Math.min(1000, dw - 20), rh = Math.min(700, dh - 20);
    return APP.createWindow({ kind: 'display', title: 'Room acoustics', op: { type: 'room', params: { how } }, parents: ws.map(x => x.id), rect: rect || { x: Math.max(0, dw - rw - 10), y: Math.max(0, (dh - rh) / 4), w: rw, h: rh } });
  }
  function openSignals(w, v) {
    const q = shown(w, v); if (!q) throw new Error('There is no bang to open'); const some = q.bangs.slice(0, 6);
    some.forEach(b => { const lead = Math.min(b.ev.start, Math.round(0.005 * b.fs)); APP.openSignal(b.y.slice(b.ev.start - lead, b.ev.end), b.fs, `Impulse response, ${place(b)}`); });
    toast(plural(some.length, 'impulse response opened', 'impulse responses opened'));
  }

  /* ---------- copy, Excel ---------- */
  const need = (w, v) => { const q = shown(w, v); if (!q) throw new Error('There is nothing to save yet'); return q; };
  const rowsOf = r => r.bands.map(b => [b.f, ...COLS.map(([, k]) => b[k] == null ? null : k === 'd50' ? 100 * b[k] : b[k])]);
  async function copy(w, v) {
    const q = need(w, v), txt = [['Band (Hz)', ...COLS.map(c => c[0])], ...rowsOf(q.r)].map(r => r.map(x => x == null ? '' : typeof x === 'number' ? String(+x.toPrecision(5)) : x).join('\t')).join('\r\n');
    await navigator.clipboard.writeText(txt); toast('Values per band copied: paste them into Excel or Word');
  }
  function excel(w, v) {
    need(w, v); const p = P(w), u = used(w, v), num = (x, d) => x == null ? null : { v: x, fmt: d ? '0.' + '0'.repeat(d) : '0' }, head = ['Band (Hz)', ...COLS.map(c => c[0])], line = b => [b.f, ...COLS.map(([, k, d]) => num(k === 'd50' && b[k] != null ? 100 * b[k] : b[k], d))];
    const m = u.length > 1 ? RM.mean(u.map(b => b.r)) : u.length ? u[0].r : null, book = [];
    if (m) book.push({ name: 'Room', rows: [[...head, ...(u.length > 1 ? ['Spread of T20 (s)', 'Spread of T30 (s)'] : [])], ...m.bands.map(b => [...line(b), ...(b.sd ? [num(b.sd.t20, 3), num(b.sd.t30, 3)] : [])])], widths: [11, 9, 9, 9, 10, 10, 9, 11, 17, 17] });
    book.push({ name: p.how === 'sweep' ? 'Recordings' : 'Bangs', rows: [['Signal', 'At (s)', 'Used', 'STI', ...head], ...v.bangs.flatMap(b => b.r.bands.map(q => [name(b.win), num(b.at, 3), p.skip.includes(b.key) ? 'no' : 'yes', num(b.r.sti, 3), ...line(q)]))], widths: [34, 9, 7, 7, 11, 9, 9, 9, 10, 10, 9, 11] });
    book.push({ name: 'Info', header: 0, widths: [30, 96], rows: [[{ v: 'Room acoustics', bold: true }], ['Exported', new Date().toLocaleString()], ['Measured with', p.how === 'sweep' ? 'a sweep; impulse response by deconvolution with the sweep played' : 'bangs'], ...(m ? [['Speech transmission index', num(m.sti, 3)]] : []), ...(p.volume > 0 ? [['Volume (m³)', p.volume]] : []), [],
      ['Filters', `${p.third ? 'third octaves' : 'octaves'}, Butterworth of order 3 (class 1 of IEC 61260), run backwards in time`], ['T20, T30, EDT', 'line of least squares through the backward integrated decay from −5 to −25, −5 to −35 and 0 to −10 dB, taken to 60 dB (ISO 3382)'],
      ['Noise', 'estimated by the method of Lundeby and taken off; the integration starts where the decay meets the noise, and the part beyond is added'], ['Clarity', 'energy before and after 50 ms (C50) or 80 ms (C80), in dB; D50: share before 50 ms'],
      ['STI', 'from the modulation transfer function of the squared impulse response in the octaves 125 to 8000 Hz, weights for male speech; without noise, masking and hearing threshold'], ['Range', 'peak level of the decay (5 ms) above the noise in the band']] });
    download('room acoustics.xlsx', FORMATS.xlsx(book));
  }

  /* ---------- menus ---------- */
  const menu = UI.MENUS.find(m => m.label === 'Signal tools'), k = menu.items.findIndex(it => /^Audio analyzer/.test(it.label || ''));
  menu.items.splice(k + 1, 0, { label: 'Room acoustics (reverberation, speech)…', run: start });
  root.CONTROL_EXTRA = (prev => ws => (prev ? prev(ws) : []).concat([{ label: 'Room acoustics of the selected signals', en: () => ws.some(isTime), run: () => open(ws) }]))(root.CONTROL_EXTRA);
  const prevExtra = UI.extraWindowItems;
  UI.extraWindowItems = w => { const out = prevExtra ? prevExtra(w) : []; if (w.op && w.op.type === 'room') out.unshift({ label: 'Add recordings…', run: () => add(w) }, { label: 'Settings…', run: () => settings(w) }, '-'); return out; };
  function example() {
    const fs = 48000, dw = S.desktop.clientWidth || 1000, dh = S.desktop.clientHeight || 700, low = Math.min(170, Math.round(dh * 0.25));
    const rec = APP.createWindow({ kind: '1d', title: 'Three claps in a hall', source: { type: 'generator' }, data: { y: RM.example(fs), x0: 0, dx: 1 / fs, xUnit: 's', yUnit: '' }, rect: { x: 0, y: 0, w: dw, h: low - 4 } });
    return open([rec], 'bang', { x: 0, y: low, w: dw, h: dh - low });
  }
  const EXAMPLE = 'Hall: reverberation time from three claps', ex = UI.findItem('Help', 'Examples'); UI.EXAMPLES[EXAMPLE] = example; if (ex && ex.sub) ex.sub.push({ label: EXAMPLE, run: example });

  root.ROOM = { open, start, measure, example, settings };
})(window);
