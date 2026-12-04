/* OpenSig local HTTP API (desktop app, System control ▸ HTTP API…): programs on this PC send requests to
   http://127.0.0.1:<port>/api/…; the host passes each one here (event "api") and sends the answer back. JSON in and
   out, windows named by number, "W3" or title. Requests run one after the other; an answer that changes data waits
   until the linked windows have been recomputed. Reference: Help ▸ HTTP API. */
(function (root) {
  'use strict';
  const { APP, UI, HOST, IO, OPS, DSP, INSTRUMENTS, EXPR } = root;
  const S = APP.S, { dialog, toast } = UI;
  const PORT = 8790;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
  const fail = (status, message) => { throw new HttpError(status, message); };
  let port = null; // listening on, or null

  /* ---------- windows ---------- */
  function win(ref) {
    const n = decodeURIComponent(ref).trim(), lower = n.toLowerCase(), all = [...S.wins.values()];
    const m = /^w?(\d+)(#.*)?$/i.exec(n);
    return (m && S.wins.get(+m[1])) || all.find(w => w.title.toLowerCase() === lower) || all.find(w => (w.id + '#' + w.title).toLowerCase() === lower)
      || fail(404, 'No window ' + n + ' (GET /api/windows lists them)');
  }
  function summary(w) {
    const d = w.data || {}, o = { id: w.id, name: w.label, title: w.title, kind: w.kind };
    if (w.op) Object.assign(o, { analysis: w.op.type, params: w.op.params }); else o.source = w.source ? w.source.type : null;
    o.inputs = w.parents.map(p => 'W' + p); o.outputs = [...w.children].map(c => 'W' + c);
    if (w.kind === 'instrument') Object.assign(o, { value: d.value ?? null, unit: d.unit || '' });
    else if (d.y) {
      Object.assign(o, { n: d.y.length, xUnit: d.xUnit || '', yUnit: d.yUnit || '' });
      if (!d.x) Object.assign(o, { x0: d.x0 || 0, dx: d.dx }, d.xUnit === 's' ? { sampleRate: 1 / d.dx } : {});
    } else if (d.sg) Object.assign(o, { rows: d.sg.rows.length, bins: d.sg.bins, f0: d.sg.f0 || 0, df: d.sg.df });
    if (w.error) o.error = w.error;
    if (w.frozen) o.unlinked = true;
    if (w.display.hidden) o.hidden = true;
    return o;
  }
  // the linked windows have been recomputed (now, or within ms for analyses that take longer)
  async function settle(ws, ms = 20000) {
    APP.flushNow();
    for (const t0 = Date.now(); Date.now() - t0 < ms; await sleep(25)) {
      APP.flushNow();
      if (!APP.busy() && ws.filter(APP.isOpen).every(w => w.data || w.error || w.kind === 'display')) return;
    }
  }
  const below = w => { const out = [], todo = [...w.children]; while (todo.length) { const c = S.wins.get(todo.shift()); if (c && !out.includes(c)) { out.push(c); todo.push(...c.children); } } return out; };
  const nums = (a, what) => {
    if (!Array.isArray(a) || !a.length) fail(400, what + ' must be a non-empty array of numbers');
    const y = new Float64Array(a.length);
    for (let i = 0; i < a.length; i++) { const v = a[i]; y[i] = v == null ? NaN : +v; if (Number.isNaN(y[i]) && v != null) fail(400, `${what}[${i}] is not a number`); }
    return y;
  };
  const rateOf = (b, d) => { const fs = b.sampleRate ?? b.fs, dx = b.dx; if (fs != null) { if (!(fs > 0)) fail(400, 'sampleRate must be > 0'); return 1 / fs; } if (dx != null) { if (!(dx > 0)) fail(400, 'dx must be > 0'); return +dx; } return d; };

  /* ---------- request bodies ---------- */
  function jsonBody(req, need = true) {
    if (req.text == null || !req.text.trim()) return need ? fail(400, 'Send a JSON body (Content-Type: application/json)') : {};
    try { return JSON.parse(req.text.replace(/^﻿/, '')); } catch (e) { return fail(400, 'The body is not valid JSON: ' + e.message); } // Windows tools often start text with a BOM
  }
  const isWav = req => /^audio\/(x-)?wav|^audio\/wave/i.test(req.contentType) || req.query.get('format') === 'wav';
  const bytes = req => req.b64 ? HOST.b64.to(req.b64) : new TextEncoder().encode(req.text || '').buffer;
  const wavOf = req => { try { return IO.parseWav(bytes(req)); } catch (e) { return fail(400, 'The body is not a WAV file: ' + e.message); } };
  const floatsOf = req => {
    const b = HOST.b64.to(req.b64);
    if (b.byteLength % 4) fail(400, `Raw samples are 32-bit floats: the body has ${b.byteLength} bytes, not a multiple of 4`);
    return new Float64Array(new Float32Array(b));
  };

  /* ---------- endpoints ---------- */
  const ROUTES = [];
  const on = (method, path, fn) => ROUTES.push({ method, re: new RegExp('^' + path.replace(/\{\w+\}/g, '([^/]+)') + '$'), path, fn });

  on('GET', '/api', () => ({ app: 'OpenSig', api: 1, port, windows: S.wins.size, help: 'Help ▸ HTTP API in OpenSig', endpoints: ROUTES.map(r => r.method + ' ' + r.path) }));
  on('GET', '/api/windows', () => [...S.wins.values()].sort((a, b) => a.id - b.id).map(summary));
  on('GET', '/api/windows/{w}', (req, w) => summary(win(w)));
  on('PATCH', '/api/windows/{w}', async (req, ref) => {
    const w = win(ref), b = jsonBody(req);
    if (b.expr != null) { if (!(w.op && w.op.type === 'calc')) fail(409, w.label + ' is not a calculation window'); const e = APP.calcProblem(String(b.expr), w); if (e) fail(422, e); APP.setCalc(w, String(b.expr)); }
    if (b.params != null) {
      if (!w.op || w.op.type === 'calc') fail(409, w.label + ' has no analysis settings' + (w.op ? ' (change expr)' : ''));
      const named = w.title !== w.opLabel; Object.assign(w.op.params, b.params);
      if (w.op.type === 'fft') w.op.params = DSP.svSettings(w.op.params);
      if (!named) w.title = w.opLabel; w.state = {}; w.history = []; w.updateTitle(); APP.queueCompute(w);
    }
    if (b.title != null) { w.title = String(b.title).trim() || w.opLabel || w.title; w.updateTitle(); }
    if (b.view != null) {
      const v = b.view; // a view asked for changes a locked X-axis too, as a range typed on the axis does
      if (v === 'all' || v === null) { const [a, e] = APP.extentX(w); if (w.display.lockX) APP.setViewX(w, a, e, true); APP.resetView(w); }
      else { const x0 = +v.from, x1 = +v.to; if (!(x1 > x0)) fail(400, 'view: {"from": x0, "to": x1} with to > from, or "all"'); APP.setViewX(w, x0, x1, true); }
    }
    if (b.hidden != null) APP.setHidden([w], !!b.hidden); // as in the Control window: the focus moves off a hidden window
    APP.emit(); await settle([w, ...below(w)]);
    return summary(w);
  });
  on('DELETE', '/api/windows/{w}', (req, ref) => { const w = win(ref), name = w.label; APP.closeWindow(w); return { deleted: name }; });

  on('GET', '/api/windows/{w}/data', (req, ref) => {
    const w = win(ref), fmt = (req.query.get('format') || 'json').toLowerCase();
    if (w.kind === 'instrument') return w.data ? { name: w.label, title: w.title, value: w.data.value ?? null, unit: w.data.unit || '', history: w.state.hist || [] } : fail(409, w.label + ' has no value yet');
    const d0 = w.data || fail(409, w.label + ' has no data' + (w.error ? ': ' + w.error : ' yet'));
    if (d0.sg) {
      const sg = d0.sg;
      return { name: w.label, title: w.title, f0: sg.f0 || 0, df: sg.df, bins: sg.bins, times: sg.rows.map(r => r.t), values: sg.rows.map(r => Array.from(r.v)), zUnit: d0.zUnit || 'dB' };
    }
    if (!d0.y) return d0.text != null ? { name: w.label, title: w.title, text: d0.text } : fail(422, w.label + ' has no data to export');
    const d = req.query.get('part') === 'visible' ? APP.visibleData(w) : d0, x = i => d.x ? d.x[i] : d.x0 + i * d.dx;
    if (fmt === 'csv') return { type: 'text/csv; charset=utf-8', text: IO.toCsv(x, d.y, true) };
    if (fmt === 'wav') {
      if (d.x) fail(422, w.label + ' has no even sample spacing; WAV needs one sample rate');
      return { type: 'audio/wav', buffer: IO.encodeWav([d.y], 1 / d.dx, 'float32') };
    }
    if (fmt !== 'json') fail(400, 'format must be json, csv or wav');
    const o = { name: w.label, title: w.title, n: d.y.length, xUnit: d.xUnit || '', yUnit: d.yUnit || '' };
    if (d.x) o.x = Array.from(d.x); else Object.assign(o, { x0: d.x0 || 0, dx: d.dx }, d.xUnit === 's' ? { sampleRate: 1 / d.dx } : {});
    o.y = Array.from(d.y);
    return o;
  });
  on('PUT', '/api/windows/{w}/data', async (req, ref) => {
    const w = win(ref);
    if (w.op && !w.frozen) fail(409, `${w.label} is an analysis window; send data to its source window (${w.parents.map(p => 'W' + p).join(', ') || 'none'})`);
    if (w.pushSamples) fail(409, `${w.label} is a live window; add samples with POST /api/windows/${w.label}/samples`);
    if (!w.data || !w.data.y) fail(409, w.label + ' is not a signal window');
    let y, dx;
    if (isWav(req)) { const r = wavOf(req); y = r.channels[0]; dx = 1 / r.sampleRate; }
    else { const b = jsonBody(req); y = nums(b.y, 'y'); dx = rateOf(b, w.data.dx); if (b.yUnit != null) w.data.yUnit = String(b.yUnit); }
    APP.replaceSourceData(w, y, 1 / dx);
    await settle([w, ...below(w)]);
    return summary(w);
  });
  on('POST', '/api/windows/{w}/samples', (req, ref) => {
    const w = win(ref);
    if (!w.pushSamples) fail(409, `${w.label} is not a live window; make one with POST /api/signals {"stream": seconds, "sampleRate": …}`);
    const y = req.b64 && !/json/i.test(req.contentType) ? floatsOf(req) : nums(jsonBody(req).y, 'y');
    w.pushSamples(y);
    return { name: w.label, added: y.length, total: w.stream.total };
  });
  on('GET', '/api/windows/{w}/value', (req, ref) => {
    const w = win(ref);
    if (w.kind !== 'instrument') fail(409, w.label + ' is not an instrument window');
    return { name: w.label, title: w.title, value: w.data ? w.data.value ?? null : null, unit: w.data ? w.data.unit || '' : '', error: w.error || undefined };
  });
  on('GET', '/api/windows/{w}/image', async (req, ref) => {
    const w = win(ref), c = w.canvas || fail(422, w.label + ' has no picture');
    APP.renderNow(w); // as it is now: a zoom just changed is drawn before the picture is taken
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    return { type: 'image/png', buffer: await blob.arrayBuffer() };
  });
  on('POST', '/api/windows/{w}/analyses', async (req, ref) => {
    const p = win(ref), b = jsonBody(req), type = b.type || (b.instrument ? 'instrument' : null);
    if (!type || !OPS[type] || OPS[type].multi) fail(400, 'type must be one of: ' + Object.keys(OPS).filter(k => !OPS[k].multi).join(', ') + ' (GET /api/analyses)');
    let params = Object.assign({}, b.params);
    if (type === 'fft') params = DSP.svSettings(Object.assign({}, S.settings.spectral, params));
    else if (type === 'spectrogram') params = Object.assign({ segmentLength: 512, overlap: 75, window: 'Hann' }, params);
    else if (type === 'instrument') {
      const name = params.instrument || b.instrument, I = INSTRUMENTS[name];
      if (!I) fail(400, 'instrument must be one of: ' + Object.keys(INSTRUMENTS).join(', '));
      params = { instrument: name, arg: params.arg ?? b.arg ?? null };
      if (I.arg && params.arg == null) fail(400, `${name} needs "arg": ${I.arg}`);
    }
    if (p.kind !== '1d' && !(p.kind === '3d' && /^slice|^sg/.test(type))) fail(409, p.label + ' is not a signal or spectrum window');
    const w = APP.derive(p, type, params);
    await settle([w]);
    if (w.error) { const e = w.error; APP.closeWindow(w); fail(422, e); }
    return { status: 201, body: summary(w) };
  });

  on('GET', '/api/values', () => {
    const o = {};
    for (const w of [...S.wins.values()].sort((a, b) => a.id - b.id)) if (w.kind === 'instrument') o[w.label] = { title: w.title, value: w.data ? w.data.value ?? null : null, unit: w.data ? w.data.unit || '' : '' };
    return o;
  });
  on('GET', '/api/analyses', () => ({
    analyses: Object.keys(OPS).filter(k => !OPS[k].multi),
    instruments: Object.entries(INSTRUMENTS).map(([name, I]) => Object.assign({ name }, I.arg ? { arg: I.arg } : {}, I.timeOnly ? { timeSignalsOnly: true } : {})),
    fftDefaults: S.settings.spectral, functions: EXPR.FUNCTIONS
  }));
  on('POST', '/api/signals', async req => {
    const q = req.query;
    if (isWav(req)) {
      const r = wavOf(req), t = q.get('title') || 'signal';
      const ws = r.channels.map((y, i) => APP.openSignal(y, r.sampleRate, r.channels.length > 1 ? `${t} [ch ${i + 1}]` : t, { type: 'api' }));
      await settle(ws); return { status: 201, body: ws.length > 1 ? ws.map(summary) : summary(ws[0]) };
    }
    const b = jsonBody(req), title = String(b.title || 'signal'), dx = rateOf(b, null);
    if (b.stream != null) {
      if (!(b.stream > 0) || !dx) fail(400, 'A live window needs "stream": seconds kept and "sampleRate"');
      const w = root.IOX.streamWindow(title, 1 / dx, +b.stream, b.yUnit ? String(b.yUnit) : '');
      return { status: 201, body: summary(w) };
    }
    const chans = b.channels != null ? (Array.isArray(b.channels) && b.channels.length ? b.channels : fail(400, 'channels must be an array of arrays')) : [b.y];
    const ws = chans.map((c, i) => {
      const y = nums(c, chans.length > 1 ? `channels[${i}]` : 'y'), t = chans.length > 1 ? `${title} [ch ${i + 1}]` : title;
      if (b.x != null) {
        const x = nums(b.x, 'x'); if (x.length !== y.length) fail(400, 'x and y must have the same length');
        return APP.openXY({ x, y, x0: x[0], dx: (x[x.length - 1] - x[0]) / Math.max(1, x.length - 1), xUnit: String(b.xUnit || ''), yUnit: String(b.yUnit || '') }, t);
      }
      return APP.createWindow({ kind: '1d', title: t, data: { y, x0: +b.x0 || 0, dx: dx || 1, xUnit: String(b.xUnit ?? (dx ? 's' : '')), yUnit: String(b.yUnit || '') }, source: { type: 'api' } });
    });
    await settle(ws);
    return { status: 201, body: ws.length > 1 ? ws.map(summary) : summary(ws[0]) };
  });
  on('POST', '/api/calculations', async req => {
    const b = jsonBody(req), expr = String(b.expr || '');
    const e = APP.calcProblem(expr, null); if (e) fail(422, e);
    const w = APP.createWindow({ kind: '1d', title: '= ' + expr, op: { type: 'calc', params: { expr } }, parents: [...EXPR.refs(EXPR.parse(expr))] });
    if (b.title) { w.title = String(b.title); w.updateTitle(); }
    await settle([w]);
    return { status: 201, body: summary(w) };
  });
  on('GET', '/api/workspace', req => ({ type: 'application/json; charset=utf-8', text: JSON.stringify(APP.serialize(req.query.get('data') !== '0')) }));
  on('PUT', '/api/workspace', async req => {
    const ws = jsonBody(req);
    for (const w of [...S.wins.values()]) APP.closeWindow(w);
    await APP.loadWorkspaceSmart(ws, null, null);
    await settle([...S.wins.values()]);
    return [...S.wins.values()].sort((a, b) => a.id - b.id).map(summary);
  });
  on('POST', '/api/command', async req => {
    const b = jsonBody(req), args = (Array.isArray(b) ? b : b.args || fail(400, 'Send {"args": ["-getvalue", "W3"]}')).map(String);
    const cmd = (args[0] || '').toLowerCase();
    if (cmd === '-closeapp') { setTimeout(() => HOST.call('exit').catch(() => {}), 300); return { ok: true, output: '' }; }
    try { return { ok: true, output: String(await root.IOX.runCommand(args) ?? '') }; } catch (e) { return { status: 422, body: { ok: false, error: e.message } }; }
  });

  /* ---------- dispatch ---------- */
  const replacer = (k, v) => ArrayBuffer.isView(v) ? Array.from(v) : v;
  function route(req) {
    const path = req.path === '/' ? '/api' : req.path;
    const hits = ROUTES.map(r => ({ r, x: r.re.exec(path) })).filter(h => h.x);
    if (!hits.length) fail(404, 'No such endpoint: ' + path + ' (GET /api lists them)');
    const hit = hits.find(h => h.r.method === req.method) || fail(405, `${path} takes ${hits.map(h => h.r.method).join(', ')}`);
    return hit.r.fn(req, ...hit.x.slice(1));
  }
  // an endpoint called from inside the page (the MCP tools): its answer, or an HttpError for an error answer
  async function call(method, target, body) {
    const url = new URL(target, 'http://127.0.0.1');
    let r = await route({ method, path: url.pathname, query: url.searchParams, contentType: 'application/json', text: body === undefined ? null : JSON.stringify(body) });
    if (r && r.status && 'body' in r) { if (r.status >= 400) fail(r.status, (r.body && r.body.error) || 'Failed'); r = r.body; }
    return r;
  }
  async function handle(m) {
    let status = 200, type = 'application/json; charset=utf-8', text = null, buffer = null;
    try {
      const url = new URL(m.target || '/', 'http://127.0.0.1'), path = url.pathname.replace(/\/+$/, '') || '/api', method = m.method === 'HEAD' ? 'GET' : m.method;
      const req = { method, path, query: url.searchParams, contentType: m.contentType || '', text: m.text, b64: m.b64 };
      // /mcp: the MCP server (js/mcp.js), over HTTP here and over stdin / stdout through OpenSig.exe --mcp
      let r = path === '/mcp' ? await (root.MCP ? root.MCP.http(req) : fail(404, 'The MCP server is not loaded')) : await route(req);
      if (r && r.status && 'body' in r) { status = r.status; r = r.body; }
      if (r && (r.text != null || r.buffer) && r.type) { type = r.type; text = r.text; buffer = r.buffer; }
      else text = JSON.stringify(r ?? null, replacer, url.searchParams.has('pretty') ? 1 : 0);
    } catch (e) {
      status = e instanceof HttpError ? e.status : 500;
      text = JSON.stringify({ error: e.message || String(e) });
      if (status === 500) console.error(e);
    }
    const reply = { token: m.token, status, contentType: type };
    if (buffer) reply.b64 = HOST.b64.from(buffer); else reply.text = text;
    return HOST.call('apiReply', reply);
  }
  let chain = Promise.resolve();
  if (HOST.available) HOST.on('api', m => { chain = chain.then(() => handle(m)).catch(e => console.error(e)); });

  /* ---------- switching it on ---------- */
  async function start(p) {
    if (!HOST.available) throw new Error('The HTTP API needs the desktop app (OpenSig.exe).');
    p = Math.round(p || (S.settings.httpApi && S.settings.httpApi.port) || PORT);
    port = await HOST.call('apiServe', { port: p });
    return port;
  }
  async function stop() { if (HOST.available) await HOST.call('apiStop'); port = null; }
  const base = () => `http://127.0.0.1:${port || (S.settings.httpApi && S.settings.httpApi.port) || PORT}/api`;
  const examples = () => {
    const u = base();
    return [`# Python (standard library)`, `import json, urllib.request`, `get = lambda p: json.load(urllib.request.urlopen("${u}" + p))`,
      `print(get("/windows"))          # all windows`, `print(get("/values"))           # all instrument values`, ``,
      `# PowerShell`, `Invoke-RestMethod ${u}/values`,
      `Invoke-RestMethod ${u}/signals -Method Post -ContentType application/json -Body '{"title":"test","sampleRate":1000,"y":[0,1,0,-1]}'`, ``,
      `# curl`, `curl ${u}/windows/W1/data?format=csv`].join('\n');
  };
  async function apiDialog() {
    const st = S.settings.httpApi || {};
    const v = await dialog({ title: 'HTTP API', intro: 'Any program on this PC that can send HTTP requests, such as a Python script, PowerShell or curl, can use OpenSig: list the windows, read signals, spectra and instrument values, send signals, add analyses and run the command-line commands. Only this PC can connect, and web pages in a browser are refused. There is no password: while it is on, any program on this PC can use it, including the commands that write files. Switch it off when you do not need it.',
      fields: [
        { type: 'info', label: HOST.available ? (port ? `Running: ${base()}` : 'Off') : 'The HTTP API needs the desktop app (OpenSig.exe).' },
        { key: 'on', label: 'Answer HTTP requests from programs on this PC', type: 'check', value: !!st.on },
        { key: 'port', label: 'Port', type: 'number', value: st.port || PORT, min: 1024, max: 65535, step: 1 },
        { key: 'ex', label: 'Examples', type: 'textarea', rows: 11, wide: true, value: examples() }],
      validate: v => v.port >= 1024 && v.port <= 65535 && Number.isInteger(+v.port) ? null : 'The port must be a whole number from 1024 to 65535',
      extra: [{ label: 'Copy examples', run: async () => { await navigator.clipboard.writeText(examples()); toast('Examples copied'); } },
        { label: 'API reference…', run: () => root.HELP && root.HELP.open('api') }], ok: 'Apply' });
    if (!v) return;
    S.settings.httpApi = { on: !!v.on, port: Math.round(v.port) }; APP.saveSettings();
    if (!HOST.available) { if (v.on) throw new Error('The HTTP API needs the desktop app (OpenSig.exe).'); return; }
    if (v.on) toast('HTTP API: http://127.0.0.1:' + await start(v.port) + '/api'); else if (port) { await stop(); toast('HTTP API off'); }
  }
  const sys = UI.MENUS.find(m => m.label === 'System control');
  if (sys) sys.items.push('-', { label: 'HTTP API…', run: apiDialog, checked: () => !!port });
  if (HOST.available && S.settings.httpApi && S.settings.httpApi.on)
    start().catch(e => toast('HTTP API: ' + e.message, 'err'));

  root.API = { start, stop, port: () => port, handle, dialog: apiDialog, call, win, summary, settle, HttpError };
})(window);
