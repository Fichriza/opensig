/* Model (finite element) modes for the Geometry window's Modes tab: the natural frequencies and mode shapes of a
   model, read from text (MIDAS Civil result tables copied or saved as text, or any table of node, mode and UX, UY, UZ),
   and their comparison with the measured modes: the model's shape at the measured DOFs, the MAC between every measured
   and every model mode, a pairing by the highest MAC, and the difference of the frequencies.
   Tables are read by their headers, so the columns may come in any order:
   - shapes: a header with Node and UX / UY / UZ (or DX / DY / DZ, U1 / U2 / U3); the mode from a Mode column, or from
     a line "Mode 3" above the block; rotations are left out;
   - frequencies: a header with Mode and a column in cycle/sec or Hz, in rad/sec, or the period in sec; a header over
     two lines (as in a MIDAS output file) is joined.
   Cells are split at tabs, semicolons, commas or spaces; a decimal comma is read as a point. */
(function (root) {
  'use strict';

  /* ---------- reading ---------- */
  function num(s) {
    let t = String(s).trim().replace(/^\+/, '');
    if (/^-?\d+,\d+([eE][-+]?\d+)?$/.test(t)) t = t.replace(',', '.'); // a decimal comma
    return /^-?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(t) ? +t : NaN;
  }
  function cellsOf(line) {
    const t = line.replace(/\s+$/, '');
    if (t.includes('\t')) return t.split('\t').map(s => s.trim());
    if (t.includes(';')) return t.split(';').map(s => s.trim());
    // commas separate cells, unless the line is split by spaces and every comma sits between digits (decimal commas)
    if (/,/.test(t) && (!/\s/.test(t.trim()) || /(^|\D),|,(\D|$)/.test(t))) return t.split(',').map(s => s.trim());
    return t.trim().split(/\s+/).map(s => s.replace(/[,;]$/, ''));
  }
  const key = s => String(s).toLowerCase().replace(/\(.*?\)/g, '').replace(/[\s_.\-:#]/g, '');
  const NODE = ['node', 'nodeno', 'nodeid', 'nodenumber', 'joint', 'point'];
  const MODE = ['mode', 'modeno', 'modenumber', 'modes'];
  const AXES = { x: ['ux', 'dx', 'u1'], y: ['uy', 'dy', 'u2'], z: ['uz', 'dz', 'u3'] }; // not X, Y, Z: those are coordinates
  // a shape header: {node, mode?, x?, y?, z?} column indices
  function shapeHeader(cells) {
    const ks = cells.map(key), node = ks.findIndex(k => NODE.includes(k));
    if (node < 0) return null;
    const col = { node, mode: ks.findIndex(k => MODE.includes(k)) };
    for (const a of ['x', 'y', 'z']) col[a] = ks.findIndex(k => AXES[a].includes(k));
    return col.x >= 0 || col.y >= 0 || col.z >= 0 ? col : null;
  }
  // a frequency header: {mode, hz?, rad?, period?}
  function freqHeader(cells) {
    const raw = cells.map(c => String(c).toLowerCase()), mode = raw.findIndex(c => MODE.includes(key(c)));
    if (mode < 0) return null;
    const col = { mode, hz: -1, rad: -1, period: -1 };
    raw.forEach((c, i) => {
      if (i === mode) return;
      if (/cycle|hz/.test(c)) { if (col.hz < 0) col.hz = i; }
      else if (/rad/.test(c)) { if (col.rad < 0) col.rad = i; }
      else if (/period|^\(?sec\)?$/.test(c)) { if (col.period < 0) col.period = i; }
    });
    return col.hz >= 0 || col.rad >= 0 || col.period >= 0 ? col : null;
  }
  const isUnits = cells => cells.length > 0 && cells.every(c => !Number.isFinite(num(c))) && cells.some(c => /^\(.*\)$/.test(c));
  const intOf = s => { const m = /(\d+)/.exec(String(s)); return m ? +m[1] : null; };

  // text → { modes: [{ n, f (Hz or null), u: Map(node → [x, y, z]) }], notes: [] }
  function parse(text) {
    const lines = String(text || '').split(/\r\n|\r|\n/), modes = new Map(), notes = [];
    const get = n => { if (!modes.has(n)) modes.set(n, { n, f: null, u: new Map() }); return modes.get(n); };
    let sh = null, fh = null, block = null;
    for (let li = 0; li < lines.length; li++) {
      const line = lines[li]; if (!line.trim()) continue;
      const cells = cellsOf(line);
      const s = shapeHeader(cells), f = s ? null : freqHeader(cells);
      if (s) { sh = s; fh = null; continue; }
      if (f) {
        fh = f; sh = null;
        const next = li + 1 < lines.length ? cellsOf(lines[li + 1]) : [];
        if (isUnits(next)) { // a header over two lines: each unit joins the name above it
          let merged;
          if (line.includes('\t')) merged = cells.map((c, i) => c + ' ' + (next[i] || ''));
          else { // spaces: by position on the line
            const toks = s => [...s.matchAll(/\S+/g)].map(m => ({ s: m[0], c: m.index + m[0].length / 2 })), H = toks(line);
            merged = H.map(t => t.s);
            for (const u of toks(lines[li + 1])) { let b = 0; H.forEach((t, i) => { if (Math.abs(t.c - u.c) < Math.abs(H[b].c - u.c)) b = i; }); merged[b] += ' ' + u.s; }
          }
          fh = freqHeader(merged) || f; li++;
        }
        continue;
      }
      if (sh) {
        const node = num(cells[sh.node]);
        if (Number.isInteger(node)) {
          const n = sh.mode >= 0 ? intOf(cells[sh.mode]) : block ?? 1;
          if (n != null) {
            const v = ['x', 'y', 'z'].map(a => { const x = sh[a] >= 0 ? num(cells[sh[a]]) : 0; return Number.isFinite(x) ? x : 0; });
            get(n).u.set(node, v);
          }
          continue;
        }
        sh = null;
      }
      if (fh) {
        const n = num(cells[fh.mode]);
        if (Number.isInteger(n)) {
          const at = c => c >= 0 ? num(cells[c]) : NaN, hz = at(fh.hz), rad = at(fh.rad), T = at(fh.period);
          const fr = hz > 0 ? hz : rad > 0 ? rad / (2 * Math.PI) : T > 0 ? 1 / T : null;
          if (fr) get(n).f = +fr.toPrecision(8);
          continue;
        }
        fh = null;
      }
      const m = /\bmode\s*(?:no\.?|number|shape)?\s*[:#=]?\s*(\d+)\b/i.exec(line); // "Mode 3" above a block of shapes
      if (m) block = +m[1];
    }
    const out = [...modes.values()].filter(m => m.u.size || m.f).sort((a, b) => a.n - b.n);
    if (out.length && !out.some(m => m.u.size)) notes.push('No mode shapes found: only the frequencies can be compared.');
    if (out.some(m => m.u.size && m.f == null)) notes.push(`No frequency for mode ${out.filter(m => m.u.size && m.f == null).map(m => m.n).join(', ')}.`);
    return { modes: out, notes };
  }

  /* ---------- comparing ---------- */
  // the model mode's motion at each measured DOF: u(node) · e(direction); ok[k] false when the node is not in the model
  function atDofs(u, dofs, dirOf) {
    const re = new Float64Array(dofs.length), ok = dofs.map(() => false);
    dofs.forEach((d, k) => {
      const v = u.get ? u.get(d.node) : u[d.node], e = v && dirOf(d);
      if (!v || !e) return;
      re[k] = v[0] * e[0] + v[1] * e[1] + v[2] * e[2]; ok[k] = true;
    });
    return { re, ok };
  }
  // MAC of a measured (complex) and a model (real) shape over the DOFs the model has
  function mac(a, b, ok) {
    let nr = 0, ni = 0, aa = 0, bb = 0;
    for (let k = 0; k < b.length; k++) {
      if (!ok[k]) continue;
      const ar = a.re[k], ai = a.im ? a.im[k] : 0;
      nr += ar * b[k]; ni += ai * b[k]; aa += ar * ar + ai * ai; bb += b[k] * b[k];
    }
    return aa > 0 && bb > 0 ? (nr * nr + ni * ni) / (aa * bb) : 0;
  }
  // measured: [{f, shape: {re, im}}], model: [{n, f, u}], dofs and dirOf(dof) → unit vector or null.
  // choice: { measured index: model index, or -1 for none } overrides the automatic pairing, which takes the pairs with
  // the highest MAC first, each mode once, down to minMac.
  function compare(measured, model, dofs, dirOf, choice = {}, minMac = 0.5) {
    const at = model.map(m => atDofs(m.u, dofs, dirOf));
    const M = measured.map(ms => at.map(x => mac(ms.shape, x.re, x.ok)));
    const used = dofs.map((_, k) => at.some(x => x.ok[k]));
    const pairs = measured.map(() => -1), taken = new Set();
    Object.entries(choice).forEach(([i, j]) => { if (+i < measured.length && j >= 0 && j < model.length && !taken.has(j)) { pairs[+i] = j; taken.add(j); } });
    const free = i => !(String(i) in choice);
    const cand = [];
    M.forEach((row, i) => row.forEach((x, j) => { if (free(i) && x >= minMac) cand.push([x, i, j]); }));
    cand.sort((a, b) => b[0] - a[0]);
    for (const [, i, j] of cand) if (pairs[i] < 0 && !taken.has(j)) { pairs[i] = j; taken.add(j); }
    const rows = measured.map((ms, i) => {
      const j = pairs[i], md = j >= 0 ? model[j] : null;
      return { i, j, f: ms.f, fModel: md ? md.f : null, mac: j >= 0 ? M[i][j] : null, diff: md && md.f > 0 ? (ms.f - md.f) / md.f * 100 : null, chosen: !free(i) };
    });
    return { M, rows, unpaired: model.map((_, j) => j).filter(j => !taken.has(j)), dofsUsed: used.filter(Boolean).length, missing: dofs.filter((d, k) => !used[k]).map(d => d.node) };
  }

  /* ---------- a model of the example bridge deck ---------- */
  // MIDAS-like text for the deck of GEOMATH.bridgeDeck: its four modes at the model's frequencies, and a lateral mode
  // the vertical sensors cannot see
  function deckModelText(geometry, o = {}) {
    const L = o.span || 30, B = o.width || 8, deck = geometry.nodes.filter(n => n.z === 0);
    const modes = o.modes || [
      { f: 3.05, k: 1, torsion: false }, { f: 4.95, k: 1, torsion: true }, { f: 6.40, k: 1, lateral: true },
      { f: 11.55, k: 2, torsion: false }, { f: 16.20, k: 2, torsion: true }];
    const r = v => (Math.abs(v) < 1e-12 ? 0 : v).toExponential(4);
    const lines = ['Mode\tFrequency (rad/sec)\tFrequency (cycle/sec)\tPeriod (sec)',
      ...modes.map((m, i) => `${i + 1}\t${(2 * Math.PI * m.f).toFixed(4)}\t${m.f.toFixed(4)}\t${(1 / m.f).toFixed(4)}`), '',
      'Node\tMode\tUX\tUY\tUZ\tRX\tRY\tRZ'];
    modes.forEach((m, i) => deck.forEach(n => {
      const s = Math.sin(m.k * Math.PI * n.x / L), side = n.y > B / 2 ? 1 : -1;
      const uy = m.lateral ? s : 0, uz = m.lateral ? 0 : s * (m.torsion ? side : 1);
      lines.push(`${n.id}\tMode ${i + 1}\t${r(0)}\t${r(uy)}\t${r(uz)}\t${r(0)}\t${r(0)}\t${r(0)}`);
    }));
    return lines.join('\n');
  }

  const FEMODES = { parse, atDofs, mac, compare, deckModelText, cellsOf, num };
  if (typeof module !== 'undefined' && module.exports) module.exports = FEMODES; else root.FEMODES = FEMODES;
})(typeof window !== 'undefined' ? window : globalThis);
