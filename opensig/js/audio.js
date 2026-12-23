/* OpenSig audio analyzer (Signal tools ▸ Audio analyzer…, and the big icon beside Cable tension): what audio files
   really hold. One row per file, of single files or of a whole folder: is a FLAC or WAV file made from an MP3 or AAC,
   how many of its bits are used, is it undamaged (the checksums inside a FLAC file), its loudness, true peak, dynamic
   range and clipping. For the file chosen: what was found and what it means, the values, the tags, the spectrogram and
   the spectrum with the cutoff. The files are read here (flac.js, audiomath.js); MP3, AAC, Ogg and the like are decoded
   by the browser. The files are only read, never changed.
   The results are kept in the window's settings, so a saved workspace has them; the spectrograms are not. */
(function (root) {
  'use strict';
  const { APP, UI, OPS, FORMATS, PLOT, HOST } = root, AM = root.AUDIOMATH, FLAC = root.FLAC;
  const S = APP.S, { h, toast, download, guard } = UI;
  const views = new WeakMap(), P = w => w.op.params, alive = w => S.wins.get(w.id) === w;
  const EXT = ['flac', 'wav', 'wave', ...FORMATS.AUDIO_EXT.filter(e => e !== 'flac' && e !== 'webm')], MOST = 5000, KEEP = 400; // KEEP: spectrograms in memory
  const isAudio = name => EXT.includes((/\.([^.\\/]+)$/.exec(name) || [])[1]?.toLowerCase());
  const btn = (label, title, run) => { const b = h('button', { class: 'geo-btn', title }, label); b.onclick = e => guard(run)(e); return b; };
  const dec = (v, d = 1) => v == null || !Number.isFinite(v) ? '–' : (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d);
  const kHz = f => f == null ? '–' : String(+(f / 1000).toFixed(1));
  const clock = s => { const t = Math.round(s), m = Math.floor(t / 60); return m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` : `${m}:${String(t % 60).padStart(2, '0')}`; };
  const moment = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  /* ---------- what the findings say ---------- */
  const MARK = { bad: '✕', note: '!', ok: '✓' };
  const SAY = {
    damaged: c => ['Damaged', [c.bad ? `Blocks that cannot be read: ${c.bad}` : 'The file ends early', c.missing ? `Missing sound: ${dec(c.missing, 2)} s` : ''].filter(Boolean).join(' · ')],
    sum: c => c.state === 'ok' ? ['Undamaged', 'The samples are exactly those that were encoded: their checksum (MD5) is the one stored in the file.'] : ['Checksum differs', 'The samples are not those that were encoded: their checksum (MD5) is not the one stored in the file.'],
    nosum: () => ['No checksum stored', 'The encoder stored no checksum of the samples. Each block has its own small one, checked while reading.'],
    lossy: c => [`Cut off at ${kHz(c.f)} kHz`, 'Above this frequency there is next to nothing. MP3 and AAC encoders leave such an edge, so the file was probably made from a lossy one.'],
    maybe: c => [`Cut off at ${kHz(c.f)} kHz`, 'MP3 and AAC encoders at high bit rates cut here, but so do some converters. This alone does not tell.'],
    upsampled: c => [`Cut off at ${kHz(c.f)} kHz`, 'Above this frequency there is next to nothing: probably a recording of 44.1 or 48 kHz converted to the higher sample rate.'],
    shelf: c => ['Often cut off at 16 kHz', `In ${dec(c.part * 100, 0)} % of the moments the sound stops at 16 kHz, as MP3 encoders without a filter leave it. Possibly made from an MP3.`],
    edge: c => ['No cutoff', `No sharp edge in the spectrum; sound up to ${kHz(c.f)} kHz. A lossy file of a high bit rate can look like this too.`],
    format: c => [`Lossy format (${c.format})`, 'This format leaves out what is hard to hear. There is nothing stored in it to check the samples against.'],
    padded: c => [`Only ${c.used} of ${c.bits} bits used`, `The lowest ${c.bits - c.used} bits of every sample are zero: the file was filled up from ${c.used} bits.`],
    clipped: c => [`Clipped places: ${c.n}`, 'Peaks cut off at the largest value: 3 equal samples or more in a row.'],
    over: c => [`True peak above full scale: +${dec(c.v)} dB`, 'The signal passes full scale between the samples. It can distort when it is played, converted or encoded.'],
    mono: () => ['All channels are the same', 'A mono recording, stored more than once.'],
    silent: () => ['Silent', 'All samples are zero.']
  };
  const checksOf = e => e.r ? AM.checks(e.info, e.r) : [], stateOf = e => e.err ? 'bad' : e.r ? (checksOf(e)[0] || { state: 'ok' }).state : '';
  function verdict(e) { // for the table: the worst finding
    if (e.err) return 'Not readable'; if (!e.r) return e.now ? 'Analysing…' : 'Waiting';
    const c = checksOf(e)[0]; if (!c || c.state === 'ok') return 'Nothing suspicious';
    return c.key === 'lossy' ? `Probably lossy source, cut off at ${kHz(c.f)} kHz` : c.key === 'upsampled' ? `Probably upsampled, cut off at ${kHz(c.f)} kHz` : c.key === 'shelf' ? 'Possibly from an MP3' : SAY[c.key](c)[0];
  }

  /* ---------- reading and measuring ---------- */
  const chan = new MessageChannel(), waiting = []; chan.port1.onmessage = () => waiting.shift()(); // not a timer: those run once a second in a minimised window
  const tick = () => new Promise(go => { waiting.push(go); chan.port2.postMessage(0); });
  async function source(file) {
    const buf = await file.arrayBuffer(), u8 = new Uint8Array(buf); let kind = AM.sniff(u8); const base = { size: u8.length };
    if (!u8.length) throw new Error('The file is empty');
    if (kind === 'FLAC') { const q = FLAC.parse(u8); return { info: Object.assign(base, { format: kind, fs: q.fs, channels: q.channels, bits: q.bits, total: q.total, md5: q.md5, vendor: q.vendor, tags: q.tags }), src: { whole: true, blocks: FLAC.frames(u8, q) } }; }
    if (kind === 'WAV') { const q = AM.wav(u8); return { info: Object.assign(base, { format: kind, fs: q.fs, channels: q.channels, bits: q.bits, valid: q.valid, float: q.float || undefined, total: q.total }), src: { whole: !q.float, blocks: AM.wavBlocks(u8, q) } }; }
    if (kind === 'M4A') kind = AM.mp4Codec(u8);
    const rate = FORMATS.sniffRate(u8.subarray(0, 200000)); let sig;
    try { sig = await FORMATS.decodeAudio(buf, file.name); } catch (e) { throw new Error(kind ? `This ${kind} file cannot be decoded here` : 'Not an audio file, or one that cannot be decoded here'); }
    return { info: Object.assign(base, { format: kind || 'Audio', fs: 1 / sig[0].dx, guess: rate ? undefined : true, channels: sig.length, bits: null, total: sig[0].y.length }), src: { whole: false, blocks: AM.pieces(sig.map(s => s.y)) } };
  }
  const round = (v, d) => v == null ? null : +v.toFixed(d);
  // the result as it is kept: small enough for a workspace; and the spectrogram as a picture of bytes (−140 … 0 dB)
  function compact(r) {
    return Object.assign({}, r, { cols: undefined, errors: r.errors.slice(0, 50), clipped: r.clipped.slice(0, 200), level: r.level && Array.from(r.level, v => round(v, 1)) });
  }
  function picture(r) {
    const n = r.cols.length, W = Math.min(n, 500), H = AM.ROWS, img = new Uint8Array(W * H);
    for (let x = 0; x < W; x++) for (let k = Math.floor(x * n / W); k < Math.floor((x + 1) * n / W); k++) for (let y = 0; y < H; y++) { const v = Math.max(0, Math.min(255, Math.round((r.cols[k][y] + 140) / 140 * 255))); if (v > img[x * H + y]) img[x * H + y] = v; }
    return { W, H, img };
  }
  async function measure(w, v, e, file) {
    const { info, src } = await source(file); e.info = info;
    const g = AM.analyse(Object.assign({}, info, src)); let since = performance.now();
    for (;;) {
      const q = g.next();
      if (q.done) { e.r = compact(q.value); v.pics.delete(e.id); if (q.value.cols.length) v.pics.set(e.id, picture(q.value)); if (v.pics.size > KEEP) v.pics.delete(v.pics.keys().next().value); return; }
      if (performance.now() - since > 40) { v.part = q.value; tell(w, v); await tick(); since = performance.now(); if (v.stop || !alive(w)) return; }
    }
  }
  async function work(w, v) {
    if (v.busy) return; v.busy = true; v.stop = false; bar(w, v);
    try {
      while (v.queue.length && alive(w) && !v.stop) {
        const e = v.queue.shift(); if (!P(w).files.includes(e)) continue;
        e.now = true; v.part = 0; tell(w, v); render(w, v); await tick();
        try { await measure(w, v, e, await v.src.get(e.id)()); } catch (err) { e.err = err.message || String(err); }
        delete e.now; if (e.r || e.err) { v.done++; if (P(w).sel == null) P(w).sel = e.id; }
      }
    } finally {
      const rest = P(w).files.filter(e => !e.r && !e.err); // stopped: what was not analysed goes again
      if (rest.length) { P(w).files = P(w).files.filter(e => e.r || e.err); v.queue = []; }
      v.busy = false; v.todo = v.done = 0; if (alive(w)) { bar(w, v); render(w, v); APP.emit(); }
    }
  }
  // list: [{name, dir, path, get: () => file}]
  function add(w, v, list) {
    const p = P(w), good = list.filter(f => isAudio(f.name)); if (!good.length) throw new Error(list.length ? 'No audio files among them' : 'No audio files found');
    const room = MOST - p.files.length; if (good.length > room) throw new Error(`${good.length} audio files; a window holds at most ${MOST}`);
    for (const f of good) {
      const e = { id: ++p.last, name: f.name, dir: f.dir || '', path: f.path || undefined }; p.files.push(e); v.src.set(e.id, f.get); v.queue.push(e);
    }
    v.todo += good.length; render(w, v); APP.emit(); return work(w, v);
  }
  const fromPath = (path, top) => { const cut = Math.max(path.lastIndexOf('\\'), path.lastIndexOf('/')); return { name: path.slice(cut + 1), dir: top ? path.slice(top.length, cut).replace(/^[\\/]/, '') : '', path, get: () => HOST.fileAt(path) }; };
  const fromFile = f => ({ name: f.name, dir: (f.webkitRelativePath || '').split('/').slice(1, -1).join('/'), path: f.path, get: async () => f });
  const choose = more => new Promise(res => { const i = h('input', Object.assign({ type: 'file', multiple: true }, more)); i.onchange = () => res([...i.files].map(fromFile)); i.addEventListener('cancel', () => res(null)); i.click(); });
  async function pickFiles(w, v) {
    const pats = EXT.map(e => '*.' + e).join(';'), list = HOST.available ? (await HOST.openFiles(`${root.I18N.t('Audio files')}|${pats}|${root.I18N.t('All files')}|*.*`, true, true) || []).map(f => fromPath(f.path)) : await choose({ accept: EXT.map(e => '.' + e).join(',') });
    if (list && list.length) await add(w, v, list);
  }
  async function pickFolder(w, v) {
    let list;
    if (HOST.available) { const top = await HOST.pickFolder(root.I18N.t('Folder of audio files')); if (!top) return; v.info.textContent = 'Looking for audio files…'; try { list = (await HOST.listFiles(top, '*.*', true)).filter(isAudio).map(p => fromPath(p, top)); } finally { tell(w, v); } }
    else { list = await choose({ webkitdirectory: true }); if (!list) return; }
    list.sort((a, b) => a.dir.localeCompare(b.dir, undefined, { numeric: true }) || a.name.localeCompare(b.name, undefined, { numeric: true }));
    await add(w, v, list);
  }
  // dropped files and folders, with what is in the folders
  async function dropped(dt) {
    const out = [], entries = [...dt.items].map(i => i.webkitGetAsEntry && i.webkitGetAsEntry()).filter(Boolean), plain = [...dt.files].map(fromFile);
    if (!entries.some(e => e.isDirectory)) return plain;
    const walk = async (e, dir) => {
      if (e.isFile) { out.push({ name: e.name, dir, get: () => new Promise((ok, no) => e.file(ok, no)) }); return; }
      const reader = e.createReader(); for (;;) { const part = await new Promise((ok, no) => reader.readEntries(ok, no)); if (!part.length) break; for (const x of part.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))) await walk(x, dir ? dir + '/' + e.name : e.name); }
    };
    for (const e of entries) await walk(e, ''); return out;
  }

  /* ---------- the window ---------- */
  OPS.audio = { label: () => 'Audio analyzer', kind: 'display', input: 'full', multi: true, compute: w => ({ dom: viewOf(w).root, note: '' }) };
  function viewOf(w) {
    let v = views.get(w); if (v) return v;
    const p = w.op.params = Object.assign({ files: [], sel: null, sort: null, last: 0 }, w.op.params || {}); p.files = p.files.filter(e => e.r || e.err); // a workspace saved half-way
    v = { src: new Map(), pics: new Map(), queue: [], todo: 0, done: 0, part: 0 };
    p.files.forEach(e => { if (e.path && HOST.available) v.src.set(e.id, () => HOST.fileAt(e.path)); });
    v.info = h('span', { class: 'cab-info', role: 'status' }); v.bar = h('div', { class: 'geo-bar' }); v.body = h('div', { class: 'noi-body' }); v.root = h('div', { class: 'geo cab noi aud' }, v.bar, v.body);
    v.root.addEventListener('dragover', e => { e.preventDefault(); e.stopPropagation(); v.root.classList.add('drop'); }); v.root.addEventListener('dragleave', e => { if (!v.root.contains(e.relatedTarget)) v.root.classList.remove('drop'); });
    v.root.addEventListener('drop', guard(async e => { e.preventDefault(); e.stopPropagation(); v.root.classList.remove('drop'); S.desktop.classList.remove('drop'); await add(w, v, await dropped(e.dataTransfer)); }));
    const theme = new MutationObserver(() => render(w, v)); for (const el of [document.documentElement, document.body]) theme.observe(el, { attributes: true, attributeFilter: ['data-dark'] });
    const prev = w.onClose; w.onClose = () => { v.stop = true; v.queue = []; theme.disconnect(); if (prev) prev(); };
    views.set(w, v); bar(w, v); render(w, v); return v;
  }
  const chosen = w => P(w).files.find(e => e.id === P(w).sel);
  function bar(w, v) {
    v.bar.replaceChildren(btn('Files…', 'Open audio files: FLAC, WAV, MP3, AAC, Ogg and more', () => pickFiles(w, v)), btn('Folder…', 'Analyse all audio files of a folder and of the folders inside it', () => pickFolder(w, v)),
      ...(v.busy ? [btn('Stop', 'Stop here and keep what is done', () => { v.stop = true; })] : []),
      ...(P(w).files.length ? [btn('Open as signals', 'Open the chosen file in signal windows, one per channel', () => openSignals(w, v)), btn('Copy', 'Copy the table of the files (tab-separated, for Excel or Word)', () => copy(w)), btn('Excel…', 'Save the files and the places found as an Excel workbook (.xlsx)', () => excel(w))] : []),
      ...(P(w).files.length && !v.busy ? [btn('Clear', 'Take all files out of this window', () => { Object.assign(P(w), { files: [], sel: null }); v.pics.clear(); v.src.clear(); bar(w, v); render(w, v); APP.emit(); })] : []), v.info);
    tell(w, v);
  }
  function tell(w, v) {
    const fs = P(w).files, n = s => fs.filter(e => stateOf(e) === s).length;
    v.info.textContent = v.busy ? `Analysing ${Math.min(v.todo, v.done + 1)} of ${v.todo}: ${Math.round(v.part * 100)} %` : !fs.length ? '' : `${plural(fs.length, 'file', 'files')} · ${n('bad')} suspicious or damaged · ${n('note')} with a remark`;
  }
  const HEAD = [['File', '', e => (e.dir + '/' + e.name).toLowerCase()], ['Finding', 'The most serious thing found; the details are below', e => ({ bad: 0, note: 1, ok: 2 })[stateOf(e)] + verdict(e)], ['Format', '', e => e.info && e.info.format], ['kHz', 'Sample rate', e => e.info && e.info.fs],
    ['Bits', 'Bits per sample; in brackets those really used', e => e.info && e.info.bits], ['Length', 'Minutes and seconds', e => e.r && e.r.seconds], ['Up to (kHz)', 'The highest frequency with sound in the loud passages', e => e.r && e.r.reach], ['LUFS', 'Integrated loudness after ITU-R BS.1770 and EBU R 128', e => e.r && e.r.loudness.integrated],
    ['dBTP', 'True peak: the largest value, also between the samples', e => e.r && e.r.truePeak], ['DR', 'Dynamic range: from the loudest passages to the peaks, in dB', e => e.r && e.r.dr]];
  const bitsText = e => { const i = e.info; return !i || !i.bits ? '–' : i.float ? `${i.bits} float` : e.r && e.r.bitsUsed && e.r.bitsUsed < i.bits ? `${i.bits} (${e.r.bitsUsed})` : String(i.bits); };
  const cells = e => e.r ? [e.info.format, e.info.guess ? '–' : kHz(e.info.fs), bitsText(e), clock(e.r.seconds), e.r.reach ? kHz(e.r.reach) : '–', dec(e.r.loudness.integrated), dec(e.r.truePeak), dec(e.r.dr, 0)] : Array(8).fill('');
  function ordered(w) {
    const p = P(w), fs = [...p.files]; if (!p.sort) return fs; const key = HEAD[p.sort.k][2], s = p.sort.down ? -1 : 1;
    return fs.map(e => [key(e), e]).sort(([a], [b]) => a == null || a === '' ? (b == null || b === '' ? 0 : 1) : b == null || b === '' ? -1 : s * (typeof a === 'string' ? String(a).localeCompare(String(b), undefined, { numeric: true }) : a - b)).map(x => x[1]);
  }
  const state = s => h('span', { class: 'aud-mark ' + s, 'aria-hidden': 'true' }, MARK[s] || '');
  function table(w, v) {
    const p = P(w), head = HEAD.map(([t, title], k) => {
      const on = p.sort && p.sort.k === k, b = h('button', { class: 'aud-sort', title: title || 'Sort' }, t, on ? h('span', { 'aria-hidden': 'true' }, p.sort.down ? ' ▾' : ' ▴') : '');
      b.onclick = () => { p.sort = !on ? { k, down: false } : p.sort.down ? null : { k, down: true }; render(w, v); const again = v.body.querySelectorAll('.aud-sort')[k]; if (again) again.focus(); APP.emit(); };
      return h('th', on ? { 'aria-sort': p.sort.down ? 'descending' : 'ascending' } : {}, b);
    });
    const rows = ordered(w).map(e => {
      const row = h('tr', { class: e.id === p.sel ? 'sel' : '', tabindex: '0' }, h('td', { 'data-notr': '', title: e.path || (e.dir ? e.dir + '/' : '') + e.name }, e.dir ? h('span', { class: 'aud-dir' }, e.dir.replace(/\\/g, '/') + '/') : '', e.name), h('td', {}, state(stateOf(e)), h('span', {}, verdict(e))), ...cells(e).map(t => h('td', { 'data-notr': '' }, t)));
      const go = () => { p.sel = e.id; const at = [...row.parentNode.children].indexOf(row); render(w, v); const again = v.body.querySelectorAll('.aud-files tbody tr')[at]; if (again) again.focus({ preventScroll: true }); APP.emit(); };
      row.onclick = guard(go); row.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ev.stopPropagation(); go(); }
        else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { const next = ev.key === 'ArrowDown' ? row.nextElementSibling : row.previousElementSibling; if (next) { ev.preventDefault(); ev.stopPropagation(); next.click(); } }
      });
      return row;
    });
    return h('table', { class: 'cab-tab noi-sum' }, h('thead', {}, h('tr', {}, ...head)), h('tbody', {}, ...rows));
  }
  function render(w, v) {
    const p = P(w); tell(w, v);
    if (!p.files.length) {
      v.body.replaceChildren(h('div', { class: 'aud-start' }, h('h3', {}, 'What is really in an audio file?'), h('p', {}, 'Open audio files or a whole folder, or drop them here.'), h('div', { class: 'aud-pick' }, btn('Files…', '', () => pickFiles(w, v)), btn('Folder…', '', () => pickFolder(w, v))),
        h('ul', {}, ...['Is a FLAC or WAV file really lossless, or made from an MP3 or AAC?', 'Does a 24-bit file use its 24 bits?', 'Is a FLAC file undamaged?', 'Loudness, true peak, dynamic range and clipping'].map(t => h('li', {}, t))), h('p', { class: 'geo-hint' }, 'The files stay on this computer and are not changed.')));
      return;
    }
    const top = v.body.scrollTop, box = v.body.querySelector('.aud-files'), side = box ? box.scrollTop : 0, files = h('div', { class: 'noi-scroll aud-files' }, table(w, v)), left = h('div', { class: 'noi-left' }), right = h('div', { class: 'noi-right' }), e = chosen(w);
    v.body.replaceChildren(files, h('div', { class: 'noi-cols' }, left, right));
    if (e) {
      left.append(h('h3', { class: 'noi-name', 'data-notr': '' }, e.name));
      if (e.err) left.append(h('div', { class: 'cab-empty' }, e.err));
      else if (e.r) { left.append(findings(e), values(e), ...places(e), ...tags(e)); right.append(...plots(w, v, e)); }
    }
    v.body.scrollTop = top; files.scrollTop = side;
  }
  function findings(e) { return h('ul', { class: 'aud-list' }, ...checksOf(e).map(c => { const [t, why] = SAY[c.key](c); return h('li', {}, state(c.state), h('div', {}, h('b', {}, t), h('p', {}, why))); })); }
  function values(e) {
    const { info: i, r } = e, L = r.loudness, row = (k, t) => h('tr', {}, h('th', { scope: 'row' }, k), h('td', {}, t)), size = i.size < 1e6 ? `${dec(i.size / 1e3, 0)} kB` : `${dec(i.size / 1e6)} MB`, raw = i.bits && r.samples * i.channels * i.bits / 8, unit = (v, u, d) => v == null ? '–' : `${dec(v, d)} ${u}`;
    return h('table', { class: 'noi-val' }, h('tbody', {},
      row('Channels', i.channels === 1 ? 'mono' : i.channels === 2 ? 'stereo' : String(i.channels)), ...(r.correlation != null ? [row('Correlation', dec(r.correlation, 2))] : []),
      row('Size', `${size} · ${dec(i.size * 8 / r.seconds / 1000, 0)} kbit/s` + (raw && i.format === 'FLAC' ? ` · ${dec(i.size / raw * 100, 0)} % of the unpacked size` : '')),
      row('Loudness', `${unit(L.integrated, 'LUFS')} · ${L.range == null ? 'too short for a range' : `range ${dec(L.range)} LU`}`), row('Loudest', `${unit(L.momentary, 'LUFS')} in 0.4 s · ${unit(L.shortTerm, 'LUFS')} in 3 s`),
      row('Peak', `${unit(r.peak, 'dBFS')} · true peak ${unit(r.truePeak, 'dBTP')}`), row('RMS', unit(r.rms, 'dBFS')), row('DC offset', r.offset.map(v => `${dec(v * 100, 3)} %`).join(' / ')),
      ...(i.vendor ? [row('Encoder', h('span', { 'data-notr': '' }, i.vendor))] : [])));
  }
  function places(e) {
    const all = [...e.r.errors.map(x => [x.t, 'Damaged block']), ...e.r.clipped.map(x => [x.i / e.info.fs, 'Clipping'])].sort((a, b) => a[0] - b[0]), n = e.r.bad + e.r.clips; if (!all.length) return [];
    // places less than half a second after the one before belong to it
    const by = k => all.filter(x => x[1] === k).filter((x, i, a) => !i || x[0] - a[i - 1][0] > 0.5).map(x => moment(x[0])), line = (k, count) => { const every = by(k), t = every.slice(0, 12); return t.length ? [h('p', { class: 'aud-at' }, h('b', {}, k === 'Clipping' ? 'Clipping at' : 'Damaged block at'), h('span', { 'data-notr': '' }, ' ' + t.join(', ') + (every.length > t.length || count > all.filter(x => x[1] === k).length ? ' …' : '')))] : []; };
    return [...line('Damaged block', e.r.bad), ...line('Clipping', e.r.clips)];
  }
  function tags(e) {
    const t = Object.entries(e.info.tags || {}).filter(([k, v]) => v && v.length < 400 && !/PICTURE|CUESHEET/.test(k)).slice(0, 30); if (!t.length) return [];
    return [h('details', { class: 'aud-tags' }, h('summary', {}, 'Tags'), h('table', { class: 'noi-val', 'data-notr': '' }, h('tbody', {}, ...t.map(([k, x]) => h('tr', {}, h('th', { scope: 'row' }, k), h('td', {}, x))))))];
  }

  /* ---------- plots ---------- */
  const LIGHT = { trace: '#06c', cut: '#c00' }, DARK = { trace: '#5aa9ff', cut: '#ff6b6b' }, L = 46, R = 10, T = 8, B = 18;
  function canvas(label, height, draw) {
    const cv = h('canvas', { class: 'geo-svd', role: 'img', 'aria-label': label }); cv.style.height = height + 'px'; cv.style.cursor = 'default';
    cv.redraw = () => {
      const dpr = root.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; if (!cv.isConnected || W < 60) return;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const x = cv.getContext('2d'), cs = getComputedStyle(cv); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.font = '10px sans-serif';
      draw({ x, W, H, w: W - L - R, h: H - T - B, muted: cs.getPropertyValue('--geo-muted').trim() || '#888', col: cv.closest('[data-dark]') ? DARK : LIGHT });
    };
    new ResizeObserver(() => cv.redraw()).observe(cv); return cv;
  }
  const step = (span, n) => { const r = span / n, p = 10 ** Math.floor(Math.log10(r || 1)), m = r / p; return (m > 5 ? 10 : m > 2 ? 5 : m > 1 ? 2 : 1) * p; };
  const edgeOf = e => e.r.edge ? e.r.edge.f : checksOf(e).some(c => c.key === 'shelf') ? 16000 : null;
  function plots(w, v, e) {
    const out = [], pic = v.pics.get(e.id), f = edgeOf(e), cut = kHz(f);
    if (pic) out.push(canvas('Spectrogram: frequency over time', 210, c => drawPicture(c, e, pic, f)));
    else if (e.r.level) out.push(h('p', { class: 'geo-hint' }, 'The spectrogram is not kept with the results.', ' ', ...(v.src.has(e.id) ? [btn('Analyse again', 'Read this file again', () => { delete e.r; delete e.err; v.queue.push(e); v.todo++; return work(w, v); })] : [])));
    if (e.r.level) out.push(canvas('Spectrum of the loud passages', 150, c => drawLevel(c, e, f)));
    if (out.length) out.push(h('p', { class: 'geo-hint' }, pic ? 'Top: frequency (kHz) over time. Bottom: the level in the loud passages (dB) over the frequency.' : 'The level in the loud passages (dB) over the frequency (kHz).', ...(f ? [' ', `The dashed line is the cutoff at ${cut} kHz.`] : [])));
    return out;
  }
  function drawPicture({ x, W, H, w, h: hh, muted, col }, e, pic, f) {
    const top = e.info.fs / 2, img = document.createElement('canvas'); img.width = pic.W; img.height = pic.H; const g = img.getContext('2d'), d = g.createImageData(pic.W, pic.H), lut = PLOT.lut('Hot');
    for (let c = 0; c < pic.W; c++) for (let r = 0; r < pic.H; r++) { const q = Math.max(0, Math.min(255, Math.round((pic.img[c * pic.H + r] - 40) * 1.45))), o = ((pic.H - 1 - r) * pic.W + c) * 4; d.data[o] = lut[q * 3]; d.data[o + 1] = lut[q * 3 + 1]; d.data[o + 2] = lut[q * 3 + 2]; d.data[o + 3] = 255; }
    g.putImageData(d, 0, 0); x.imageSmoothingEnabled = pic.W > w; x.drawImage(img, L, T, w, hh);
    x.strokeStyle = muted; x.lineWidth = 0.5; x.strokeRect(L, T, w, hh); x.fillStyle = muted; x.textBaseline = 'middle'; x.textAlign = 'right';
    const sf = step(top / 1000, 5); for (let k = 0; k <= top / 1000; k += sf) x.fillText(String(+k.toFixed(3)), L - 5, T + hh * (1 - k * 1000 / top));
    const dur = e.r.seconds, st = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1800, 3600].find(q => dur / q <= 8) || 7200; x.textBaseline = 'top'; x.textAlign = 'center'; for (let t = 0; t <= dur; t += st) x.fillText(clock(t), Math.max(L + 8, Math.min(W - 14, L + w * t / dur)), H - B + 4);
    if (f) { const y = T + hh * (1 - f / top); x.lineWidth = 3; x.strokeStyle = 'rgba(0,0,0,.6)'; x.beginPath(); x.moveTo(L, y); x.lineTo(L + w, y); x.stroke(); x.lineWidth = 1.2; x.strokeStyle = '#fff'; x.setLineDash([6, 4]); x.stroke(); x.setLineDash([]); }
  }
  function drawLevel({ x, W, H, w, h: hh, muted, col }, e, f) {
    const y = e.r.level, top = e.info.fs / 2, hi = Math.ceil((y.reduce((a, b) => Math.max(a, b), -200) + 5) / 10) * 10, lo = Math.max(-140, Math.floor((y.reduce((a, b) => Math.min(a, b), 0) - 5) / 10) * 10), X = q => L + w * q / top, Y = q => T + hh * (hi - Math.max(lo, q)) / (hi - lo);
    x.strokeStyle = muted; x.lineWidth = 0.5; x.strokeRect(L, T, w, hh); x.fillStyle = muted; x.textAlign = 'right'; x.textBaseline = 'middle'; const s = step(hi - lo, 5); for (let q = Math.ceil(lo / s) * s; q <= hi; q += s) { x.fillText(String(q), L - 5, Y(q)); x.globalAlpha = 0.3; x.beginPath(); x.moveTo(L, Y(q)); x.lineTo(L + w, Y(q)); x.stroke(); x.globalAlpha = 1; }
    x.textAlign = 'center'; x.textBaseline = 'top'; const sf = step(top / 1000, 8); for (let k = 0; k <= top / 1000; k += sf) x.fillText(String(+k.toFixed(3)), Math.min(W - 8, X(k * 1000)), H - B + 4);
    x.strokeStyle = col.trace; x.lineWidth = 1.4; x.beginPath(); y.forEach((q, k) => { const a = X((k + 0.5) * top / y.length); if (k) x.lineTo(a, Y(q)); else x.moveTo(a, Y(q)); }); x.stroke();
    if (f) { x.strokeStyle = col.cut; x.lineWidth = 1.2; x.setLineDash([6, 4]); x.beginPath(); x.moveTo(X(f), T); x.lineTo(X(f), T + hh); x.stroke(); x.setLineDash([]); }
  }

  /* ---------- out of the window ---------- */
  async function openSignals(w, v) {
    const e = chosen(w); if (!e) throw new Error('Choose a file in the table first'); const get = v.src.get(e.id); if (!get) throw new Error('The file itself is not kept in the workspace. Open it again with Files…');
    await UI.openFile(await get());
  }
  const TABLE = ['File', 'Folder', 'Finding', 'Format', 'Sample rate (Hz)', 'Bits', 'Bits used', 'Channels', 'Length (s)', 'Size (bytes)', 'Sound up to (Hz)', 'Cutoff (Hz)', 'Loudness (LUFS)', 'Loudness range (LU)', 'Max. momentary (LUFS)', 'Max. short-term (LUFS)', 'True peak (dBTP)', 'Peak (dBFS)', 'RMS (dBFS)', 'DR (dB)', 'Clipped places', 'Damaged blocks', 'Checksum (MD5)'];
  function rowsOf(w) {
    const fs = ordered(w).filter(e => e.r || e.err); if (!fs.length) throw new Error('No file has been analysed yet');
    return [TABLE, ...fs.map(e => { const { info: i, r } = e; if (!r) return [e.name, e.dir, e.err]; const L = r.loudness, one = q => round(q, 2); return [e.name, e.dir, verdict(e), i.format, i.guess ? null : i.fs, i.bits, r.bitsUsed, i.channels, round(r.seconds, 3), i.size, r.reach ? Math.round(r.reach) : null, r.edge ? Math.round(r.edge.f) : null, one(L.integrated), one(L.range), one(L.momentary), one(L.shortTerm), one(r.truePeak), one(r.peak), one(r.rms), one(r.dr), r.clips, r.bad, i.format !== 'FLAC' ? '' : !i.md5 ? 'none stored' : i.md5 === r.md5 ? 'right' : 'wrong']; })];
  }
  async function copy(w) { await navigator.clipboard.writeText(rowsOf(w).map(r => TABLE.map((_, k) => r[k] == null ? '' : String(r[k])).join('\t')).join('\r\n')); toast('Table of the files copied: paste it into Excel or Word'); }
  function excel(w) {
    const files = ordered(w).filter(e => e.r), found = files.flatMap(e => checksOf(e).filter(c => c.state !== 'ok').map(c => [e.name, e.dir, c.state === 'bad' ? 'suspicious or damaged' : 'remark', ...SAY[c.key](c)]));
    const places = files.flatMap(e => [...e.r.errors.map(x => [e.name, 'Damaged block', round(x.t, 4), null]), ...e.r.clipped.map(x => [e.name, 'Clipping', round(x.i / e.info.fs, 4), x.n])]);
    download('audio files.xlsx', FORMATS.xlsx([{ name: 'Files', rows: rowsOf(w), widths: [36, 28, 42, 11, 15, 6, 9, 9, 10, 12, 16, 11, 15, 19, 21, 21, 16, 12, 11, 8, 14, 15, 16] }, { name: 'Findings', rows: [['File', 'Folder', 'Kind', 'Finding', 'What it means'], ...found], widths: [36, 28, 22, 34, 110] },
      { name: 'Places', rows: [['File', 'Found', 'At (s)', 'Samples'], ...places], widths: [36, 16, 12, 10] },
      { name: 'Info', header: 0, widths: [26, 110], rows: [[{ v: 'Audio analyzer', bold: true }], ['Exported', new Date().toLocaleString()], [], ['Loudness', 'ITU-R BS.1770 with the gates of EBU R 128; range after EBU Tech 3342'], ['True peak', 'oversampled 4 × (2 × from 96 kHz)'], ['DR', 'second largest block peak over the RMS of the loudest fifth of the 3 s blocks, mean of the channels'],
        ['Clipping', '3 equal samples or more in a row at the largest or smallest value; the first 200 places of each file are listed'], ['Cutoff', 'from 9.5 kHz up: 18 dB or more within 0.6 kHz, with next to nothing above; from the loud passages'], ['Limits', 'A cutoff is strong evidence of a lossy source, not proof. A lossy file of a high bit rate can leave no trace.']] }]));
  }

  /* ---------- menu, icon, example ---------- */
  function open(rect) {
    const dw = S.desktop.clientWidth || 1000, dh = S.desktop.clientHeight || 700, rw = Math.min(1120, dw - 20), rh = Math.min(720, dh - 20);
    return APP.createWindow({ kind: 'display', title: 'Audio analyzer', op: { type: 'audio', params: { files: [], sel: null, sort: null, last: 0 } }, parents: [], rect: rect || { x: Math.max(0, (dw - rw) / 2), y: Math.max(0, (dh - rh) / 3), w: rw, h: rh } });
  }
  const analyseFiles = (w, files) => add(w, viewOf(w), files.map(fromFile));
  const LABEL = 'Audio analyzer (FLAC, WAV, MP3)…', menu = UI.MENUS.find(m => m.label === 'Signal tools'), at = menu.items.findIndex(it => it.label === 'Clean signal (spikes, gaps, drift)…');
  menu.items.splice(at + 1, 0, { label: LABEL, run: () => { open(); } });
  // the icon: a sound wave, and its spectrum that ends at a cliff
  const ICON = '<svg viewBox="5 6 38 38" aria-hidden="true">' +
    '<path d="M9 12.6v2.8M13.3 10.2v7.6M17.6 7.6v12.8M21.9 10.8v6.4M26.2 8.4v11.2M30.5 11v6M34.8 9.6v8.8M39.1 12.6v2.8" stroke="#1d4f8a" stroke-width="2.3" stroke-linecap="round" fill="none"/>' +
    '<path d="M8.5 41V25.5C12 23.5 15 29.5 19 28.6S26 27.6 30.5 29V41z" fill="#bcd4f3"/>' +
    '<path d="M7.4 23.5V41.4H42" stroke="#555" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>' +
    '<path d="M8.8 25.5C12 23.5 15 29.5 19 28.6S26 27.6 30.5 29V38.2H41.5" fill="none" stroke="#d22" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  UI.TOOLBAR_SIDE.push(UI.TB(ICON, 'Audio analyzer: is a FLAC file really lossless?', 'Signal tools', LABEL, { cls: 'tb-big' }));
  const EXAMPLE = 'Audio files: lossless, from an MP3, and clipped', ex = UI.findItem('Help', 'Examples');
  const example = () => { const w = open(); return analyseFiles(w, AM.exampleFiles().map(([name, u8]) => new File([u8], name, { type: 'audio/wav' }))); };
  UI.EXAMPLES[EXAMPLE] = example; if (ex && ex.sub) ex.sub.push({ label: EXAMPLE, run: example });

  root.AUDIO = { open, example, analyseFiles };
})(window);
