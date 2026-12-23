/* OpenSig Geometry window, Tracking tab: the modes of the Modes tab followed over many records by SSI-COV, with the
   settings of the SSI-COV tab (the math: trackmath.js). The records are segments of the long recording the window's
   channels hold, or a series of record files with the same channels as the file they were opened from, read one at a
   time: each file takes the place of that file's windows (and their analyses recalculate), and at the end the windows
   show their own data again. With an environment channel, such as a temperature, its mean over each record too.
   Shown: per mode how often it was found, the mean and spread of its frequency and damping, and the line of its
   frequency against the environment channel; a plot per mode of the frequency over time or against that channel.
   Windows… makes signal windows of the tracks; Copy and Excel… give the records. The results are kept with the
   geometry (its parameter "track"), and so with the workspace. */
(function (root) {
  'use strict';
  const { APP, UI, HOST } = root, TM = root.TRACKMATH;
  const S = APP.S, { h, toast, dialog, download } = UI;
  // the modes' colours: at least 3:1 against the window's background, light or dark (the labels are in the text colour)
  const LIGHT = ['#c00', '#06c', '#1e8f1e', '#a0a', '#c06a00', '#088', '#666', '#8a7400'];
  const DARK = ['#ff6b6b', '#5aa9ff', '#5cd65c', '#e07ce0', '#ffa64d', '#3cc8c8', '#aaa', '#e0c000'];
  const colours = v => !v.light && v.root && v.root.closest('[data-dark]') ? DARK : LIGHT; // v.light: the report's page
  const swatch = col => h('span', { 'aria-hidden': 'true', style: `display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:4px;background:${col}` });
  const MAX_RECORDS = 5000;
  const fmt = v => isFinite(v) ? String(+(+v).toPrecision(6)) : '';
  const r6 = x => x == null || !Number.isFinite(+x) ? null : +(+x).toPrecision(6);
  const pad = n => String(n).padStart(2, '0');
  const clock = ms => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
  const length = s => s >= 3600 ? `${fmt(+(s / 3600).toFixed(2))} h` : s >= 120 ? `${fmt(+(s / 60).toFixed(1))} min` : `${fmt(+s.toFixed(3))} s`;
  const startOf = r => r.t != null ? clock(r.t) : `${fmt(r.s)} s`;
  const dataOf = id => { const x = S.wins.get(id); return x && x.data && x.data.y ? x.data : null; };
  const alive = x => !!x && S.wins.get(x.id) === x; // still open (a workspace loaded meanwhile reuses the numbers)
  const tick = () => new Promise(r => setTimeout(r, 16)); // lets the pane be drawn and Stop be clicked between records

  // the windows that the data of the given windows comes from, through their analyses: opened files, generators …
  function sourcesOf(ids) {
    const out = new Set(), seen = new Set(), stack = [...ids];
    while (stack.length) {
      const id = stack.pop(); if (seen.has(id)) continue; seen.add(id);
      const x = S.wins.get(id); if (!x) continue;
      if (!x.op || x.frozen) out.add(x); else stack.push(...x.parents);
    }
    return [...out];
  }
  function references(p) {
    if (!p.modes || !p.modes.length) throw new Error('No modes to follow: identify them first in the Modes tab or the SSI-COV tab');
    return p.modes.map(m => ({ f: m.f, zeta: m.zeta, shape: m.shape }));
  }
  // SSI-COV looks at the range of the SSI-COV run whose modes these are, or the range shown in the FDD tab, widened to
  // 20 % beyond the lowest and the highest mode
  function defaultRange(w, v, G, refs) {
    const p = G.P(w), lo = Math.min(...refs.map(r => r.f)), hi = Math.max(...refs.map(r => r.f));
    let r = null;
    if (p.ssiInfo && p.ssiInfo.range && p.modes.some(m => m.method === 'SSI-COV')) r = p.ssiInfo.range.slice();
    else { try { G.spectra(w, v); if (v.sv) r = G.svRange(v); } catch (e) { /* no spectra yet */ } }
    if (!r || !(r[1] > r[0])) r = [0, 1.25 * hi];
    if (r[0] > 0.8 * lo) r[0] = 0.8 * lo;
    if (r[1] < 1.2 * hi) r[1] = 1.2 * hi;
    return r.map(x => +(+x).toPrecision(4));
  }
  // the mean of the environment channel e over a record that starts `start` s into the channels and lasts len s:
  // matched by clock time when both know it, else by their time axes
  function envMean(e, t0abs, start, len) {
    if (!e) return null;
    const es = t0abs != null && e.t0abs != null ? (t0abs + start * 1000 - e.t0abs) / 1000 : start, a = (es - (e.x0 || 0)) / e.dx;
    const m = TM.meanOf(e.y, a, a + len / e.dx);
    return Number.isFinite(m) ? r6(m) : null;
  }

  /* ---------- running ---------- */
  async function trackDialog(w, v, G) {
    const p = G.P(w), refs = references(p);
    if (v.issue) throw new Error(v.issue);
    const g = G.ssiGroup(w, v); if (!g) throw new Error('Assign the measured channels in the DOFs tab first');
    const ds = g.ks.map(k => dataOf(p.dofs[k].win));
    if (ds.some(d => !d)) throw new Error('The channels are still being read: try again in a moment');
    const fs = 1 / ds[0].dx, total = Math.min(...ds.map(d => d.y.length)) / fs, t = p.track || {};
    const segDef = t.seg || (total >= 1800 ? 600 : Math.max(10, Math.round(total / 6)));
    // environment channels: signals over time (not spectra), other than the channels themselves
    const chans = new Set(g.ks.map(k => p.dofs[k].win));
    const envs = [...S.wins.values()].filter(x => x.kind === '1d' && x.data && x.data.y && !x.data.x && x.data.xUnit === 's' && !chans.has(x.id));
    const guess = envs.find(x => /°C|degC/i.test(x.data.yUnit || '') || /temp|suhu/i.test(x.title));
    const envVal = t.env && envs.some(x => x.id === t.env.win) ? String(t.env.win) : guess ? String(guess.id) : '';
    const srcs = sourcesOf(g.ks.map(k => p.dofs[k].win)), file = srcs.find(x => x.source && x.source.type === 'file');
    const ext = file ? (file.source.name.split('.').pop() || '*') : '*';
    // the range of the last run, widened when the modes now lie outside it
    const lo = Math.min(...refs.map(x => x.f)), hi = Math.max(...refs.map(x => x.f));
    const range = t.range ? [Math.min(t.range[0], +(0.8 * lo).toPrecision(4)), Math.max(t.range[1], +(1.2 * hi).toPrecision(4))] : defaultRange(w, v, G, refs);
    const multi = v.setups && v.setups.length > 1;
    const r = await dialog({ title: 'Track modes over time',
      intro: `Runs SSI-COV on each record and follows the ${refs.length} modes of the Modes tab: in each record, the mode within the frequency limit whose shape is most like the mode's (MAC).` + (multi ? ` Setup ${g.setup} only (SSI-COV tab ▸ Settings…).` : ''),
      fields: [
        { key: 'source', label: 'Records', type: 'radio', value: t.source || 'segments', options: [['segments', `Segments of the signals in this window (${length(total)} long)`], ['files', 'A series of record files with the same channels']] },
        { key: 'seg', label: 'Segment length (s)', type: 'number', value: segDef, min: 1, show: x => x.source === 'segments' },
        { key: 'step', label: 'A segment starts every (s)', type: 'number', value: t.step || segDef, min: 1, show: x => x.source === 'segments', hint: 'the segment length: one after another; less: overlapping' },
        { key: 'pattern', label: 'Files', type: 'text', value: t.pattern || '*.' + ext, show: x => x.source === 'files' && HOST.available, hint: 'the files of the folder you choose next that match, e.g. *.csv' },
        { type: 'section', label: 'Pairing with the modes of the Modes tab' },
        { key: 'df', label: 'Frequency within (%)', type: 'number', value: t.df ?? 10, min: 0.1, hint: 'of the mode\'s frequency in the Modes tab' },
        { key: 'mac', label: 'Shape MAC at least', type: 'number', value: t.mac ?? 0.8 },
        { type: 'section', label: 'SSI-COV' },
        { key: 'f0', label: 'From (Hz)', type: 'number', value: range[0], min: 0 },
        { key: 'f1', label: 'To (Hz)', type: 'number', value: range[1], min: 0, hint: 'model orders, block rows, references and stability limits: those of the SSI-COV tab' },
        { type: 'section', label: 'Environment' },
        { key: 'env', label: 'Environment channel', type: 'select', value: envVal, options: [['', 'None'], ...envs.map(x => [String(x.id), `${x.label} · ${x.title}`])], hint: 'a temperature, for example: its mean over each record' }],
      validate: x => {
        if (!(x.df > 0)) return 'The frequency limit is above 0';
        if (!(x.mac > 0 && x.mac <= 1)) return 'The MAC level is between 0 and 1';
        if (!(x.f1 > x.f0 && x.f0 >= 0)) return 'The frequency range: "To" is above "From"';
        if (x.source === 'segments') {
          if (!(x.seg > 0 && x.step > 0)) return 'The segment length and the step are above 0';
          if (x.seg > total) return `The segments are longer than the recording (${length(total)})`;
          const n = Math.floor((total - x.seg) / x.step) + 1;
          if (n > MAX_RECORDS) return `That makes ${n} segments; at most ${MAX_RECORDS}`;
        }
        return null;
      }, ok: 'Start' });
    if (!r) return;
    const ew = r.env ? S.wins.get(+r.env) : null;
    const set = { source: r.source, seg: r.seg, step: r.step, pattern: r.pattern || null, df: r.df, mac: r.mac, range: [r.f0, r.f1],
      env: ew ? { win: ew.id, title: ew.title, unit: ew.data.yUnit || '' } : null };
    const o = { ssi: { refs: G.ssiRefs(p, g), fMin: r.f0, fMax: r.f1, fLow: Math.min(...refs.map(x => x.f)), blockRows: p.ssi.blockRows || 0, maxOrder: p.ssi.maxOrder,
      df: p.ssi.df / 100, dz: p.ssi.dz / 100, mac: p.ssi.mac }, minOrders: p.ssi.minOrders || 0, df: r.df / 100, mac: r.mac };
    const job = { w, v, G, g, refs, set, o, refsOn: refs.map(x => ({ f: x.f, shape: TM.shapeOn(x.shape, g.ks) })) };
    if (r.source === 'segments') await runSegments(job); else await runFiles(job);
  }
  // one record's channels → the modes found (one per reference, or null), or the error
  function analyse(job, ys, fs) {
    try {
      const res = TM.trackRecord(ys, fs, job.refsOn, job.o);
      return { modes: res.modes.map(m => m ? { f: r6(m.f), zeta: r6(m.zeta), mac: r6(m.mac) } : null) };
    } catch (e) { return { modes: job.refs.map(() => null), error: e.message || String(e) }; }
  }
  const show = job => { if (job.v.tab === 'track' && alive(job.w)) job.G.refreshSide(job.w, job.v); };
  function begin(job, n) { job.run = job.v.trackRun = { k: 0, n, name: '', t0: performance.now(), stop: false, records: [], set: job.set, refs: job.refs }; show(job); }
  function finish(job) {
    const { w, v, G, g, run, set } = job, p = G.P(w);
    v.trackRun = null;
    if (!alive(w)) return;
    if (!run.records.length) { // stopped before the first record: the earlier results stay
      G.refreshSide(w, v);
      toast('Tracking stopped before the first record; the earlier results are kept');
      return;
    }
    const records = run.records.slice().sort((a, b) => (a.t ?? a.s ?? 0) - (b.t ?? b.s ?? 0));
    p.track = Object.assign({ at: new Date().toISOString() }, set, { setup: g.setup, channels: g.ks.length, ssi: Object.assign({}, p.ssi),
      refs: job.refs.map(x => ({ f: r6(x.f), zeta: r6(x.zeta) })), records, of: run.n, stopped: records.length < run.n, seconds: r6((performance.now() - run.t0) / 1000) });
    v.tab = 'track'; G.buildTabs(w, v); G.refreshSide(w, v); APP.emit();
    const bad = records.filter(x => x.error).length;
    toast([`Tracking: ${records.length} records`, bad ? `${bad} not analysed` : '', records.length < run.n ? `stopped after ${records.length} of ${run.n}` : ''].filter(Boolean).join(' · '), bad ? 'err' : undefined);
  }

  async function runSegments(job) {
    const { w, v, G, g } = job, p = G.P(w), ds = g.ks.map(k => dataOf(p.dofs[k].win));
    if (ds.some(d => !d || d.x)) throw new Error('The channels need uniform samples');
    const fs = 1 / ds[0].dx, N = Math.min(...ds.map(d => d.y.length)), segs = TM.segments(N, fs, job.set.seg, job.set.step);
    const t0abs = ds[0].t0abs ?? null, x0 = ds[0].x0 || 0, e = job.set.env ? dataOf(job.set.env.win) : null;
    begin(job, segs.length);
    try {
      for (const [j, s] of segs.entries()) {
        if (job.run.stop || !alive(w)) break;
        job.run.k = j; show(job); await tick();
        const start = x0 + s.a / fs, len = (s.b - s.a) / fs, res = analyse(job, ds.map(d => d.y.subarray(s.a, s.b)), fs);
        job.run.records.push(Object.assign({ name: '', t: t0abs != null ? Math.round(t0abs + start * 1000) : null, s: r6(start), len: r6(len), env: envMean(e, t0abs, start, len) }, res));
      }
    } finally { finish(job); }
  }

  async function runFiles(job) {
    const { w, v, G, g, set } = job, p = G.P(w);
    const dofWins = g.ks.map(k => S.wins.get(p.dofs[k].win)), envWin = set.env ? S.wins.get(set.env.win) : null;
    const isFile = x => x.source && x.source.type === 'file' && x.source.name;
    const dofSrcs = sourcesOf(dofWins.filter(Boolean).map(x => x.id));
    const other = dofSrcs.find(x => !isFile(x));
    if (other) throw new Error(`${other.label} (${other.title}) was not opened from a file, so record files cannot take its place`);
    const names = [...new Set(dofSrcs.map(x => x.source.name))];
    if (names.length > 1) throw new Error(`The channels come from ${names.length} files (${names.join(', ')}); each record must be one file`);
    const name0 = names[0];
    // the environment channel: in the record files too (it changes with each file), or a recording of its own, such as a
    // long temperature log, matched to each file by clock time
    const envSrcs = envWin ? sourcesOf([envWin.id]) : [];
    const envInFile = !!envWin && envSrcs.length > 0 && envSrcs.every(x => isFile(x) && x.source.name === name0);
    if (envWin && !envInFile && !(envWin.data && envWin.data.t0abs != null))
      throw new Error(`${envWin.label} (${envWin.title}) is not in the record files and has no clock time, so it cannot be matched to them`);
    const srcs = envInFile ? [...new Set(dofSrcs.concat(envSrcs))] : dofSrcs;
    let files;
    if (HOST.available) {
      const dir = await HOST.pickFolder('Folder of the record files'); if (!dir) return;
      files = (await HOST.listFiles(dir, set.pattern || '*.*')).map(path => ({ path, name: path.split(/[\\/]/).pop() }));
      set.folder = dir;
    } else {
      files = await new Promise(res => {
        const i = h('input', { type: 'file', multiple: true });
        i.onchange = () => res([...i.files].map(f => ({ file: f, name: f.name })));
        i.addEventListener('cancel', () => res(null)); // the file picker closed without files
        i.click();
      });
      if (!files) return;
    }
    if (!files.length) throw new Error('No record files found');
    if (files.length > MAX_RECORDS) throw new Error(`${files.length} files; at most ${MAX_RECORDS}`);
    files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    // which signal of a file takes a window's place: the one whose title is the window's title with the other file's
    // name, else the one at the window's place among the windows of its file
    const keyOf = (title, name) => { const s = String(title || ''), i = name ? s.indexOf(name) : -1; return i >= 0 ? s.slice(0, i) + '\u0001' + s.slice(i + name.length) : null; };
    const fileWins = [...S.wins.values()].filter(x => (!x.op || x.frozen) && x.source && x.source.name === name0).sort((a, b) => a.id - b.id);
    const want = srcs.map(x => ({ win: x, key: keyOf(x.title, name0), pos: fileWins.indexOf(x), data: x.data }));
    const watch = dofWins.concat(envInFile ? [envWin] : []).filter(Boolean);
    // what the other tabs computed from the channels as they are now: still valid once the windows have their data back
    const kept = { ssiRes: v.ssiRes, modes: p.modes, ssi: v.ssiOf === v.chan, modesOf: v.modesOf === v.chan, se: v.SeOf === v.chan };
    const active = S.active;
    set.files = files.length;
    begin(job, files.length);
    const auto = root.AUTOMATION_ACTIVE;
    UI.fileSeries(true); root.AUTOMATION_ACTIVE = true;
    try {
      for (const [j, f] of files.entries()) {
        if (job.run.stop || !alive(w)) break;
        job.run.k = j; job.run.name = f.name; show(job); await tick();
        const rec = { name: f.name, t: null, s: null, len: null, env: null, modes: job.refs.map(() => null) };
        try {
          // read without a path, so the files do not fill the recent files list
          const file = f.file || Object.assign({}, await HOST.fileAt(f.path), { path: undefined });
          const before = new Set(S.wins.keys()), vers = watch.map(x => x.version);
          await UI.openFile(file, null);
          const added = [...S.wins.values()].filter(x => !before.has(x.id)).sort((a, b) => a.id - b.id);
          if (UI.fileSeries.cancelled()) { added.forEach(x => APP.closeWindow(x)); job.run.stop = true; break; } // a question for the files was cancelled
          try {
            if (!added.length) throw new Error('No signals read');
            for (const s of want) {
              const m = (s.key != null && added.find(x => keyOf(x.title, f.name) === s.key)) || (s.pos >= 0 ? added[s.pos] : null);
              if (!m || !m.data || !m.data.y) throw new Error(`No signal for ${s.win.title}`);
              s.win.data = m.data; APP.afterData(s.win);
            }
            const d = added[0].data, dur = d.y.length * (d.dx || 0);
            rec.t = d.t0abs != null ? Math.round(d.t0abs) : file.lastModified ? Math.round(file.lastModified - dur * 1000) : null;
          } finally { added.forEach(x => APP.closeWindow(x)); }
          // the analyses between the files' windows and the channels recalculate
          for (let i = 0; i < 250 && watch.some((x, k) => x.version === vers[k]); i++) await new Promise(r => setTimeout(r, 20));
          if (watch.some((x, k) => x.version === vers[k])) throw new Error('The channels were not recalculated');
          const ds = g.ks.map(k => dataOf(p.dofs[k].win));
          if (ds.some(d => !d || d.x)) throw new Error('A channel has no uniform samples');
          const fs = 1 / ds[0].dx;
          if (ds.some(d => Math.abs(1 / d.dx - fs) > fs * 1e-6)) throw new Error('The channels have different sample rates');
          const N = Math.min(...ds.map(d => d.y.length));
          rec.len = r6(N / fs);
          Object.assign(rec, analyse(job, ds.map(d => d.y.subarray(0, N)), fs));
          if (envInFile) { const e = dataOf(envWin.id), m = e ? TM.meanOf(e.y) : NaN; rec.env = Number.isFinite(m) ? r6(m) : null; }
          else if (envWin && rec.t != null) rec.env = envMean(alive(envWin) ? envWin.data : null, rec.t, 0, rec.len);
        } catch (e) { rec.error = e.message || String(e); }
        job.run.records.push(rec);
      }
    } finally {
      UI.fileSeries(false); root.AUTOMATION_ACTIVE = auto;
      // the windows' own data again (only windows still open: a workspace loaded meanwhile reuses their numbers)
      const ver = w.version, back = want.filter(s => alive(s.win));
      back.forEach(s => { s.win.data = s.data; APP.afterData(s.win); });
      if (back.length && alive(w)) {
        for (let i = 0; i < 250 && w.version === ver; i++) await new Promise(r => setTimeout(r, 20)); // the Geometry window recalculated
        // the same data as before the run: the SSI-COV and Modes tabs' results still belong to it
        if (kept.ssi && v.ssiRes === kept.ssiRes) v.ssiOf = v.chan;
        if (kept.modesOf && p.modes === kept.modes) v.modesOf = v.chan;
        if (kept.se) v.SeOf = v.chan;
      }
      if (alive(active)) APP.activate(active);
      finish(job);
    }
  }

  /* ---------- the tab ---------- */
  function pane(w, v, G) {
    const p = G.P(w), el = v.pane, run = v.trackRun, t = run ? { records: run.records.slice().sort((a, b) => (a.t ?? a.s ?? 0) - (b.t ?? b.s ?? 0)), refs: run.refs, env: run.set.env } : p.track;
    const modes = p.modes || [];
    const hint = (s, cls) => el.append(h('p', { class: cls || 'geo-hint' }, s));
    const go = run ? G.btn(run.stop ? 'Stopping…' : 'Stop', () => { run.stop = true; G.refreshSide(w, v); }, 'Stop after this record; the records done so far are kept')
      : G.btn('Track modes…', () => trackDialog(w, v, G), 'Run SSI-COV on each record and follow the modes of the Modes tab');
    if (run && run.stop) go.disabled = true;
    const more = [G.btn('Windows…', () => makeWindows(w, G), 'Signal windows of the tracks: frequency and damping over time, and against the environment channel'),
      G.btn('Copy', () => copyRecords(w, G), 'Copy the table of the records (tab-separated, for Excel or Word)'),
      G.btn('Excel…', () => exportExcel(w, G), 'Save the records, the summary and the settings as an Excel workbook (.xlsx)')];
    more.forEach(b => { b.disabled = !!run || !(p.track && p.track.records.length); });
    el.append(h('div', { class: 'geo-tools' }, go, ...more));
    if (!p.dofs.length) { hint('Assign the measured channels in the DOFs tab first.'); return; }
    if (run) {
      const pct = Math.round(100 * run.k / Math.max(1, run.n)), left = run.k ? (performance.now() - run.t0) / run.k * (run.n - run.k) / 1000 : null;
      el.append(h('p', { class: 'geo-hint' }, h('span', {}, `Record ${run.k + 1} of ${run.n}`), run.name ? h('span', { 'data-notr': '' }, ': ' + run.name) : null,
        left != null ? h('span', {}, ` · about ${Math.ceil(left)} s left`) : null));
      const fill = h('div'); fill.style.width = pct + '%';
      el.append(h('div', { class: 'upd-bar', role: 'progressbar', 'aria-label': 'Tracking progress', 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': pct }, fill));
      if (run.set.source === 'files') hint('The windows of the record file show each file in turn, and their own data again at the end.');
    }
    if (!t || !t.records.length) {
      if (run) return;
      hint('Tracking follows the modes of the Modes tab over many records. SSI-COV runs on each record with the settings of the SSI-COV tab, and in each record the mode within the frequency limit whose shape is most like the mode\'s (MAC) is taken.');
      hint('The records are segments of the long recording in this window, or a series of record files with the same channels as the file these signals come from, read one at a time. An environment channel, such as a temperature, gives the frequency against it: frequencies of structures change a little with temperature, and a change at the same temperature can mean the structure has changed.');
      if (!modes.length) hint('⚠ No modes yet: identify them in the Modes tab or the SSI-COV tab first.', 'geo-warn');
      else hint(`Press Track modes… to follow the ${modes.length} modes of the Modes tab.`);
      return;
    }
    if (!run) { // what was done
      const bad = t.records.filter(r => r.error);
      el.append(h('p', { class: 'geo-hint' },
        h('span', {}, t.source === 'segments' ? (t.step !== t.seg ? `${t.records.length} segments of ${fmt(t.seg)} s, one every ${fmt(t.step)} s` : `${t.records.length} segments of ${fmt(t.seg)} s`) : `${t.records.length} record files`),
        h('span', {}, ` · SSI-COV ${fmt(t.range[0])} to ${fmt(t.range[1])} Hz · frequency within ${fmt(t.df)} %, MAC at least ${fmt(t.mac)}`),
        t.stopped ? h('span', {}, ` · stopped after ${t.records.length} of ${t.of}`) : null,
        bad.length ? h('span', { title: bad.slice(0, 20).map(r => `${r.name || startOf(r)}: ${r.error}`).join('\n') }, ` · ${bad.length} not analysed (point here)`) : null));
      if (modes.length !== t.refs.length || modes.some((m, i) => r6(m.f) !== t.refs[i].f)) hint('The modes of the Modes tab have changed since: press Track modes… to follow them.', 'geo-warn');
    }
    // the summary per mode
    const sum = TM.summary(t.records, t.refs.length), env = t.env, unit = env && env.unit ? env.unit : '';
    // the spreads and the line's details are in the tooltips, so the table fits the side panel
    const COLS = colours(v);
    const rows = sum.map((s, i) => [h('span', {}, swatch(COLS[i % COLS.length]), String(i + 1)), fmt(+t.refs[i].f.toFixed(3)), `${s.found}/${s.of}`,
      s.f == null ? '–' : h('span', { title: `from ${s.fMin.toFixed(3)} to ${s.fMax.toFixed(3)} Hz` }, s.f.toFixed(3)),
      s.f == null ? '–' : s.fSd.toFixed(3),
      s.zeta == null ? '–' : h('span', { title: `spread: ±${(s.zetaSd * 100).toFixed(2)} %` }, (s.zeta * 100).toFixed(2)),
      ...(env ? [s.fit ? h('span', { title: `straight line through ${s.fit.n} records: f = ${fmt(s.fit.a)} Hz + ${fmt(s.fit.b)} Hz × ${unit || 'value'}, r = ${s.fit.r.toFixed(2)}` }, s.fit.b.toPrecision(3)) : '–'] : [])]);
    const tab = G.table(['Mode', 'f (Hz)', 'Found', 'Mean (Hz)', '± (Hz)', 'Damping (%)', ...(env ? [unit ? `Hz per ${unit}` : 'Hz per unit'] : [])], rows,
      ['40px', null, '52px', null, '50px', null, ...(env ? [null] : [])]);
    tab.classList.add('geo-modes');
    [...tab.querySelectorAll('tr')].slice(1).forEach((tr, k) => {
      if (v.trackSel === k) tr.classList.add('playing');
      tr.title = 'Click to show this mode alone in the plot; click again for all';
      tr.addEventListener('click', () => { v.trackSel = v.trackSel === k ? null : k; G.refreshSide(w, v); });
    });
    el.append(tab);
    if (env) hint(`Hz per ${unit || 'unit'}: how much the frequency changes per ${unit || 'unit'} of ${env.title}, from a straight line through the records. Point at a value for the line and its correlation r (−1 or 1: all records on the line).`);
    if (env) {
      const sel = h('select', { class: 'geo-sel', title: 'What the plot shows the frequencies against' },
        h('option', { value: 'time' }, 'Over time'), h('option', { value: 'env' }, `Against ${env.title}`));
      sel.value = v.trackX === 'env' ? 'env' : 'time'; sel.onchange = () => { v.trackX = sel.value; G.refreshSide(w, v); };
      el.append(h('div', { class: 'geo-tools' }, sel));
    }
    const shownModes = v.trackSel != null && v.trackSel < t.refs.length ? [v.trackSel] : t.refs.map((_, i) => i);
    const cv = h('canvas', { class: 'geo-svd geo-track', role: 'img', 'aria-label': 'Frequency of each mode over the records' });
    cv.style.height = Math.max(210, Math.min(520, 26 + 92 * shownModes.length)) + 'px';
    el.append(cv);
    cv.redraw = o => plot(cv, t, shownModes, env && v.trackX === 'env', v, G, o);
    requestAnimationFrame(() => cv.redraw());
    new ResizeObserver(() => cv.redraw()).observe(cv);
    cv.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); cv.redraw({ x: e.clientX - b.left, y: e.clientY - b.top }); });
    cv.addEventListener('pointerleave', () => cv.redraw());
    hint(env && v.trackX === 'env' ? `Each point is a record: the mode's frequency against the mean of ${env.title}. Point at one to read it.`
      : 'Each point is a record; a gap is a record where the mode was not found. Point at one to read it.');
  }

  const niceStep = span => { const raw = span / 5, p = Math.pow(10, Math.floor(Math.log10(raw || 1))), m = raw / p; return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * p; };
  // a strip per mode: its frequency (up) over the records' start times, or against the environment channel (across)
  function plot(cv, t, modes, byEnv, v, G, hover) {
    if (!cv.isConnected) return;
    const dpr = v.dpr || window.devicePixelRatio || 1, W = cv.clientWidth || 300, H = cv.clientHeight || 210;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const ctx = cv.getContext('2d'), cs = getComputedStyle(v.root), ink = cs.getPropertyValue('--geo-ink').trim() || '#222', muted = cs.getPropertyValue('--geo-muted').trim() || '#888';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const recs = t.records, abs = !byEnv && recs.every(r => r.t != null), t0 = abs ? Math.min(...recs.map(r => r.t)) : 0;
    const xOf = r => byEnv ? r.env : abs ? (r.t - t0) / 1000 : r.s;
    const xs = recs.map(xOf).filter(Number.isFinite);
    if (!xs.length) { ctx.fillStyle = muted; ctx.font = '11px sans-serif'; ctx.fillText(G.tr(byEnv ? 'No record has a value of the environment channel' : 'No records'), 10, 20); return; }
    let x0 = Math.min(...xs), x1 = Math.max(...xs); if (!(x1 > x0)) { x0 -= 1; x1 += 1; } else { const m = 0.03 * (x1 - x0); x0 -= m; x1 += m; }
    const L = 52, R = 10, T = 6, B = 20, gap = 6, sh = (H - T - B - gap * (modes.length - 1)) / modes.length;
    const X = x => L + (x - x0) / (x1 - x0) * (W - L - R);
    ctx.font = '9px sans-serif'; ctx.lineWidth = 0.5;
    // the axis across: clock time (hours or days), seconds or hours from the start, or the environment channel
    const span = x1 - x0, hours = !abs && !byEnv && span > 7200, unitX = hours ? 3600 : 1;
    let step = niceStep(span / unitX) * unitX;
    if (abs) { const nice = [60, 300, 600, 1800, 3600, 7200, 10800, 21600, 43200, 86400, 172800, 604800]; step = nice.find(s => span / s <= 6) || 604800; }
    const lab = x => {
      if (byEnv) return fmt(+x.toPrecision(6)) + (t.env && t.env.unit ? ' ' + t.env.unit : '');
      if (!abs) return hours ? fmt(+(x / 3600).toPrecision(6)) + ' h' : fmt(+x.toPrecision(6)) + ' s';
      const d = new Date(t0 + x * 1000); return step >= 86400 ? `${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };
    // clock time: ticks on whole steps of local time (base: the local time of the first record in seconds)
    const base = abs ? t0 / 1000 - new Date(t0).getTimezoneOffset() * 60 : 0;
    const first = Math.ceil((base + x0) / step) * step - base;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = muted;
    for (let x = first, n = 0; x <= x1 && n < 40; x += step, n++) ctx.fillText(lab(x), X(x), H - B + 4);
    if (abs) { ctx.textAlign = 'left'; ctx.fillText(clock(t0 + x0 * 1000).slice(0, 10), 2, H - B + 4); }
    let near = null;
    const COLS = colours(v);
    modes.forEach((i, row) => {
      const top = T + row * (sh + gap), col = COLS[i % COLS.length];
      const pts = recs.map(r => ({ r, x: xOf(r), y: r.modes[i] ? r.modes[i].f : null })).filter(q => Number.isFinite(q.x) && Number.isFinite(q.y)).sort((a, b) => a.x - b.x);
      const ys = pts.map(q => q.y), ref = t.refs[i].f;
      let lo = ys.length ? Math.min(...ys) : ref, hi = ys.length ? Math.max(...ys) : ref;
      const minSpan = 0.004 * ref; if (hi - lo < minSpan) { const c = (hi + lo) / 2; lo = c - minSpan / 2; hi = c + minSpan / 2; } else { const m = 0.08 * (hi - lo); lo -= m; hi += m; }
      const Y = y => top + (hi - y) / (hi - lo) * sh;
      ctx.strokeStyle = muted; ctx.globalAlpha = 1; ctx.strokeRect(L, top, W - L - R, sh);
      ctx.save(); ctx.beginPath(); ctx.rect(L, top, W - L - R, sh); ctx.clip();
      ctx.globalAlpha = 0.25; for (let x = first, n = 0; x <= x1 && n < 40; x += step, n++) { ctx.beginPath(); ctx.moveTo(X(x), top); ctx.lineTo(X(x), top + sh); ctx.stroke(); }
      if (ref >= lo && ref <= hi) { ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(L, Y(ref)); ctx.lineTo(W - R, Y(ref)); ctx.stroke(); ctx.setLineDash([]); }
      ctx.globalAlpha = 1; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 0.8;
      if (!byEnv) { // a line between records next to each other where the mode was found in both
        const order = recs.map(r => ({ r, x: xOf(r) })).filter(q => Number.isFinite(q.x)).sort((a, b) => a.x - b.x);
        ctx.beginPath();
        for (let k = 1; k < order.length; k++) { const a = order[k - 1].r.modes[i], b = order[k].r.modes[i]; if (a && b) { ctx.moveTo(X(order[k - 1].x), Y(a.f)); ctx.lineTo(X(order[k].x), Y(b.f)); } }
        ctx.stroke();
      }
      const rad = pts.length > 400 ? 1.4 : 2.4;
      for (const q of pts) { ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), rad, 0, 2 * Math.PI); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = muted; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText(hi.toFixed(3), L - 3, top);
      ctx.textBaseline = 'bottom'; ctx.fillText(lo.toFixed(3), L - 3, top + sh);
      // the strip's name in the text colour, with a dot of the mode's colour
      const name = G.tr('Mode') + ' ' + (i + 1), nw = ctx.measureText(name).width;
      ctx.textBaseline = 'middle'; ctx.fillStyle = ink; ctx.fillText(name, L - 3, top + sh / 2);
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(L - 9 - nw, top + sh / 2, 2.8, 0, 2 * Math.PI); ctx.fill();
      if (hover) for (const q of pts) { const d = Math.hypot(X(q.x) - hover.x, Y(q.y) - hover.y); if (d < 9 && (!near || d < near.d)) near = { d, q, i, px: X(q.x), py: Y(q.y) }; }
    });
    if (near) {
      // two lines: the record (name, start, environment value), then the mode found in it
      const r = near.q.r, m = r.modes[near.i];
      const lines = [`${r.name ? r.name + ' · ' : ''}${startOf(r)}${r.env != null ? ' · ' + fmt(+r.env.toPrecision(4)) + (t.env && t.env.unit ? ' ' + t.env.unit : '') : ''}`,
        `${G.tr('Mode')} ${near.i + 1}: ${m.f.toFixed(3)} Hz · ${Number.isFinite(m.zeta) ? (m.zeta * 100).toFixed(2) : '–'} %` + (m.mac != null ? ` · MAC ${m.mac.toFixed(3)}` : '')];
      ctx.strokeStyle = ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(near.px, near.py, 4.5, 0, 2 * Math.PI); ctx.stroke();
      ctx.font = '10px sans-serif';
      const tw = Math.min(W - 4, Math.max(...lines.map(s => ctx.measureText(s).width)) + 8), bx = Math.max(2, Math.min(W - 2 - tw, near.px - tw / 2)), by = near.py > 36 ? near.py - 33 : near.py + 8;
      ctx.fillStyle = cs.getPropertyValue('--geo-bg').trim() || '#fff'; ctx.globalAlpha = 0.92; ctx.fillRect(bx, by, tw, 27); ctx.globalAlpha = 1;
      ctx.fillStyle = ink; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; lines.forEach((s, k) => ctx.fillText(s, bx + 4, by + 2 + 12 * k, tw - 8));
    }
  }

  /* ---------- windows, copy, Excel ---------- */
  async function makeWindows(w, G) {
    const t = G.P(w).track; if (!t || !t.records.length) throw new Error('No tracking results yet: press Track modes…');
    const env = t.env;
    const r = await dialog({ title: 'Windows of the tracks', intro: 'Signal windows that are not linked to the Geometry window: plot, overlay, measure and save them like other signals.', fields: [
      { key: 'freq', label: 'Frequency of each mode over time', type: 'check', value: true },
      { key: 'damp', label: 'Damping of each mode over time', type: 'check', value: false },
      ...(env ? [{ key: 'vs', label: 'Frequency of each mode against the environment channel', type: 'check', value: true },
        { key: 'env', label: 'The mean of the environment channel over time', type: 'check', value: false }] : [])], ok: 'Make' });
    if (!r) return;
    const recs = t.records, abs = recs.every(x => x.t != null), t0 = abs ? Math.min(...recs.map(x => x.t)) : null, xOf = x => abs ? (x.t - t0) / 1000 : x.s;
    const made = [];
    const series = (pick, title, yUnit, xPick, xUnit, dots) => {
      const pts = recs.map(x => [xPick(x), pick(x)]).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b)).sort((a, b) => a[0] - b[0]);
      if (!pts.length) return;
      const nw = APP.createWindow({ kind: '1d', title, source: { type: 'copy' }, data: { y: Float64Array.from(pts, q => q[1]), x: Float64Array.from(pts, q => q[0]), x0: 0, dx: 0, xUnit, yUnit,
        t0abs: xUnit === 's' && abs ? t0 : undefined, style: dots ? 'dots' : undefined } });
      if (!dots) nw.display.dots = true;
      if (xUnit === 's' && abs) nw.display.absTime = true;
      APP.requestRender(nw); made.push(nw);
    };
    t.refs.forEach((ref, i) => {
      const name = `Mode ${i + 1} (${ref.f.toFixed(3)} Hz)`;
      if (r.freq) series(x => x.modes[i] && x.modes[i].f, `${name}: frequency`, 'Hz', xOf, 's');
      if (r.damp) series(x => x.modes[i] && Number.isFinite(x.modes[i].zeta) ? x.modes[i].zeta * 100 : null, `${name}: damping`, '%', xOf, 's');
      if (env && r.vs) series(x => x.modes[i] && x.modes[i].f, `${name}: frequency against ${env.title}`, 'Hz', x => x.env, env.unit || '', true);
    });
    if (env && r.env) series(x => x.env, `${env.title}: mean per record`, env.unit || '', xOf, 's');
    toast(made.length ? `${made.length} window${made.length === 1 ? '' : 's'} made` : 'Nothing to show: no mode was found in any record', made.length ? undefined : 'err');
  }
  function recordRows(t) {
    const env = t.env;
    return [['Record', 'Start', 'Length (s)', ...(env ? [`${env.title}${env.unit ? ' (' + env.unit + ')' : ''}`] : []),
      ...t.refs.flatMap((r, i) => [`Mode ${i + 1} frequency (Hz)`, `Mode ${i + 1} damping (%)`, `Mode ${i + 1} MAC`]), 'Note'],
      ...t.records.map((x, k) => [x.name || k + 1, startOf(x), { v: x.len, fmt: '0.0' }, ...(env ? [{ v: x.env, fmt: '0.00' }] : []),
        ...t.refs.flatMap((_, i) => { const m = x.modes[i]; return [{ v: m ? m.f : null, fmt: '0.0000' }, { v: m && Number.isFinite(m.zeta) ? m.zeta * 100 : null, fmt: '0.00' }, { v: m ? m.mac : null, fmt: '0.000' }]; }),
        x.error || ''])];
  }
  async function copyRecords(w, G) {
    const t = G.P(w).track; if (!t || !t.records.length) throw new Error('No tracking results yet: press Track modes…');
    const txt = recordRows(t).map(r => r.map(c => { const x = c !== null && typeof c === 'object' ? c.v : c; return x == null ? '' : typeof x === 'number' ? String(+x.toPrecision(8)) : x; }).join('\t')).join('\r\n');
    await navigator.clipboard.writeText(txt); toast('Table of the records copied: paste it into Excel or Word');
  }
  function exportExcel(w, G) {
    const p = G.P(w), t = p.track; if (!t || !t.records.length) throw new Error('No tracking results yet: press Track modes…');
    const sum = TM.summary(t.records, t.refs.length), env = t.env, unit = env && env.unit ? env.unit : 'unit', o = t.ssi || {};
    const book = [
      { name: 'Records', rows: recordRows(t), widths: [22, 20, 11, ...(env ? [18] : []), ...t.refs.flatMap(() => [22, 21, 13]), 40] },
      { name: 'Summary', widths: [7, 22, 8, 9, 20, 22, 14, 14, 18, 26, ...(env ? [24, 16, 14] : [])], rows: [
        ['Mode', 'Frequency in the Modes tab (Hz)', 'Found', 'Records', 'Mean frequency (Hz)', 'Standard deviation (Hz)', 'Smallest (Hz)', 'Largest (Hz)', 'Mean damping (%)', 'Standard deviation of damping (%)',
          ...(env ? [`Frequency change (Hz per ${unit})`, 'Frequency at 0 (Hz)', 'Correlation r'] : [])],
        ...sum.map((s, i) => [i + 1, { v: t.refs[i].f, fmt: '0.000' }, s.found, s.of, { v: s.f, fmt: '0.0000' }, { v: s.f == null ? null : s.fSd, fmt: '0.0000' }, { v: s.fMin, fmt: '0.0000' }, { v: s.fMax, fmt: '0.0000' },
          { v: s.zeta == null ? null : s.zeta * 100, fmt: '0.00' }, { v: s.zeta == null ? null : s.zetaSd * 100, fmt: '0.00' },
          ...(env ? [{ v: s.fit ? s.fit.b : null, fmt: '0.00000' }, { v: s.fit ? s.fit.a : null, fmt: '0.0000' }, { v: s.fit ? s.fit.r : null, fmt: '0.000' }] : [])])] },
      { name: 'Info', header: 0, widths: [34, 70], rows: [
        [{ v: 'Mode tracking: ' + w.title, bold: true }], [],
        ['Tracked', new Date(t.at).toLocaleString()], ['Exported', new Date().toLocaleString()],
        ['Records', t.source === 'segments' ? `${t.records.length} segments of ${t.seg} s, one starting every ${t.step} s` : `${t.records.length} record files` + (t.folder ? ' in ' + t.folder : '') + (t.pattern ? ` (${t.pattern})` : '')],
        ...(t.stopped ? [['Stopped', `after ${t.records.length} of ${t.of} records`]] : []),
        ['Record start', t.records.every(x => x.t != null) ? (t.source === 'files' ? 'the start time stored in the file, or the time the file was last changed less its length' : 'clock time of the recording') : 'seconds from the start of the recording'],
        ...(p.dofs.length && t.setup ? [['Setup', t.setup]] : []), ['Channels', t.channels],
        ['Method', 'covariance-driven stochastic subspace identification (SSI-COV) on each record'],
        ['Frequency range (Hz)', `${t.range[0]} to ${t.range[1]}`],
        ['Model orders', `2 to ${o.maxOrder}, in steps of 2`], ['Block rows', o.blockRows ? o.blockRows : 'automatic: the correlations span 3 periods of the lowest mode'],
        ['Reference channels', o.refs === 'ref' ? 'the reference DOFs' : 'all channels'],
        ['Stable pole', `frequency within ${o.df} %, damping within ${o.dz} %, shape MAC ≥ ${o.mac}, against the next lower order`],
        ['A mode of a record', `stable poles at ${o.minOrders || '30 % of the'} orders or more`],
        ['Pairing', `with the modes of the Modes tab: frequency within ${t.df} % of the mode's, shape MAC ≥ ${t.mac}; the pairs with the highest MAC first, each mode of a record once`],
        ...(env ? [['Environment channel', `${env.title}: its mean over each record`], ['Frequency change', 'the straight line through the records by least squares; r: the correlation coefficient']] : []),
        [], [{ v: 'The modes followed (Modes tab)', bold: true }], ...t.refs.map((r, i) => [`Mode ${i + 1}`, `${r.f} Hz` + (r.zeta != null ? `, damping ${(r.zeta * 100).toFixed(2)} %` : '')])] }];
    download(UI.safeName(w.title) + ' tracking.xlsx', root.FORMATS.xlsx(book));
  }

  // for the report (report.js): the strips of all modes on its stage, over time or against the environment channel
  const drawTracks = (t, st, byEnv, tr) => plot(st.canvas, t, t.refs.map((_, i) => i), byEnv, { root: st.root, dpr: st.dpr, light: true }, { tr });

  root.GEO_TRACK = { pane, drawTracks, startOf, clock };
})(window);
