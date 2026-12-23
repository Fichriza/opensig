/* OpenSig report (File ▸ Report as Word or PDF…): the results of the open windows in one document: the structure and its
   sensors, the signal quality (Noise analysis), the modes with their shapes, the modes over time (Tracking) and the
   cable tensions. The windows give their data and draw their own plots (GEOMETRY.report, GEO_TRACK.drawTracks,
   CABLE.report, NOISE.report) on a hidden stage: in light colours, at the size of the page and 3 pixels per CSS pixel
   (about 300 dpi), whatever the window looks like. reportdoc.js writes the Word file and the page to print.
   The texts are in the language chosen for the report. The project's details are kept with the workspace tab, the
   author, organisation, language and format on this computer. */
(function (root) {
  'use strict';
  const { APP, UI, HOST, FORMATS, I18N } = root, RD = root.REPORTDOC, TM = root.TRACKMATH;
  const S = APP.S, { h, dialog, toast, download, safeName } = UI;
  const HOSTED = !!(root.chrome && root.chrome.webview), DPR = 3, WIDTH = RD.WIDTH_PX;
  const T = s => I18N.t(s); // inside I18N.as(the report's language, …)
  const TN = (s, name) => T(s).replace('{0}', () => name); // with a name the user gave, which stays as it is
  const solid = s => typeof s === 'string' ? s.replace(/(\d) (?=(%|Hz|s|dB|kN)(?!\p{L}))/gu, '$1\u00a0').replace(/([。；]) /g, '$1') : s; // no line break between number and unit, no space after a Chinese full stop
  const fmt = (v, d = 4) => v == null || !Number.isFinite(+v) ? '–' : String(+(+v).toPrecision(d));
  const fix = (v, d) => v == null || !Number.isFinite(+v) ? '–' : (+v).toFixed(d);
  const pct = (v, d = 2) => v == null || !Number.isFinite(+v) ? '–' : (v * 100).toFixed(d);
  const type = w => w.op && !w.frozen ? w.op.type : null;
  const sorted = () => [...S.wins.values()].sort((a, b) => a.id - b.id);

  /* ---------- pictures ---------- */
  // the hidden stage: a page-white window with the light colours, taken away when all pictures are drawn
  function makeStage() {
    const box = h('div', { class: 'rep-stage', 'aria-hidden': 'true', 'data-notr': '' }); document.body.append(box);
    return {
      picture(W, H, alt, draw, label) {
        const root0 = h('div', { class: 'geo' }), canvas = h('canvas', {});
        root0.style.cssText = `position:relative;inset:auto;width:${W}px;height:${H}px;--geo-bg:#fff;--geo-ink:#1b2230;--geo-muted:#667085;--geo-line:#d6dbe3;--geo-panel:#fff`;
        canvas.style.cssText = `position:absolute;inset:0;width:${W}px;height:${H}px`; root0.append(canvas); box.append(root0);
        draw({ root: root0, canvas, dpr: DPR });
        return { canvas, w: W, h: H, alt, label };
      },
      remove: () => box.remove()
    };
  }
  const png = async c => { const b = await new Promise(r => c.toBlob(r, 'image/png')); if (!b) throw new Error('A picture could not be made'); return new Uint8Array(await b.arrayBuffer()); };

  /* ---------- what there is to report ---------- */
  // the parts offered: {key, label, on, run(stage) → blocks}; order: the order of the report
  function parts() {
    const ws = sorted(), geo = ws.filter(w => type(w) === 'geometry'), cab = ws.filter(w => type(w) === 'cable'), noi = ws.filter(w => type(w) === 'noise'), out = [];
    const many = geo.length > 1, tail = w => many ? ` (${w.label} ${w.title})` : '';
    for (const w of geo) if (w.op.params.nodes && w.op.params.nodes.length) out.push({ key: 'model' + w.id, group: 1, label: 'Structure and sensors' + tail(w), run: st => structure(w, st, many) });
    for (const w of noi) out.push({ key: 'noise' + w.id, group: 2, label: 'Signal quality' + (noi.length > 1 ? ` (${w.label})` : ''), run: st => quality(w, st, noi.length > 1) });
    for (const w of geo) {
      const p = w.op.params;
      if ((p.modes || []).length) out.push({ key: 'modes' + w.id, group: 3, label: 'Modes' + tail(w), run: st => modes(w, st, many) });
      if (p.track && p.track.records && p.track.records.length) out.push({ key: 'track' + w.id, group: 4, label: 'Modes over time' + tail(w), run: st => tracking(w, st, many) });
    }
    if (cab.length) out.push({ key: 'cables', group: 5, label: cab.length > 1 ? `Cable tension (${cab.length} cables)` : 'Cable tension', run: st => cables(cab, st) });
    return out.sort((a, b) => a.group - b.group);
  }
  const headOf = (text, w, many) => ({ h: 1, text: many ? `${text}: ${w.title}` : text });
  const LIMIT = 80; // longer tables are cut in the report, with a line saying so
  function cut(rows, more) { return rows.length <= LIMIT ? [rows, []] : [rows.slice(0, LIMIT), [{ p: T(`The first ${LIMIT} of ${rows.length} rows.`) + ' ' + T(more), note: true }]]; }

  function structure(w, st, many) {
    const g = root.GEOMETRY.report(w), p = g.p, out = [headOf(T('Structure and sensors'), w, many)];
    const at = new Set(g.sensors.map(s => s.node).filter(Boolean)).size;
    out.push({ p: [T(`The model has ${p.nodes.length} nodes, ${p.lines.length} lines and ${p.surfaces.length} surfaces.`), g.sensors.length ? T(`${g.sensors.length} channels measure at ${at} nodes.`) : '',
      g.seconds ? T(`Each record is ${fmt(g.seconds)} s long, at ${fmt(g.fs)} samples per second.`) : ''].filter(Boolean).join(' ') });
    if (g.setups.length > 1) out.push({ p: T(`The channels were recorded in ${g.setups.length} setups, one after the other; the reference sensors join them.`) });
    if (g.drawModel) out.push({ fig: [st.picture(WIDTH, 320, T('The model with its sensors'), g.drawModel)], caption: g.sensors.length ? T('The model with its sensors. An arrow shows each measured direction, a ring a reference sensor.') : T('The model') });
    if (g.sensors.length) {
      const refs = g.sensors.some(s => s.ref), multi = g.setups.length > 1, [rows, note] = cut(g.sensors.map(s => [s.name, s.node || '–', s.dir, ...(refs ? [s.ref ? T('yes') : ''] : []), ...(multi ? [s.setup] : [])]), 'The DOFs tab has them all.');
      out.push({ table: { head: [T('Channel'), T('Node'), T('Direction'), ...(refs ? [T('Reference')] : []), ...(multi ? [T('Setup')] : [])], rows, widths: [4, 1.5, 1.2, 1.2, 0.8] }, caption: T('Sensors') }, ...note);
    }
    return out;
  }

  function modes(w, st, many) {
    const g = root.GEOMETRY.report(w), p = g.p, ms = p.modes, isSsi = m => m.method === 'SSI-COV', ef = ms.some(m => !isSsi(m)), ss = ms.some(isSsi), out = [headOf(T('Modes'), w, many)], i = p.modesInfo, s = p.ssiInfo;
    if (ef) out.push({ p: T('Enhanced Frequency Domain Decomposition (EFDD): a mode is a peak of the first singular value of the spectral matrix of all channels. Its frequency and damping come from the decay of its correlation function.') + (i ? ' ' + T(`${i.channels} channels, ${fmt(i.seconds)} s at ${fmt(i.fs)} samples per second, ${i.seg} segments, spectral lines ${fmt(i.df, 3)} Hz apart.`) : '') });
    if (ss) out.push({ p: T('Covariance-driven stochastic subspace identification (SSI-COV): models of rising order are fitted to the correlations between the channels. A mode is a pole that stays the same from one order to the next.') + (s ? ' ' + T(`${s.channels} channels, ${fmt(s.seconds)} s, ${fmt(s.range[0])} to ${fmt(s.range[1])} Hz, model orders ${s.orders[0]} to ${s.orders[1]}.`) : '') });
    const M = g.model, spread = ms.some(m => m.spread && m.spread.zeta != null), fe = k => M && M.rows[k];
    out.push({ table: { head: [T('Mode'), T('Frequency (Hz)'), T('Damping (%)'), ...(ef && ss ? [T('Method')] : []), ...(M ? [T('Model mode'), T('Model (Hz)'), T('Difference (%)'), 'MAC'] : [])], align: ef && ss ? 'lrrlrrrr' : 'lrrrrrr',
      rows: ms.map((m, k) => { const r = fe(k), none = !r || r.j < 0; return [k + 1, fix(m.f, 3), pct(m.zeta) + (spread && m.spread && m.spread.zeta != null ? ` ± ${pct(m.spread.zeta)}` : ''), ...(ef && ss ? [isSsi(m) ? 'SSI-COV' : 'EFDD'] : []), ...(M ? none ? ['–', '–', '–', '–'] : [M.modes[r.j].n, fix(r.fModel, 3), r.diff == null ? '–' : (r.diff > 0 ? '+' : '') + fix(r.diff, 1), fix(r.mac, 3)] : [])]; }) }, caption: T('Natural frequencies and damping ratios') });
    if (spread) out.push({ p: T('Mean of the setups; ± is the scatter between them.'), note: true });
    if (M) out.push({ p: T('Difference: the measured frequency less that of the model, in per cent of the model. MAC: likeness of the shapes, 1 = the same.') + (M.name ? ' ' + TN('Model: {0}.', M.name) : ''), note: true });
    // what a reader of the shapes must know about a test in several setups
    const sets = ms.flatMap(m => m.setups || []), worst = Math.min(1, ...sets.map(x => x.refMac).filter(x => x != null)), lone = [...new Set(sets.filter(x => !x.combined).map(x => x.setup))];
    if (ss && s && s.setups > 1) out.push({ p: T(`The SSI-COV modes come from setup ${s.setup} alone, one of ${s.setups}. Nodes measured only in another setup are drawn at rest, and the MAC compares only the nodes of this setup.`) });
    if (lone.length) out.push({ p: T(`Setup ${lone.join(' / ')} has no sensor position in common with the others and is left out of the shapes.`) });
    if (worst < 0.9) out.push({ p: T(`The reference sensors do not move alike in all setups: their MAC is ${fix(worst, 2)} at worst. The combined shapes are uncertain.`) });
    if (g.drawMode) out.push({ fig: ms.map((m, k) => st.picture(310, 175, T(`Shape of mode ${k + 1}`), c => g.drawMode(c, k), T(`Mode ${k + 1}: ${fix(m.f, 3)} Hz`))), cols: 2, caption: T('Mode shapes. Red moves most, blue least; the dashed lines show the structure at rest.') });
    if (g.drawFdd && ef) out.push({ fig: [st.picture(WIDTH, 230, T('Singular values of the spectral matrix'), g.drawFdd)], caption: T('Singular values of the spectral matrix over the frequency (Hz). The peaks of the highest curve are the modes.') });
    if (g.drawStab && ss) out.push({ fig: [st.picture(WIDTH, 270, T('Stabilization diagram'), g.drawStab)], caption: T('Stabilization diagram: poles by frequency (Hz) and model order. Red poles are stable in frequency, damping and shape.') });
    if (ms.length > 1 && ms.length <= 12) out.push({ table: { head: ['MAC', ...ms.map((_, k) => String(k + 1))], align: 'l' + 'r'.repeat(ms.length), rows: g.mac().map((r, k) => [k + 1, ...r.map(x => fix(x, 2))]) }, caption: T('MAC between the measured shapes. Small values beside the diagonal mean that the modes are well told apart.') });
    return out;
  }

  function tracking(w, st, many) {
    const t = w.op.params.track, R = t.records, GT = root.GEO_TRACK, out = [headOf(T('Modes over time'), w, many)], env = t.env, unit = env && env.unit, sum = TM.summary(R, t.refs.length), bad = R.filter(r => r.error).length;
    const day = r => r.t != null ? GT.clock(r.t).slice(0, 16) : null;
    out.push({ p: [T('The modes were followed from record to record: SSI-COV finds the modes of each record, and those most like the modes above in shape are taken.'),
      t.source === 'files' ? T(`${R.length} record files were analysed.`) : T(`${R.length} segments of ${fmt(t.seg)} s were analysed.`), day(R[0]) && R.length > 1 ? T(`The first starts ${day(R[0])}, the last ${day(R[R.length - 1])}.`) : '',
      T(`A mode counts as found when its frequency is within ${fmt(t.df)} % of its reference and its shape has a MAC of ${fmt(t.mac)} or more.`), bad ? T(`${bad} records could not be analysed.`) : '', t.stopped ? T(`The analysis was stopped after ${R.length} of ${t.of} records.`) : ''].filter(Boolean).join(' ') });
    out.push({ table: { head: [T('Mode'), T('Reference (Hz)'), T('Found'), T('Mean (Hz)'), T('Smallest (Hz)'), T('Largest (Hz)'), T('Damping (%)'), ...(env ? [unit ? T(`Hz per ${unit}`) : T('Hz per unit'), 'r'] : [])], align: 'lrrrrrrrr',
      rows: sum.map((s, k) => [k + 1, fix(t.refs[k].f, 3), `${s.found}/${s.of}`, fix(s.f, 3), fix(s.fMin, 3), fix(s.fMax, 3), pct(s.zeta), ...(env ? [s.fit ? fmt(s.fit.b, 3) : '–', s.fit ? fix(s.fit.r, 2) : '–'] : [])]) }, caption: T('Frequencies of the modes over all records') });
    if (env) out.push({ p: TN('Change of the frequency with {0}, from a straight line through the records; r is the correlation (−1 or 1: all records on the line).', env.title), note: true });
    const H = Math.max(150, Math.min(600, 26 + 66 * t.refs.length));
    out.push({ fig: [st.picture(WIDTH, H, T('Frequency of each mode over time'), c => GT.drawTracks(t, c, false, T))], caption: T('Frequency (Hz) of each mode over time. A gap is a record in which the mode was not found.') });
    if (env && R.some(r => r.env != null)) out.push({ fig: [st.picture(WIDTH, H, T('Frequency of each mode against the environment channel'), c => GT.drawTracks(t, c, true, T))], caption: TN('Frequency (Hz) of each mode against {0}. Each point is a record.', env.title) });
    return out;
  }

  function cables(ws, st) {
    const cs = ws.map(w => Object.assign(root.CABLE.report(w), { w })), name = c => c.p.name || c.w.title, kN = T0 => fix(T0 / 1000, 1), out = [{ h: 1, text: T('Cable tension') }], design = cs.some(c => c.p.Tdesign > 0);
    out.push({ p: T('The tension follows from the natural frequencies of the cable, its length and its mass per metre.') });
    out.push({ table: { head: [T('Cable'), T('Method'), T('Length (m)'), T('Mass (kg/m)'), T('First mode (Hz)'), T('Tension (kN)'), ...(design ? [T('Design (kN)'), T('Of the design (%)')] : [])], align: 'llrrrrrr', widths: [2.2, 2.2, 1.1, 1.2, 1.2, 1.3, ...(design ? [1.2, 1.2] : [])],
      rows: cs.map(c => { const r = c.r, f = r && r.used.find(m => m.n === 1), ok = r && r.T > 0; return [name(c), c.method ? T(c.method) : T(c.err || 'no result'), c.p.L > 0 ? fmt(c.p.L) : '–', c.p.m > 0 ? fmt(c.p.m) : '–', f ? fix(f.f, 3) : '–', ok ? kN(r.T) : '–', ...(design ? [c.p.Tdesign > 0 ? fmt(c.p.Tdesign) : '–', ok && c.p.Tdesign > 0 ? fix(r.T / (c.p.Tdesign * 1000) * 100, 1) : '–'] : [])]; }) }, caption: T('Cable tensions') });
    for (const c of cs) {
      const r = c.r; if (cs.length > 1) out.push({ h: 2, text: name(c) }); if (!r) continue;
      out.push({ fig: [st.picture(WIDTH, 230, T('Spectrum of the cable with its modes'), c.draw)], caption: TN('Spectrum of {0}. Solid green lines: modes used for the tension, with their number.', name(c)) });
      const used = r.used; if (used.length) out.push({ table: { head: ['n', 'f (Hz)', 'f/n (Hz)', ...(r.methods ? [T('Taut string (kN)')] : []), ...(r.methods && r.c.EI > 0 ? [T('Hinged ends (kN)'), T('Clamped ends (kN)')] : [])], align: 'lrrrrr',
        rows: used.map(m => [m.n, fix(m.f, 4), fix(m.f / m.n, 4), ...(r.methods ? [kN(m.Ts)] : []), ...(r.methods && r.c.EI > 0 ? [kN(m.Th), kN(m.Tf)] : [])]) }, caption: TN('Modes used for {0}, with the tension each gives', name(c)) });
      if (r.warn && r.warn.length) out.push({ list: r.warn.map(T) });
    }
    return out;
  }

  function quality(w, st, many) {
    const n = root.NOISE.report(w), cs = n.signals, out = [{ h: 1, text: many ? `${T('Signal quality')} (${w.label})` : T('Signal quality') }], hit = cs.filter(c => c.places.length);
    out.push({ p: hit.length ? T(`Spikes, clipping, gaps or flat stretches were found in ${hit.length} of ${cs.length} signals.`) : T(`No spikes, clipping, gaps or flat stretches were found in ${cs.length} signals.`) });
    // clipping comes in hundreds of short runs: their number and time are in this table, the plot shows where
    const clip = c => { const q = c.places.filter(e => e.kind === 'Clipping'); return q.length ? `${q.length} (${fmt(q.reduce((s, e) => s + e.seconds, 0), 3)} s)` : '0'; };
    out.push({ table: { head: n.head.map(T), align: 'lrrrrrrrr', widths: [2.5, 1.2, 1.45, 0.9, 1.1, 1.55, 0.9, 1.75, 1.1], rows: cs.map(c => [c.name, ...(c.cells ? c.cells.map((x, i) => i === 1 ? clip(c) : x) : Array(8).fill('–'))]) }, caption: T('Noise and faults in the signals') });
    out.push({ p: T('Clipped: times at the sensor\'s limit. Flat: one value repeated, or zeros in place of lost values. Drift: trend and slow wander, against the RMS. Noise floor: per √Hz. Signal up to: the highest octave band 3 dB or more above the noise floor.'), note: true });
    if (hit.length) out.push({ p: T('In the plots, triangles mark spikes, bars at the edge clipping, and grey gaps and flat stretches.') });
    for (const c of hit.filter(x => x.draw).slice(0, 8)) out.push({ fig: [st.picture(WIDTH, 150, c.name, x => c.draw(x, false))], caption: c.name });
    if (hit.length > 8) out.push({ p: T(`Plots of the first 8 of ${hit.length} signals with faults.`), note: true });
    const all = hit.flatMap(c => c.places.filter(e => e.kind !== 'Clipping').map(e => [c.name, T(e.kind), fmt(e.at, 7), fmt(e.seconds, 3), e.size]));
    if (all.length) { const [rows, note] = cut(all, 'The Excel file of the Noise analysis window has them all.'); out.push({ table: { head: [T('Signal'), T('Found'), T('At (s)'), T('Length (s)'), T('Size')], align: 'llrrr', widths: [3, 1.5, 1.1, 1.1, 1.5], rows }, caption: T('Spikes, gaps and flat stretches found') }, ...note); }
    return out;
  }

  /* ---------- making the file ---------- */
  // o: {title, project, structure, place, date, author, organisation, remarks, lang}; chosen: the parts
  async function build(o, chosen) {
    const st = makeStage(); let doc;
    try {
      doc = I18N.as(o.lang, () => {
        const blocks = chosen.flatMap(x => x.run(st));
        if ((o.remarks || '').trim()) blocks.push({ h: 1, text: T('Remarks') }, ...o.remarks.trim().split(/\n\s*\n/).map(p => ({ p })));
        for (const b of blocks) { if (b.p) b.p = solid(b.p); if (b.caption) b.caption = solid(b.caption); }
        const today = root.GEO_TRACK.clock(Date.now()).slice(0, 10);
        blocks.push({ p: T(`Made with OpenSig ${root.OPENSIG_VERSION} on ${today}.`), note: true });
        return { title: o.title.trim(), lang: o.lang, author: o.author, blocks, words: { table: T('Table'), figure: T('Figure'), page: T('Page'), of: T('of') },
          meta: [['Project', o.project], ['Structure', o.structure], ['Location', o.place], ['Measured', o.date], ['Prepared by', o.author], ['Organisation', o.organisation]].filter(([, v]) => (v || '').trim()).map(([k, v]) => [T(k), v.trim()]) };
      });
      for (const b of doc.blocks) if (b.fig) for (const p of b.fig) { p.png = await png(p.canvas); p.canvas.width = 0; delete p.canvas; }
    } finally { st.remove(); }
    return doc;
  }
  const bytesOf = async blob => new Uint8Array(await blob.arrayBuffer());
  async function saveWord(doc) {
    const blob = RD.docx(doc, FORMATS.zip), name = safeName(doc.title) + '.docx';
    if (!HOST.available) { download(name, blob); return name; }
    const path = await HOST.call('saveDialog', { name, filter: 'Word (*.docx)|*.docx' }); if (!path) return null;
    await HOST.writeFile(path, await bytesOf(blob)); return path;
  }
  // the page to print stands in the document, seen only by the printer (css/app.css, @media print)
  async function savePdf(doc) {
    let path = null;
    if (HOSTED) { path = await HOST.call('saveDialog', { name: safeName(doc.title) + '.pdf', filter: 'PDF (*.pdf)|*.pdf' }); if (!path) return null; }
    const urls = [], src = p => { const u = URL.createObjectURL(new Blob([p.png], { type: 'image/png' })); urls.push(u); return u; };
    const page = h('article', { class: 'rep-page', 'data-notr': '', lang: doc.lang === 'zh' ? 'zh-CN' : doc.lang }); page.innerHTML = RD.html(doc, src);
    // the page number in the margin, in the report's language
    const rule = h('style', {}); rule.textContent = `@page { @bottom-right { content: ${JSON.stringify(doc.words.page + ' ')} counter(page) ${JSON.stringify(` ${doc.words.of} `)} counter(pages); } @bottom-left { content: ${JSON.stringify(doc.title)}; } }`;
    const title = document.title; document.head.append(rule); document.body.append(page); document.body.classList.add('rep-printing');
    try {
      await Promise.all([...page.querySelectorAll('img')].map(i => i.decode())); document.title = doc.title;
      if (HOSTED) await HOST.call('printPdf', { path }); else { // the browser's dialog: "Save as PDF"; some browsers go on before it is closed
        const closed = new Promise(go => root.addEventListener('afterprint', go, { once: true })); root.print(); await Promise.race([closed, new Promise(go => setTimeout(go, 60000))]);
      }
    } finally { document.title = title; document.body.classList.remove('rep-printing'); page.remove(); rule.remove(); urls.forEach(u => URL.revokeObjectURL(u)); }
    return path || '';
  }

  /* ---------- the dialog ---------- */
  const KEY = 'opensig.report', own = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } };
  // the day of the first signal that knows its time
  function measured() {
    const t = sorted().map(w => w.data && w.data.t0abs).filter(x => x != null); return t.length ? root.GEO_TRACK.clock(Math.min(...t)).slice(0, 10) : '';
  }
  const titleIn = lang => I18N.as(lang, () => T('Vibration measurement report')); // the title until the user writes one
  async function reportDialog() {
    const ps = parts(); if (!ps.length) throw new Error('A report is made from Geometry, Cable tension and Noise analysis windows: open one first (3D tools, Signal tools).');
    const tab = APP.tabs.current(), k = (tab && tab.report) || {}, me = own(), canPdf = HOSTED || !(root.webkit && root.webkit.messageHandlers); // the Mac app's page cannot print
    const r = await dialog({ title: 'Report as Word or PDF', ok: 'Make report', fields: [
      { key: 'title', label: 'Title', type: 'text', wide: true, value: k.title || titleIn(me.lang || I18N.lang()) },
      { key: 'project', label: 'Project', type: 'text', value: k.project || '' }, { key: 'structure', label: 'Structure', type: 'text', value: k.structure || '' }, { key: 'place', label: 'Location', type: 'text', value: k.place || '' },
      { key: 'date', label: 'Measured', type: 'text', value: k.date || measured() }, { key: 'author', label: 'Prepared by', type: 'text', value: me.author || '' }, { key: 'organisation', label: 'Organisation', type: 'text', value: me.organisation || '', hint: 'empty lines are left out of the report' },
      { type: 'section', label: 'What goes in' }, ...ps.map((p, i) => ({ key: 'p' + i, label: p.label, type: 'check', value: !(k.off || []).includes(p.key), hint: i === ps.length - 1 && new Set(ps.map(q => q.group)).size < 5 ? 'modes, modes over time, cables and signal quality appear here once their windows have results' : undefined })),
      { key: 'remarks', label: 'Remarks', type: 'textarea', rows: 3, wide: true, value: k.remarks || '', hint: 'a section of your own at the end; an empty line starts a new paragraph' },
      { type: 'section', label: 'File' }, { key: 'lang', label: 'Language', type: 'select', value: me.lang || I18N.lang(), options: I18N.LANGS },
      { key: 'format', label: 'Format', type: 'radio', value: canPdf && me.format === 'pdf' ? 'pdf' : 'docx', options: [['docx', 'Word (.docx), to edit it further'], ...(canPdf ? [['pdf', HOSTED ? 'PDF' : 'PDF (choose "Save as PDF" in the print dialog)']] : [])] }],
      validate: x => !(x.title || '').trim() ? 'The report needs a title' : !ps.some((_, i) => x['p' + i]) ? 'Choose at least one part' : null });
    if (!r) return null;
    const plain = I18N.LANGS.some(([c]) => titleIn(c) === r.title.trim()); if (plain) r.title = titleIn(r.lang); // it follows the report's language
    const chosen = ps.filter((_, i) => r['p' + i]), keep = {}; for (const f of ['title', 'project', 'structure', 'place', 'date', 'remarks']) keep[f] = r[f] || '';
    if (plain) keep.title = '';
    if (tab) { tab.report = Object.assign(keep, { off: ps.filter(p => !chosen.includes(p)).map(p => p.key) }); APP.emit(); }
    try { localStorage.setItem(KEY, JSON.stringify({ author: r.author || '', organisation: r.organisation || '', lang: r.lang, format: r.format })); } catch (e) { /* not kept */ }
    toast('Making the report…'); await new Promise(go => setTimeout(go, 30));
    const doc = await build(r, chosen), name = r.format === 'pdf' ? await savePdf(doc) : await saveWord(doc);
    if (name == null) return null; // the save dialog was cancelled
    if (name) toast(`Report saved: ${name.split(/[\\/]/).pop()}`);
    return doc;
  }

  const file = UI.MENUS.find(m => m.label === 'File'), i = file.items.findIndex(it => it.label === 'Save workspace (with data)…');
  file.items.splice(i < 0 ? file.items.length : i, 0, { label: 'Report as Word or PDF…', en: () => sorted().some(w => ['geometry', 'cable', 'noise'].includes(type(w))), run: reportDialog }, '-');
  root.REPORT = { reportDialog, parts, build, saveWord, savePdf };
})(window);
