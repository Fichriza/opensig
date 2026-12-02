/* OpenSig Load test module (3D tools ▸ Load test evaluation…, or "Load test with the selected signals" in the Control
   Window): the evaluation of a bridge load test from deflection signals (displacement sensors, or accelerometers
   integrated to displacement) and readings typed in (total station, levelling). One window per test with three tabs:
   Sensors (name, default signal, Invert), Static load steps (the hold and zero times of each step, the deflection,
   the model's value typed in, the ratio, and the residual and recovery after unloading) and Truck runs (the time range
   of each run, its peak, the static deflection from a crawl run or from the low-passed run, and the DAF), each with its
   checks against the limits in Test data…. Steps and runs name their own windows, so one long recording and one file
   per run both work; the windows are the node's parents, so a changed signal (another integration, say) updates the
   results. Copy and Excel… export the tables. Math: loadtestmath.js. */
(function (root) {
  'use strict';
  const { APP, UI, OPS } = root, LM = root.LOADTESTMATH;
  const S = APP.S, { h, toast, dialog, download } = UI;
  const views = new WeakMap();
  const P = w => w.op.params;
  const defaults = () => ({ name: '', span: 0, limitDiv: 800, ratioMax: 1, recoveryMin: 0, allowance: 0, fc: 1, zeroSec: 1, sensors: [], steps: [], runs: [], nextId: 1 });
  const TABS = [['sensors', 'Sensors'], ['static', 'Static load steps'], ['dynamic', 'Truck runs']];
  const mm = v => v == null || !isFinite(v) ? '–' : v.toFixed(2);
  const sec = v => v == null || !isFinite(v) ? '' : String(+(+v).toFixed(2));
  const isTime = x => !!x && x.kind === '1d' && !!x.data && !!x.data.y && !x.data.x && x.data.xUnit === 's';
  const timeWins = () => [...S.wins.values()].filter(isTime).sort((a, b) => a.id - b.id);
  // a window by number and title; a derived window (Integrate, …) also names the window it comes from, as their
  // titles alone are often the same
  const optLabel = x => { const r = rootOf(x); return `${x.label} ${x.title}` + (r !== x ? `, from ${r.label} ${r.title}` : ''); };
  const winName = id => { const x = S.wins.get(id); return x ? optLabel(x) : `W${id} (closed)`; };
  const nameOf = x => rootOf(x).title.slice(0, 40); // a new sensor is named after the recorded channel
  const used = p => [...new Set([...p.steps, ...p.runs].flatMap(x => x.src || []).filter(id => typeof id === 'number'))];
  const sensorName = (p, j) => (p.sensors[j] && p.sensors[j].name) || `Sensor ${j + 1}`;

  /* ---------- the operation ---------- */
  OPS.loadtest = {
    label: p => 'Load test' + (p && p.name ? ': ' + p.name : ''), kind: 'display', input: 'full', multi: true,
    // workspaces renumber windows: the signals of the sensors, steps and runs follow
    remap: (op, map) => {
      const p = JSON.parse(JSON.stringify(op.params)), m = id => typeof id === 'number' ? map(id) ?? null : id;
      (p.sensors || []).forEach(s => { s.win = m(s.win); });
      [...(p.steps || []), ...(p.runs || [])].forEach(x => { x.src = (x.src || []).map(m); });
      return { type: op.type, params: p };
    },
    compute(w, inputs) {
      const v = viewOf(w), p = P(w), byId = new Map(w.parents.map((id, i) => [id, inputs[i]]));
      v.res = LM.evaluate(p, id => byId.get(id) || null);
      queueMicrotask(() => render(w, v));
      const bad = v.res.checks.filter(c => c.ok === false).length;
      return { dom: v.root, note: `${p.sensors.length} sensors · ${p.steps.length} load steps · ${p.runs.length} runs` + (bad ? ` · ${bad} check${bad > 1 ? 's' : ''} not met` : '') };
    }
  };

  /* ---------- the window ---------- */
  function viewOf(w) {
    let v = views.get(w); if (v) return v;
    w.op.params = Object.assign(defaults(), w.op.params || {});
    const p = P(w);
    if (!w.ltLabel) w.ltLabel = OPS.loadtest.label(p); // the automatic title: a title of the user's own differs from it
    v = { w, tab: w.display.ltTab || (p.steps.length ? 'static' : p.runs.length ? 'dynamic' : 'sensors'), res: null };
    v.root = h('div', { class: 'geo lt' });
    v.bar = h('div', { class: 'geo-bar' }); v.tabs = h('div', { class: 'geo-tabs', role: 'tablist' }); v.pane = h('div', { class: 'geo-pane lt-pane' });
    v.root.append(v.bar, v.tabs, v.pane);
    // the tables are drawn again when the results change, but not while a cell is being edited: when it is left
    v.pane.addEventListener('focusout', () => setTimeout(() => { if (v.dirty && !editing(v)) { v.dirty = false; render(w, v); } }, 0));
    buildBar(w, v); buildTabs(w, v);
    views.set(w, v);
    return v;
  }
  const editing = v => v.pane.contains(document.activeElement) && document.activeElement.matches('input, select');
  const btn = (label, title, run, cls) => { const b = h('button', { class: 'geo-btn' + (cls ? ' ' + cls : ''), type: 'button', title }, label); b.onclick = e => UI.guard(run)(e); return b; };
  function buildBar(w, v) {
    v.bar.replaceChildren(btn('Test data…', 'Name, span, deflection limit and the limits of the checks', () => testData(w)),
      btn('Add load step…', 'A static load step: the time the load stood still in the signals, or readings typed in', () => stepDialog(w)),
      btn('Add truck run…', 'A truck crossing: its time range in the signals', () => runDialog(w)),
      btn('Copy', 'Copy the tables of this tab, for Excel or Word', () => copy(w)),
      btn('Excel…', 'Save the sensors, load steps, runs and checks as an Excel workbook', () => excel(w)),
      h('span', { class: 'cab-info' }, 'Deflections in mm, downward positive'));
  }
  function buildTabs(w, v) {
    v.tabs.replaceChildren(...TABS.map(([k, label]) => {
      const b = h('button', { class: 'geo-tab' + (v.tab === k ? ' on' : ''), type: 'button', role: 'tab', 'aria-selected': String(v.tab === k) }, label);
      b.onclick = () => setTab(w, v, k);
      return b;
    }));
  }
  function setTab(w, v, k) { v.tab = k; w.display.ltTab = k; buildTabs(w, v); render(w, v); }
  // after a change: the tab to show once the results are calculated again (compute draws it)
  function showTab(w, k) { const v = viewOf(w); v.tab = k; w.display.ltTab = k; buildTabs(w, v); }

  function render(w, v) {
    const p = P(w), r = v.res;
    if (!r || r.steps.length !== p.steps.length || r.runs.length !== p.runs.length || r.steps.concat(r.runs).some(x => x.cells.length !== p.sensors.length)) return; // a new calculation is on its way
    if (editing(v)) { v.dirty = true; return; }
    const top = v.pane.scrollTop;
    v.pane.replaceChildren(...(v.tab === 'sensors' ? sensorsPane(w, v) : v.tab === 'static' ? staticPane(w, v) : dynamicPane(w, v)).filter(Boolean));
    v.pane.scrollTop = top;
  }
  // the parents: every window a step or a run reads
  function syncParents(w) {
    const want = used(P(w)).filter(id => S.wins.has(id) && id !== w.id);
    for (const id of w.parents) { const x = S.wins.get(id); if (x) x.children.delete(w.id); }
    w.parents = want; want.forEach(id => S.wins.get(id).children.add(w.id));
    w.frozen = false; w.formerParents = null;
  }
  function changed(w) {
    const p = P(w), label = OPS.loadtest.label(p);
    if (w.title === w.ltLabel) w.title = label; // a title of the user's own stays
    w.ltLabel = label;
    syncParents(w); w.updateTitle(); APP.queueCompute(w); APP.emit();
  }
  const heading = t => h('div', { class: 'lt-h' }, t);
  const hint = t => h('p', { class: 'geo-hint' }, t);
  const table = (cls, head, rows) => h('table', { class: 'cab-tab ' + cls }, h('thead', {}, ...head), h('tbody', {}, ...rows));
  const tr = (cells, attrs) => h('tr', attrs || {}, ...cells);
  const th = (t, attrs) => h('th', attrs || {}, t);
  const td = (t, attrs) => h('td', attrs || {}, t);
  const T = { class: 'lt-t' }; // a text column: left-aligned

  /* ---------- Sensors ---------- */
  function winSelect(wins, value, extra) {
    const sel = h('select', { class: 'geo-cell geo-wide' }, ...extra.map(([k, l]) => h('option', { value: k }, l)), ...wins.map(x => h('option', { value: String(x.id) }, optLabel(x))));
    if (value != null && ![...sel.options].some(o => o.value === String(value))) sel.append(h('option', { value: String(value) }, winName(value)));
    sel.value = value == null ? '' : String(value);
    return sel;
  }
  function sensorsPane(w, v) {
    const p = P(w), wins = timeWins();
    const rows = p.sensors.map((s, j) => {
      const name = h('input', { class: 'geo-cell geo-wide', value: s.name || '', 'aria-label': `Name of sensor ${j + 1}` });
      name.onchange = () => { s.name = name.value.trim(); changed(w); };
      const sel = winSelect(wins, s.win, [['', 'None (readings typed in)']]); sel.setAttribute('aria-label', `Signal of ${sensorName(p, j)}`);
      sel.onchange = () => { s.win = sel.value === '' ? null : +sel.value; changed(w); };
      const inv = h('input', { type: 'checkbox', 'aria-label': `Invert ${sensorName(p, j)}` }); inv.checked = !!s.invert;
      inv.onchange = () => { s.invert = inv.checked; changed(w); };
      const x = h('button', { class: 'geo-x', type: 'button', title: 'Remove this sensor', 'aria-label': `Remove ${sensorName(p, j)}` }, '×');
      x.onclick = UI.guard(() => removeSensor(w, j));
      return tr([td(String(j + 1)), td(name, T), td(sel, T), td(inv, { class: 'lt-c' }), td(x)]);
    });
    return [hint('Each sensor is a point where the deflection is measured: a displacement sensor (LVDT, laser), an accelerometer integrated to displacement (Signal tools ▸ Integrate…, time domain), or a point read by total station or levelling. Its signal is the one new load steps and runs start with; each step and run can use other windows, such as another file.'),
      p.sensors.length ? table('lt-sensors', [tr([th('#'), th('Name', T), th('Signal', T), th('Invert', { title: 'The sensor reads a downward deflection as negative', class: 'lt-c' }), th('')])], rows) : null,
      h('div', { class: 'geo-tools lt-tools' }, btn('Add sensor', 'Another measuring point', () => addSensor(w))),
      hint('Tick Invert for a sensor that reads a downward deflection as negative, so every deflection counts downward as positive. Readings typed in are taken as they are: downward positive.'),
      notesList(v.res.notes)];
  }
  function addSensor(w) {
    const p = P(w), a = S.active, win = isTime(a) && !p.sensors.some(s => s.win === a.id) ? a.id : null;
    p.sensors.push({ name: win ? nameOf(S.wins.get(win)) : `Sensor ${p.sensors.length + 1}`, win, invert: p.sensors.length ? !!p.sensors[p.sensors.length - 1].invert : false });
    changed(w);
  }
  async function removeSensor(w, j) {
    const p = P(w);
    if ((p.steps.length || p.runs.length) && !await dialog({ title: 'Remove sensor', intro: `Remove ${sensorName(p, j)} and its values in every load step and run?`, fields: [], ok: 'Remove' })) return;
    p.sensors.splice(j, 1);
    for (const x of [...p.steps, ...p.runs]) for (const k of ['src', 'hand', 'model']) if (Array.isArray(x[k])) x[k].splice(j, 1);
    changed(w);
  }

  /* ---------- checks and notes ---------- */
  function checksTable(res, group) {
    const cs = res.checks.filter(c => c.group === group);
    if (!cs.length) return null;
    return [heading('Checks'), table('lt-checks', [tr([th('Check'), th('Result', T), th('Limit', T), th('')])],
      cs.map(c => tr([td(c.label), td(c.value, T), td(c.limit || 'none set', T), td(c.ok == null ? '' : c.ok ? 'met' : 'not met', { class: c.ok == null ? '' : c.ok ? 'lt-ok' : 'lt-off' })])))];
  }
  const notesList = ns => ns.length ? h('ul', { class: 'cab-warn' }, ...ns.map(t => h('li', {}, t))) : null;
  const srcText = src => { const a = (src || []).map(x => x === 'hand' ? 'typed' : x == null ? '–' : 'W' + x); return a.every(x => x === 'typed') ? 'typed in' : a.join(' '); };
  // the row buttons of a step or run: edit, move up and down, remove
  function rowActions(w, list, i, edit, what) {
    const move = d => () => { const j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; changed(w); };
    const del = async () => { if (await dialog({ title: `Remove ${what}`, intro: `Remove ${list[i].name}?`, fields: [], ok: 'Remove' })) { list.splice(i, 1); changed(w); } };
    return h('span', { class: 'lt-acts' }, btn('Edit…', `Change this ${what}`, edit), btn('↑', 'Move up', move(-1)), btn('↓', 'Move down', move(1)), btn('×', `Remove this ${what}`, del));
  }

  /* ---------- Static load steps ---------- */
  function staticPane(w, v) {
    const p = P(w), r = v.res;
    if (!p.sensors.length) return [hint('Add the sensors first, in the Sensors tab.')];
    if (!p.steps.length) return [hint('No load steps yet. Zoom a sensor window to the time a load stood still, after the deflection had settled, then choose Add load step… (the hold starts as the visible part). For readings by total station or levelling, choose Typed in for those sensors.')];
    const steps = table('lt-steps', [tr([th('#'), th('Load step', T), th('Load', T), th('Hold (s)'), th('Zero (s)'), th('Signals', T), th('')])],
      p.steps.map((st, i) => tr([td(String(i + 1)), td(st.name + (st.unload && !/unload/i.test(st.name) ? ' (unloaded)' : ''), T), td(st.load || '', T), td(`${sec(st.hold[0])} to ${sec(st.hold[1])}`),
        td(st.zero && st.zero[1] > st.zero[0] ? `${sec(st.zero[0])} to ${sec(st.zero[1])}` : 'none'), td(srcText(st.src), T), td(rowActions(w, p.steps, i, () => stepDialog(w, i), 'load step'))])));
    // the deflections: per step, measured, model and ratio (unloaded: residual, the largest before and the recovery)
    const rmax = +p.ratioMax || 0, rec = +p.recoveryMin || 0, notes = [...r.notes];
    const head1 = [th('Sensor', { rowspan: 2 }), ...r.steps.map(st => th(st.name, { colspan: 3, class: 'lt-grp', title: st.load || '' }))];
    const head2 = r.steps.flatMap(st => (st.unload ? ['Residual', 'Largest', 'Recovery %'] : ['Measured', 'Model', 'Ratio']).map((t, k) => th(t, k ? {} : { class: 'lt-first' })));
    const rows = p.sensors.map((s, j) => tr([td(sensorName(p, j)), ...r.steps.flatMap((st, i) => {
      const c = st.cells[j], P0 = p.steps[i];
      if (c.err) notes.push(`${sensorName(p, j)}, ${st.name}: ${c.err}`);
      if (c.drift != null && Math.abs(c.drift) > Math.max(0.05, 0.1 * Math.abs(c.value))) notes.push(`${sensorName(p, j)}, ${st.name}: the deflection changed by ${mm(c.drift)} mm during the hold, so the load or the reading had not settled`);
      const meas = c.src === 'hand' ? numInput(P0, 'hand', j, `${sensorName(p, j)}, ${st.name}, reading`) : h('span', { title: c.err || `${winName(c.src)}${c.drift != null ? `, change during the hold ${mm(c.drift)} mm` : ''}` }, c.err ? '–' : mm(c.value));
      if (st.unload) {
        const gov = st.governs === j, ok = gov && rec > 0 && c.recovery != null ? c.recovery >= rec : null;
        return [td(meas, { class: 'lt-first' }), td(mm(c.max), { title: c.maxStep ? `in ${c.maxStep}` : '' }),
          td(c.recovery == null ? '–' : c.recovery.toFixed(1), { class: (gov ? 'lt-gov ' : '') + (ok == null ? '' : ok ? 'lt-ok' : 'lt-off'), title: gov ? 'The sensor with the largest deflection: it is checked' : '' })];
      }
      const ok = rmax > 0 && c.ratio != null ? c.ratio <= rmax : null;
      return [td(meas, { class: 'lt-first' }), td(numInput(P0, 'model', j, `${sensorName(p, j)}, ${st.name}, model`)), td(c.ratio == null ? '–' : c.ratio.toFixed(2), { class: ok == null ? '' : ok ? 'lt-ok' : 'lt-off' })];
    })]));
    return [...(checksTable(r, 'static') || []), heading('Load steps'), steps, heading('Deflections (mm)'), h('div', { class: 'lt-scroll' }, table('lt-mx', [tr(head1), tr(head2)], rows)),
      hint('Measured: the mean over the hold less the mean over the zero. Type the model\'s deflection (from MIDAS, for example) in the Model cells. Unloaded steps give the residual and the recovery against the largest deflection since the last unloading; the sensor with the largest deflection (bold) is checked.'),
      notesList(notes)];
  }
  // a cell for a number typed in: a reading (hand) or the model's deflection (model)
  function numInput(st, key, j, label) {
    const inp = h('input', { class: 'geo-cell lt-num', type: 'number', step: 'any', 'aria-label': label });
    const a = st[key] || [], val = a[j];
    inp.value = val == null ? '' : String(val);
    inp.onchange = () => {
      if (!Array.isArray(st[key])) st[key] = [];
      st[key][j] = inp.value === '' ? null : +inp.value;
      const w = winOfEl(inp); if (w) changed(w);
    };
    return inp;
  }
  const winOfEl = el => { for (const w of S.wins.values()) { const v = views.get(w); if (v && v.root.contains(el)) return w; } return null; };

  /* ---------- Truck runs ---------- */
  function dynamicPane(w, v) {
    const p = P(w), r = v.res;
    if (!p.sensors.length) return [hint('Add the sensors first, in the Sensors tab.')];
    if (!p.runs.length) return [hint('No truck runs yet. Zoom a sensor window to one crossing, with a second or more at rest before the truck enters, then choose Add truck run… (the run starts as the visible part). Mark a run at crawl speed as Crawl run: it is the static deflection the other runs are compared with.')];
    const refText = x => x.ref === 'lowpass' || (x.ref === 'auto' && !x.refRun) ? `low-pass ${p.fc} Hz` : x.refName;
    const runs = table('lt-runs', [tr([th('#'), th('Run', T), th('Speed (km/h)'), th('Range (s)'), th('Static from', T), th('Signals', T), th('DAF'), th('')])],
      p.runs.map((x, i) => { const rr = r.runs[i]; return tr([td(String(i + 1)), td(x.name + (x.crawl && !/crawl/i.test(x.name) ? ' (crawl)' : ''), T), td(x.speed == null || x.speed === '' ? '' : String(x.speed)), td(`${sec(x.range[0])} to ${sec(x.range[1])}`),
        td(rr.crawl && x.ref === 'auto' ? 'reference' : refText(rr), T), td(srcText(x.src), T), td(rr.daf == null || (rr.crawl && x.ref === 'auto') ? '–' : rr.daf.toFixed(3)), td(rowActions(w, p.runs, i, () => runDialog(w, i), 'run'))]); }));
    const notes = [...r.notes];
    const head1 = [th('Sensor', { rowspan: 2 }), ...r.runs.map(x => th(x.name, { colspan: 3, class: 'lt-grp' }))];
    const head2 = r.runs.flatMap(() => ['Peak', 'Static', 'DAF'].map((t, k) => th(t, k ? {} : { class: 'lt-first' })));
    const rows = p.sensors.map((s, j) => tr([td(sensorName(p, j)), ...r.runs.flatMap(x => {
      const c = x.cells[j];
      if (c.err) { notes.push(`${sensorName(p, j)}, ${x.name}: ${c.err}`); return [td('–', { class: 'lt-first', title: c.err }), td('–'), td('–')]; }
      const gov = x.governs === j;
      return [td(mm(c.peak), { class: 'lt-first', title: `at ${sec(c.tPeak)} s` }), td(mm(c.stat), { title: x.refRun ? `peak of ${x.refName}` : `peak of the run low-passed at ${p.fc} Hz` }),
        td(c.daf == null ? '–' : c.daf.toFixed(3), { class: gov ? 'lt-gov' : '', title: gov ? 'The sensor with the largest static deflection: its DAF is the run\'s' : '' })];
    })]));
    return [...(checksTable(r, 'dynamic') || []), heading('Truck runs'), runs, heading('Deflections (mm)'), h('div', { class: 'lt-scroll' }, table('lt-mx', [tr(head1), tr(head2)], rows)),
      hint(`Peak: the largest deflection of the run, zeroed on its first ${p.zeroSec} s. Static: the peak of the crawl run, or of this run low-passed at ${p.fc} Hz (Test data…), which removes the vibration and keeps the slow deflection under the truck. DAF = peak / static; the sensor with the largest static deflection (bold) gives the run's DAF.`),
      notesList(notes)];
  }

  /* ---------- dialogs ---------- */
  async function testData(w) {
    const p = P(w), x = await dialog({ title: 'Load test data', intro: 'The test and the limits of its checks. A limit of 0 is not checked.', fields: [
      { key: 'name', label: 'Name', type: 'text', value: p.name || '', hint: 'e.g. the bridge and the span' },
      { type: 'section', label: 'Static load steps' },
      { key: 'span', label: 'Span L (m)', type: 'number', value: p.span || 0, min: 0, hint: 'for the deflection limit' },
      { key: 'limitDiv', label: 'Deflection limit: span divided by', type: 'number', value: p.limitDiv || 0, min: 0, hint: 'N of L / N' },
      { key: 'ratioMax', label: 'Measured / model, at most', type: 'number', value: p.ratioMax || 0, min: 0, step: 0.01 },
      { key: 'recoveryMin', label: 'Recovery after unloading, at least (%)', type: 'number', value: p.recoveryMin || 0, min: 0, max: 100 },
      { type: 'section', label: 'Truck runs' },
      { key: 'allowance', label: 'Dynamic load allowance of the design (%)', type: 'number', value: p.allowance || 0, min: 0, hint: 'the dynamic increment, DAF − 1, is checked against it' },
      { key: 'fc', label: 'Low-pass for the static part (Hz)', type: 'number', value: p.fc, min: 0, hint: 'below the first natural frequency, about half of it' },
      { key: 'zeroSec', label: 'At rest at the start of a run (s)', type: 'number', value: p.zeroSec, min: 0, hint: 'each run is zeroed on its first seconds' }],
      validate: x => x.fc != null && x.fc < 0 ? 'The low-pass cannot be negative' : null });
    if (!x) return;
    for (const k of ['span', 'limitDiv', 'ratioMax', 'recoveryMin', 'allowance', 'fc', 'zeroSec']) x[k] = x[k] == null ? 0 : x[k];
    Object.assign(p, x, { name: (x.name || '').trim() });
    changed(w);
  }

  // the window that is to pick what orig is to ref: the same channel in another recording. Their source windows are
  // matched by the distance between window numbers, then the same tools (Integrate, …) are followed down from there.
  const rootOf = x => { while (x.parents.length && S.wins.get(x.parents[0])) x = S.wins.get(x.parents[0]); return x; };
  const chainOf = x => { const c = []; while (x.parents.length && S.wins.get(x.parents[0])) { c.unshift(x.op && x.op.type); x = S.wins.get(x.parents[0]); } return c; };
  function counterpart(orig, ref, pick) {
    let x = S.wins.get(rootOf(orig).id + rootOf(pick).id - rootOf(ref).id);
    for (const t of chainOf(orig)) { if (!x) return null; x = [...x.children].map(id => S.wins.get(id)).find(c => c && c.op && c.op.type === t && c.kind === '1d'); }
    return isTime(x) ? x : null;
  }
  const viewRange = x => [+x.view.x0.toFixed(3), +x.view.x1.toFixed(3)];
  const startRange = x => { const d = x.data, len = (d.y.length - 1) * d.dx; return [+d.x0.toFixed(3), +(d.x0 + Math.min(5, 0.1 * len)).toFixed(3)]; };
  // the per-sensor signal fields; the first sensor's signal moves the others to the same recording (onFirst: its window
  // changed to another recording)
  function signalFields(p, src, hand, typed) {
    const opts = [...timeWins().map(x => [String(x.id), optLabel(x)]), ...(typed ? [['hand', 'Typed in (mm)']] : [])];
    return p.sensors.flatMap((s, j) => {
      const val = src[j] == null ? '' : String(src[j]), o = opts.some(x => x[0] === val) || val === '' ? opts : [[val, winName(+val)], ...opts];
      return [{ key: 's' + j, label: sensorName(p, j), type: 'select', options: val === '' ? [['', '(choose)'], ...o] : o, value: val },
        ...(typed ? [{ key: 'v' + j, label: `${sensorName(p, j)}: reading (mm)`, type: 'number', value: hand[j] ?? '', show: v => v['s' + j] === 'hand' }] : [])];
    });
  }
  function followFirst(p, state, onRecording) {
    return (vals, inp) => {
      const a = state.first, b = vals.s0; state.first = b;
      const A = S.wins.get(+a), B = S.wins.get(+b);
      if (!A || !B || a === b) return;
      for (let j = 1; j < p.sensors.length; j++) {
        const cur = S.wins.get(+vals['s' + j]), c = cur && counterpart(cur, A, B);
        if (c && [...inp['s' + j].options].some(o => o.value === String(c.id))) inp['s' + j].value = String(c.id);
      }
      if (rootOf(A) !== rootOf(B) && onRecording) onRecording(B, inp);
    };
  }
  const firstWin = src => { for (const id of src) { const x = typeof id === 'number' && S.wins.get(id); if (isTime(x)) return x; } return isTime(S.active) ? S.active : null; };
  const setPair = (inp, k0, k1, r) => { inp[k0].value = String(r[0]); inp[k1].value = String(r[1]); inp[k0].dispatchEvent(new Event('input')); };
  const srcOf = (p, x) => p.sensors.map((_, j) => x['s' + j] === 'hand' ? 'hand' : x['s' + j] === '' || x['s' + j] == null ? null : +x['s' + j]);

  async function stepDialog(w, i) {
    const p = P(w); if (!p.sensors.length) throw new Error('Add the sensors first, in the Sensors tab.');
    const old = i != null ? p.steps[i] : null, prev = p.steps[p.steps.length - 1];
    const src = old ? old.src : prev ? prev.src : p.sensors.map(s => s.win == null ? 'hand' : s.win), hand = old && old.hand || [];
    const fw = firstWin(src), hold = old ? old.hold : fw ? viewRange(fw) : [0, 0], zero = old ? old.zero || [0, 0] : prev ? prev.zero : fw ? startRange(fw) : [0, 0];
    const state = { first: src[0] == null ? '' : String(src[0]) };
    const x = await dialog({ title: old ? 'Load step' : 'Add load step', intro: 'The hold is the time the load stood still, after the deflection had settled; the zero is a time before loading (both 0: the readings are zeroed already). Choosing the first sensor\'s signal moves the others to the same recording.',
      fields: [
        { key: 'name', label: 'Name', type: 'text', value: old ? old.name : `Step ${p.steps.filter(s => !s.unload).length + 1}` },
        { key: 'load', label: 'Load', type: 'text', value: old ? old.load || '' : '', hint: 'e.g. 2 trucks of 30 t at midspan' },
        { key: 'unload', label: 'Load removed: this step gives the residual deflection', type: 'check', value: old ? old.unload : false },
        { type: 'section', label: 'Times (s)' },
        { key: 'h0', label: 'Hold from', type: 'number', value: hold[0] }, { key: 'h1', label: 'Hold to', type: 'number', value: hold[1] },
        { key: 'z0', label: 'Zero from', type: 'number', value: zero[0] }, { key: 'z1', label: 'Zero to', type: 'number', value: zero[1] },
        { type: 'section', label: 'Signals' }, ...signalFields(p, src, hand, true)],
      onChange: followFirst(p, state, (B, inp) => { setPair(inp, 'h0', 'h1', viewRange(B)); setPair(inp, 'z0', 'z1', startRange(B)); }),
      extra: [{ label: 'Hold = the view', run: (vals, inp) => { const x = S.wins.get(+vals.s0) || firstWin(srcOf(p, vals)); if (x) setPair(inp, 'h0', 'h1', viewRange(x)); } }],
      validate: x => !x.name.trim() ? 'Give the step a name' : !(x.h1 > x.h0) ? 'The hold must end after it starts' : x.z1 < x.z0 ? 'The zero must end after it starts'
        : p.sensors.some((_, j) => x['s' + j] === '') ? 'Choose a signal for every sensor (or Typed in)' : p.sensors.some((_, j) => x['s' + j] === 'hand' && x['v' + j] == null) ? 'Type in the reading of every sensor marked Typed in' : null });
    if (!x) return;
    const st = Object.assign(old || { id: p.nextId++, model: [] }, { name: x.name.trim(), load: x.load.trim(), unload: !!x.unload, hold: [x.h0, x.h1], zero: [x.z0 || 0, x.z1 || 0],
      src: srcOf(p, x), hand: p.sensors.map((_, j) => x['s' + j] === 'hand' ? x['v' + j] : null) });
    if (!old) p.steps.push(st);
    changed(w); showTab(w, 'static');
  }

  async function runDialog(w, i) {
    const p = P(w); if (!p.sensors.length) throw new Error('Add the sensors first, in the Sensors tab.');
    const old = i != null ? p.runs[i] : null, prev = p.runs[p.runs.length - 1], prevStep = p.steps[p.steps.length - 1];
    const src = old ? old.src : prev ? prev.src : prevStep ? prevStep.src.map(x => x === 'hand' ? null : x) : p.sensors.map(s => s.win);
    const fw = firstWin(src), range = old ? old.range : fw ? viewRange(fw) : [0, 0];
    const crawls = p.runs.filter(r => r.crawl && r !== old).map(r => [String(r.id), `${r.name} (crawl run)`]);
    const state = { first: src[0] == null ? '' : String(src[0]) };
    const x = await dialog({ title: old ? 'Truck run' : 'Add truck run', intro: 'The range is one crossing, with time at rest before the truck enters. Choosing the first sensor\'s signal moves the others to the same recording.',
      fields: [
        { key: 'name', label: 'Name', type: 'text', value: old ? old.name : `Run ${p.runs.length + 1}` },
        { key: 'speed', label: 'Speed (km/h)', type: 'number', value: old ? old.speed ?? '' : '', min: 0 },
        { key: 'crawl', label: 'Crawl run: the static deflection for the DAF of the other runs', type: 'check', value: old ? old.crawl : !p.runs.some(r => r.crawl) },
        { key: 'ref', label: 'Static deflection from', type: 'select', value: old ? String(old.ref || 'auto') : 'auto',
          options: [['auto', 'The crawl run (else the low-pass)'], ['lowpass', `This run, low-passed at ${p.fc} Hz`], ...crawls], show: v => !v.crawl },
        { type: 'section', label: 'Range (s)' },
        { key: 'r0', label: 'From', type: 'number', value: range[0] }, { key: 'r1', label: 'To', type: 'number', value: range[1] },
        { type: 'section', label: 'Signals' }, ...signalFields(p, src, [], false)],
      onChange: followFirst(p, state, (B, inp) => setPair(inp, 'r0', 'r1', viewRange(B))),
      extra: [{ label: 'Range = the view', run: (vals, inp) => { const x = S.wins.get(+vals.s0) || firstWin(srcOf(p, vals)); if (x) setPair(inp, 'r0', 'r1', viewRange(x)); } }],
      validate: x => !x.name.trim() ? 'Give the run a name' : !(x.r1 > x.r0) ? 'The range must end after it starts' : p.sensors.some((_, j) => x['s' + j] === '') ? 'Choose a signal for every sensor' : null });
    if (!x) return;
    const r = Object.assign(old || { id: p.nextId++ }, { name: x.name.trim(), speed: x.speed, crawl: !!x.crawl, ref: x.crawl ? 'auto' : x.ref, range: [x.r0, x.r1], src: srcOf(p, x) });
    if (!old) p.runs.push(r);
    changed(w); showTab(w, 'dynamic');
  }

  /* ---------- results out ---------- */
  const n2 = v => v == null || !isFinite(v) ? '' : +v.toFixed(4);
  function exportRows(w) {
    const p = P(w), v = viewOf(w), r = v.res;
    if (!r) throw new Error('No results yet');
    const checks = [['Check', 'Result', 'Limit', 'Met'], ...r.checks.map(c => [c.label, c.value, c.limit || 'none set', c.ok == null ? '' : c.ok ? 'yes' : 'no'])];
    const test = [['Load test', p.name || ''], ['Span L (m)', p.span || ''], ['Deflection limit', p.span > 0 && p.limitDiv > 0 ? `span / ${p.limitDiv} = ${(p.span * 1000 / p.limitDiv).toFixed(2)} mm` : 'none set'],
      ['Measured / model, at most', p.ratioMax || 'none set'], ['Recovery, at least (%)', p.recoveryMin || 'none set'], ['Dynamic load allowance (%)', p.allowance || 'none set'],
      ['Low-pass for the static part (Hz)', p.fc], ['At rest at the start of a run (s)', p.zeroSec], ['Deflections', 'mm, downward positive']];
    const sensors = [['Sensor', 'Signal', 'Invert'], ...p.sensors.map((s, j) => [sensorName(p, j), s.win == null ? 'none' : winName(s.win), s.invert ? 'yes' : 'no'])];
    const steps = [['Load step', 'Load', 'Unloaded', 'Hold from (s)', 'Hold to (s)', 'Zero from (s)', 'Zero to (s)', 'Signals'],
      ...p.steps.map(st => [st.name, st.load || '', st.unload ? 'yes' : 'no', st.hold[0], st.hold[1], st.zero ? st.zero[0] : 0, st.zero ? st.zero[1] : 0, srcText(st.src)])];
    const sHead = [['Sensor', ...r.steps.flatMap(st => [st.name, '', ''])], ['', ...r.steps.flatMap(st => st.unload ? ['Residual (mm)', 'Largest (mm)', 'Recovery (%)'] : ['Measured (mm)', 'Model (mm)', 'Ratio'])]];
    const sRows = p.sensors.map((_, j) => [sensorName(p, j), ...r.steps.flatMap(st => { const c = st.cells[j]; return st.unload ? [n2(c.value), n2(c.max), n2(c.recovery)] : [n2(c.value), n2(c.model), n2(c.ratio)]; })]);
    const runs = [['Run', 'Speed (km/h)', 'Crawl', 'From (s)', 'To (s)', 'Static from', 'Signals', 'DAF', 'Sensor for the DAF'],
      ...p.runs.map((x, i) => { const rr = r.runs[i], ref = rr.crawl && x.ref === 'auto'; return [x.name, x.speed ?? '', x.crawl ? 'yes' : 'no', x.range[0], x.range[1], ref ? 'reference' : rr.refRun ? rr.refName : `low-pass ${p.fc} Hz`, srcText(x.src), ref ? '' : n2(rr.daf), ref || rr.governs < 0 ? '' : sensorName(p, rr.governs)]; })];
    const dHead = [['Sensor', ...r.runs.flatMap(x => [x.name, '', ''])], ['', ...r.runs.flatMap(() => ['Peak (mm)', 'Static (mm)', 'DAF'])]];
    const dRows = p.sensors.map((_, j) => [sensorName(p, j), ...r.runs.flatMap(x => { const c = x.cells[j]; return [n2(c.peak), n2(c.stat), n2(c.daf)]; })]);
    return { checks, test, sensors, steps, sHead, sRows, runs, dHead, dRows, notes: r.notes };
  }
  async function copy(w) {
    const t = exportRows(w), v = viewOf(w), of = g => t.checks.filter((_, i) => !i || v.res.checks[i - 1].group === g); // the header and the tab's checks
    const rows = v.tab === 'sensors' ? t.sensors : v.tab === 'static' ? [...of('static'), [], ...t.steps, [], ...t.sHead, ...t.sRows] : [...of('dynamic'), [], ...t.runs, [], ...t.dHead, ...t.dRows];
    await navigator.clipboard.writeText(rows.map(r => r.map(x => x == null ? '' : String(x)).join('\t')).join('\r\n'));
    toast('Table copied');
  }
  function excel(w) {
    const t = exportRows(w), bold = r => r.map(v => ({ v, bold: true }));
    download(UI.safeName(w.title) + '.xlsx', root.FORMATS.xlsx([
      { name: 'Checks', header: 0, widths: [34, 60, 30, 8], rows: [[{ v: w.title, bold: true }], [], ...t.test, [], bold(t.checks[0]), ...t.checks.slice(1), ...(t.notes.length ? [[], [{ v: 'Notes', bold: true }], ...t.notes.map(n => [n])] : [])] },
      { name: 'Static', header: 0, widths: [24, 16, 14, 14, 14, 14, 14, 14], rows: [bold(t.steps[0]), ...t.steps.slice(1), [], ...t.sHead.map(bold), ...t.sRows] },
      { name: 'Truck runs', header: 0, widths: [24, 14, 14, 12, 12, 18, 18, 10, 18], rows: [bold(t.runs[0]), ...t.runs.slice(1), [], ...t.dHead.map(bold), ...t.dRows] },
      { name: 'Sensors', widths: [24, 50, 8], rows: t.sensors }]));
  }

  /* ---------- commands ---------- */
  function newLoadTest(ws, o = {}) {
    const dw = S.desktop.clientWidth || 1000, dh = S.desktop.clientHeight || 700, rw = Math.min(1100, dw - 20), rh = Math.min(660, dh - 20);
    const p = Object.assign(defaults(), o.params || {});
    if (!o.params && ws && ws.length) p.sensors = ws.map(x => ({ name: nameOf(x), win: x.id, invert: false }));
    const w = APP.createWindow({ kind: 'display', title: OPS.loadtest.label(p), op: { type: 'loadtest', params: p }, parents: [],
      rect: o.rect || { x: Math.max(0, dw - rw - 10), y: Math.max(0, (dh - rh) / 4), w: rw, h: rh } });
    w.ltLabel = w.title;
    const v = viewOf(w); v.tab = o.tab || 'sensors'; w.display.ltTab = v.tab; buildTabs(w, v);
    syncParents(w); APP.queueCompute(w); APP.emit();
    if (!o.quiet) toast(p.sensors.length ? 'Load test: check the sensors (Invert for those that read downward as negative), then add the load steps and the truck runs' : 'Load test: add the sensors, then the load steps and the truck runs');
    return w;
  }
  function fromSelection() {
    const sel = root.CONTROL && root.CONTROL.visible() ? root.CONTROL.selected().filter(isTime) : [];
    return newLoadTest(sel.length ? sel : isTime(S.active) ? [S.active] : []);
  }
  // Help ▸ Examples: a 30 m span with three displacement sensors (reading downward as negative): a static test in one
  // recording (two load steps and the unloading) and two truck runs, each in a file of its own
  function example() {
    const dw = S.desktop.clientWidth || 1000, dh = S.desktop.clientHeight || 700, left = Math.min(600, Math.round(dw * 0.42)), cw = left / 3, ch = dh / 3;
    const L = 30, at = [7.5, 15, 22.5], names = ['D1 quarter span', 'D2 midspan', 'D3 three-quarter span'], base = { L, at, noise: 0.005, flip: true };
    const sets = [
      { title: 'Static test', fs: 10, y: LM.simulate(Object.assign({}, base, { fs: 10, seconds: 620, D: 11.6, offset: [2.1, -0.7, 1.4], seed: 3,
        phases: [{ t: 60, load: 0 }, { t: 90, load: 0.5 }, { t: 240, load: 0.5 }, { t: 270, load: 1 }, { t: 420, load: 1 }, { t: 450, load: 0.04 }, { t: 620, load: 0.04 }] })) },
      ...[[5, 'Run 1, crawl 5 km/h', 11], [40, 'Run 2, 40 km/h', 12]].map(([v, title, seed]) => ({ title, fs: 100,
        y: LM.simulate(Object.assign({}, base, { fs: 100, seconds: 3 + L / (v / 3.6) + 6, D: 4.2, v, f1: 3.2, zeta: 0.02, before: 3, bounce: 6e-5 * v * v, fBounce: 2.3, offset: [0.4, 1.1, -0.3], seed })) }))];
    const wins = sets.map((s, c) => s.y.map((y, k) => APP.createWindow({ kind: '1d', title: `${s.title}: ${names[k]}`, source: { type: 'generator' },
      data: { y, x0: 0, dx: 1 / s.fs, xUnit: 's', yUnit: 'mm' }, rect: { x: c * cw, y: k * ch, w: cw - 2, h: ch - 2 } })));
    const ids = wins.map(ws => ws.map(x => x.id)), end = k => +((sets[k].y[0].length - 1) / sets[k].fs).toFixed(2);
    return newLoadTest(null, { tab: 'static', rect: { x: left, y: 0, w: dw - left, h: dh }, params: Object.assign(defaults(), {
      name: '30 m span (example)', span: L, limitDiv: 800, ratioMax: 1, recoveryMin: 80, allowance: 30, nextId: 6,
      sensors: names.map((name, k) => ({ name, win: ids[0][k], invert: true })),
      steps: [{ id: 1, name: 'Step 1', load: '1 truck at midspan (50 %)', hold: [100, 230], zero: [0, 50], src: ids[0], hand: [], model: [4.64, 6.75, 4.64] },
        { id: 2, name: 'Step 2', load: '2 trucks at midspan (100 %)', hold: [280, 410], zero: [0, 50], src: ids[0], hand: [], model: [9.28, 13.5, 9.28] },
        { id: 3, name: 'Unloaded', load: 'trucks off the span', unload: true, hold: [480, 610], zero: [0, 50], src: ids[0], hand: [], model: [] }],
      runs: [{ id: 4, name: 'Crawl', speed: 5, crawl: true, ref: 'auto', range: [0, end(1)], src: ids[1] }, { id: 5, name: '40 km/h', speed: 40, crawl: false, ref: 'auto', range: [0, end(2)], src: ids[2] }] }),
      quiet: true });
  }
  const EXAMPLE = 'Bridge load test: static steps and truck runs';
  function runExample() {
    const w = example();
    toast('Load test of a 30 m span: three displacement sensors in two load steps, after unloading and in two truck runs. The limits in Test data… are example values: enter those of your guideline.');
    return w;
  }

  const m3d = UI.MENUS.find(m => m.label === '3D tools');
  if (m3d) m3d.items.push({ label: 'Load test evaluation…', run: () => fromSelection() });
  UI.EXAMPLES[EXAMPLE] = runExample;
  const exMenu = UI.findItem('Help', 'Examples'); if (exMenu && exMenu.sub) exMenu.sub.push({ label: EXAMPLE, run: runExample });
  root.CONTROL_EXTRA = (prev => ws => (prev ? prev(ws) : []).concat([{ label: 'Load test with the selected signals', en: () => ws.some(isTime), run: () => newLoadTest(ws.filter(isTime)) }]))(root.CONTROL_EXTRA);
  const prevExtra = UI.extraWindowItems;
  UI.extraWindowItems = w => {
    const out = prevExtra ? prevExtra(w) : [];
    if (w.op && w.op.type === 'loadtest') out.unshift({ label: 'Test data…', run: () => testData(w) }, { label: 'Add load step…', run: () => stepDialog(w) }, { label: 'Add truck run…', run: () => runDialog(w) },
      { label: 'Copy table', run: () => copy(w) }, { label: 'Save as Excel…', run: () => excel(w) }, '-');
    return out;
  };

  root.LOADTEST = { newLoadTest, example: runExample };
})(window);
