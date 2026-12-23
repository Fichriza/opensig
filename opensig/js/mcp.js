/* OpenSig MCP server (desktop app, System control ▸ MCP server…): AI assistants that speak the Model Context Protocol
   use OpenSig's windows through the tools in js/mcp-tools.json. Messages come over HTTP (POST /mcp while the HTTP API
   is on) or from OpenSig.exe --mcp, which speaks MCP over stdin / stdout and passes tool calls on through the
   automation pipe; both arrive in http() here through api.js, one request after the other. Most tools are the HTTP
   API's endpoints (API.call). Reference: Help ▸ MCP server. */
(function (root) {
  'use strict';
  const { APP, UI, HOST, DSP, MCPCORE } = root;
  const S = APP.S, { dialog, toast } = UI;
  const API = () => root.API;
  const ref = w => encodeURIComponent(String(w));

  let server = null;
  async function load() {
    if (!server) {
      const defs = await (await fetch('js/mcp-tools.json', { cache: 'no-cache' })).json();
      server = MCPCORE.createServer({ defs, info: { name: 'opensig', title: 'OpenSig', version: root.OPENSIG_VERSION }, callTool });
    }
    return server;
  }

  // the params the menu's dialogs offer when nothing else is said (fs: the input's sample rate); fft and spectrogram
  // take theirs in the HTTP API (the Spectral analysis defaults, 512 points with 75 % overlap)
  const DEFAULTS = {
    fftfilter: fs => ({ type: 'lowpass', f1: Math.round(fs / 10), f2: Math.round(fs / 5), slope: 0, stopDb: 200 }),
    iirfilter: fs => ({ type: 'lowpass', order: 4, f1: Math.round(fs / 10), f2: Math.round(fs / 5) }),
    octave: () => ({ fraction: 3, weighting: null }),
    movavg: () => ({ len: 15, weighting: 'Rectangle' }),
    peakhold: () => ({ min: false })
  };
  const FILTER = 'lowpass, highpass, bandpass or bandstop';
  const PARAMS = {
    fft: 'the settings in fftDefaults: type is one of fftTypes, window one of fftWindows, mode instant, segments (averaged over segmentCount segments with segmentOverlap %) or last (the last liveAverage spectra), dB true for a dB scale',
    spectrogram: { segmentLength: 512, overlap: 75, window: 'Hann' },
    fftfilter: { type: FILTER + ' (default lowpass)', f1: 'Hz, the cut-off or the band start (default: sample rate / 10)', f2: 'Hz, the band end (default: sample rate / 5)', slope: 'Hz, 0 = brick-wall (default)', stopDb: 200 },
    iirfilter: { type: FILTER + ' (default lowpass)', order: '2, 4, 6, 8, 10 or 12 (default 4)', f1: 'Hz, between 0 and half the sample rate (default: sample rate / 10)', f2: 'Hz, band end (default: sample rate / 5)' },
    octave: { fraction: '1, 3, 6, 9 or 12 (default 3)', weighting: 'null (default), "A" or "C"' },
    movavg: { len: 'samples (default 15)', weighting: 'Rectangle (default), Hann, Hamming, Triangle, Gaussian or Blackman' },
    peakhold: { min: 'false: peak hold (default), true: min hold' },
    denoise: { spikes: 'true (default): replace spikes by the median around them', gaps: 'true (default): bridge missing values with straight lines', flat: 'true (default): bridge stuck values and runs of zeros too', drift: 'none (default), offset, trend or highpass', fc: 'Hz, the cutoff of highpass (default 0.1)', spikeLen: 'samples, the longest spike (default 3)', k: 'robust standard deviations a spike stands out by (default 6)' },
    instrument: 'give instrument (a name from instruments) and arg when the instrument lists one'
  };

  // a new window as the HTTP API gives it, with the statistics of a signal or spectrum result
  function withResult(s) {
    const w = S.wins.get(s.id);
    if (w && w.data && w.data.y && !w.error) s.statistics = MCPCORE.readValues(w.data, { maxPoints: 0 });
    return s;
  }

  const TOOLS = {
    list_windows: () => API().call('GET', '/api/windows'),

    async open_file(a) {
      if (!HOST.available) throw new Error('Opening a file by its path needs the desktop app (OpenSig.exe).');
      if (!/^([a-z]:[\\/]|\\\\[^\\])/i.test(a.path)) throw new Error('path must be absolute, for example C:\\data\\run1.csv');
      const file = await HOST.fileAt(a.path), before = new Set(S.wins.values());
      await UI.openFile(file, /\.(osw|json)$/i.test(a.path) ? 'workspace' : null, { csv: a.csv || {} });
      const made = [...S.wins.values()].filter(w => !before.has(w)).sort((x, y) => x.id - y.id);
      await API().settle(made);
      return made.length ? { opened: made.map(API().summary) } : { opened: [], note: 'No window was opened (the file holds no signal for OpenSig, or the choice asked in OpenSig was cancelled).' };
    },

    async create_signal(a) {
      if (a.y == null && a.channels == null) throw new Error('Give y (the values) or channels');
      const r = await API().call('POST', '/api/signals', a);
      return Array.isArray(r) ? r.map(withResult) : withResult(r);
    },

    async read_signal(a) {
      const w = API().win(String(a.window)); await API().settle([w]);
      const d = w.data, head = { name: w.label, title: w.title };
      if (w.kind === 'instrument') return Object.assign(head, { value: d ? d.value ?? null : null, unit: d ? d.unit || '' : '' }, w.error ? { error: w.error } : {});
      if (!d) throw new Error(w.label + ' has no data' + (w.error ? ': ' + w.error : ' yet'));
      if (d.sg) {
        const rows = d.sg.rows;
        return Object.assign(head, { kind: '3d', rows: rows.length, timeFrom: rows.length ? rows[0].t : null, timeTo: rows.length ? rows[rows.length - 1].t : null,
          bins: d.sg.bins, f0: d.sg.f0 || 0, df: d.sg.df, zUnit: d.zUnit || 'dB', note: 'window_image shows it; run_command -saveascii writes its values' });
      }
      if (!d.y) { if (d.text != null) return Object.assign(head, { text: String(d.text).slice(0, 20000) }); throw new Error(w.label + ' holds no values to read'); }
      return Object.assign(head, { xUnit: d.xUnit || '', yUnit: d.yUnit || '' }, d.x ? {} : { sampleSpacing: d.dx }, MCPCORE.readValues(d, a));
    },

    async list_analyses() {
      return Object.assign(await API().call('GET', '/api/analyses'), { params: PARAMS, fftTypes: DSP.SV_TYPES, fftWindows: DSP.SV_WINDOWS.map(w => w.name) });
    },

    async add_analysis(a) {
      const p = API().win(String(a.window));
      if (!a.type && !a.instrument) throw new Error('Give type (an analysis) or instrument; list_analyses gives them');
      const type = a.type || 'instrument';
      let params = Object.assign({}, a.params);
      if (type === 'instrument') { if (a.instrument) params.instrument = a.instrument; if (a.arg !== undefined) params.arg = a.arg; }
      else if (DEFAULTS[type] && p.data && p.data.dx && !p.data.x) params = Object.assign(DEFAULTS[type](1 / p.data.dx), params);
      let w = await API().call('POST', `/api/windows/W${p.id}/analyses`, { type, params });
      if (a.title) w = await API().call('PATCH', `/api/windows/W${w.id}`, { title: a.title });
      return withResult(w);
    },

    async calculate(a) {
      let w = await API().call('POST', '/api/calculations', { expr: a.expr });
      if (a.title) w = await API().call('PATCH', `/api/windows/W${w.id}`, { title: a.title });
      return withResult(w);
    },

    update_window(a) {
      const b = Object.assign({}, a); delete b.window;
      if (!Object.keys(b).length) throw new Error('Give what to change: title, params, expr, view or hidden');
      return API().call('PATCH', `/api/windows/${ref(a.window)}`, b);
    },

    close_window: a => API().call('DELETE', `/api/windows/${ref(a.window)}`),

    async window_image(a) {
      const w = API().win(String(a.window)); await API().settle([w]);
      const r = await API().call('GET', `/api/windows/W${w.id}/image`);
      return { content: [{ type: 'image', data: HOST.b64.from(r.buffer), mimeType: 'image/png' }, { type: 'text', text: JSON.stringify(API().summary(w)) }] };
    },

    run_command: a => API().call('POST', '/api/command', { args: a.args.map(String) })
  };
  function callTool(name, args) {
    if (!TOOLS[name]) throw new Error('This version of OpenSig has no tool ' + name);
    return TOOLS[name](args);
  }

  /* ---------- HTTP (POST /mcp) ---------- */
  async function http(req) {
    if (req.method !== 'POST') return { status: 405, body: { error: 'Send MCP messages with POST (this server opens no event stream)' } };
    let body;
    try { body = JSON.parse(String(req.text || '').replace(/^\uFEFF/, '')); } catch (e) { return { status: 400, body: MCPCORE.rpcError(null, -32700, 'The body is not JSON: ' + e.message) }; }
    const r = await (await load()).handle(body);
    return r ? r : { status: 202, body: { type: 'text/plain; charset=utf-8', text: '' } }; // notifications only: accepted
  }

  /* ---------- System control ▸ MCP server… ---------- */
  async function mcpDialog() {
    if (!HOST.available) throw new Error('The MCP server needs the desktop app (OpenSig.exe).');
    const exe = await HOST.call('exePath'), port = API().port();
    const desktop = `{\n  "mcpServers": {\n    "opensig": { "command": ${JSON.stringify(exe)}, "args": ["--mcp"] }\n  }\n}`;
    const code = `claude mcp add opensig -- "${exe}" --mcp`;
    const v = await dialog({ title: 'MCP server', intro: 'AI assistants that use the Model Context Protocol (MCP) can work with OpenSig through tools: list the windows, open files, read signals, spectra and instrument values, add analyses and calculations, look at a graph and run the command-line commands. The assistant starts OpenSig.exe --mcp, which talks to this OpenSig and starts it when it is not running. Every change shows here. The assistant can also save files and close OpenSig through the command-line commands.',
      fields: [
        { key: 'desktop', label: 'Claude Desktop, Cursor and other apps with an mcpServers list in their settings file', type: 'textarea', rows: 7, wide: true, value: desktop },
        { key: 'code', label: 'Claude Code (in a terminal)', type: 'text', wide: true, value: code },
        { type: 'info', label: port ? `Apps that take an address: http://127.0.0.1:${port}/mcp (while the HTTP API is on)` : 'Apps that take an address: switch on the HTTP API (System control ▸ HTTP API…), then use http://127.0.0.1:<port>/mcp' }],
      extra: [
        { label: 'Copy settings', run: async () => { await navigator.clipboard.writeText(desktop); toast('MCP settings copied'); } },
        { label: 'Copy Claude Code command', run: async () => { await navigator.clipboard.writeText(code); toast('Command copied'); } },
        { label: 'MCP reference…', run: () => root.HELP && root.HELP.open('mcp') }],
      ok: false, cancel: 'Close' });
    return v;
  }
  const sys = UI.MENUS.find(m => m.label === 'System control');
  if (sys && HOST.available) sys.items.push({ label: 'MCP server…', run: mcpDialog }); // the Mac app and a browser have no OpenSig.exe

  root.MCP = { http, load, tools: TOOLS, dialog: mcpDialog };
})(window);
