/* OpenSig MCP server, the part that needs no page: JSON-RPC 2.0 messages of the Model Context Protocol (initialize,
   ping, tools/list, tools/call), tool arguments checked against their inputSchema, and a window's values read as
   statistics plus a bounded number of points. js/mcp.js connects it to the windows; the tools are in js/mcp-tools.json. */
(function (root) {
  'use strict';

  const rpcOk = (id, result) => ({ jsonrpc: '2.0', id, result });
  const rpcError = (id, code, message) => ({ jsonrpc: '2.0', id: id === undefined ? null : id, error: { code, message } });
  const textResult = (value, isError) => Object.assign({ content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value) }] }, isError ? { isError: true } : {});

  // the version asked for when this server speaks it, else the newest it speaks (the client then decides)
  const negotiate = (asked, versions) => versions.includes(asked) ? asked : versions[0];

  /* ---------- arguments ---------- */
  // the parts of JSON Schema the tools use: type (one or a list), required, properties, additionalProperties: false,
  // enum, minimum / maximum / exclusiveMinimum, items, minItems, anyOf
  function typeOf(v) { return v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v; }
  function fits(t, v) { const k = typeOf(v); return t === k || (t === 'number' && k === 'integer'); }
  function problem(schema, v, at) {
    if (!schema) return null;
    if (schema.anyOf) return schema.anyOf.some(s => !problem(s, v, at)) ? null : `${at} is not ${schema.description || 'a valid value'}`;
    if (schema.type) {
      const ts = [].concat(schema.type);
      if (!ts.some(t => fits(t, v))) return `${at} must be ${ts.map(t => (t === 'integer' || t === 'array' || t === 'object' ? 'an ' : 'a ') + t).join(' or ')}`;
    }
    if (schema.enum && !schema.enum.includes(v)) return `${at} must be one of ${schema.enum.map(e => JSON.stringify(e)).join(', ')}`;
    if (typeof v === 'number') {
      if (!Number.isFinite(v)) return `${at} must be a finite number`;
      if (schema.minimum != null && v < schema.minimum) return `${at} must be at least ${schema.minimum}`;
      if (schema.maximum != null && v > schema.maximum) return `${at} must be at most ${schema.maximum}`;
      if (schema.exclusiveMinimum != null && !(v > schema.exclusiveMinimum)) return `${at} must be more than ${schema.exclusiveMinimum}`;
    }
    if (Array.isArray(v)) {
      if (schema.minItems != null && v.length < schema.minItems) return `${at} needs at least ${schema.minItems} item${schema.minItems === 1 ? '' : 's'}`;
      if (schema.items) for (let i = 0; i < v.length; i++) { const p = problem(schema.items, v[i], `${at}[${i}]`); if (p) return p; }
    }
    if (typeOf(v) === 'object' && (schema.properties || schema.required)) {
      for (const k of schema.required || []) if (v[k] === undefined) return `${at === 'arguments' ? '' : at + '.'}${k} is required`;
      for (const [k, x] of Object.entries(v)) {
        const name = at === 'arguments' ? k : at + '.' + k;
        if (schema.properties && schema.properties[k]) { const p = problem(schema.properties[k], x, name); if (p) return p; }
        else if (schema.additionalProperties === false) return `${name} is not an argument here (it takes ${Object.keys(schema.properties || {}).join(', ') || 'none'})`;
      }
    }
    return null;
  }
  const checkArguments = (schema, args) => problem(schema, args, 'arguments');

  /* ---------- the server ---------- */
  // defs: mcp-tools.json; info: { name, title, version }; callTool(name, args): the tool's result ({ content, isError? })
  // or a value sent as JSON text; a thrown error becomes a result with isError, so the assistant reads why
  function createServer({ defs, info, callTool }) {
    const tools = new Map(defs.tools.map(t => [t.name, t]));
    async function one(m) {
      if (!m || typeof m !== 'object' || Array.isArray(m) || m.jsonrpc !== '2.0') return rpcError(m && m.id, -32600, 'Not a JSON-RPC 2.0 message');
      if (typeof m.method !== 'string') return null;   // a response: this server sends no requests
      if (m.id === undefined) return null;              // a notification (initialized, cancelled, ...): nothing to answer
      const p = m.params || {};
      switch (m.method) {
        case 'initialize':
          return rpcOk(m.id, { protocolVersion: negotiate(p.protocolVersion, defs.protocolVersions), capabilities: { tools: { listChanged: false } }, serverInfo: info, instructions: defs.instructions });
        case 'ping': return rpcOk(m.id, {});
        case 'tools/list': return rpcOk(m.id, { tools: defs.tools });
        case 'tools/call': {
          const t = tools.get(p.name);
          if (!t) return rpcError(m.id, -32602, `Unknown tool: ${p.name} (tools/list gives them)`);
          const args = p.arguments == null ? {} : p.arguments;
          const bad = checkArguments(t.inputSchema, args);
          if (bad) return rpcOk(m.id, textResult(bad, true));
          try {
            const r = await callTool(p.name, args);
            return rpcOk(m.id, r && Array.isArray(r.content) ? r : textResult(r === undefined ? null : r));
          } catch (e) { return rpcOk(m.id, textResult(e && e.message ? e.message : String(e), true)); }
        }
        default: return rpcError(m.id, -32601, 'Method not found: ' + m.method);
      }
    }
    // one message, or a batch (an array, protocol 2025-03-26) handled in order; null when there is nothing to answer
    async function handle(body) {
      if (!Array.isArray(body)) return one(body);
      const out = [];
      for (const m of body) { const r = await one(m); if (r) out.push(r); }
      return out.length ? out : null;
    }
    return { handle };
  }

  /* ---------- a window's values ---------- */
  const sig = (v, digits) => v == null || !Number.isFinite(v) ? null : +v.toPrecision(digits);
  // d: { y, x } or { y, x0, dx }. Statistics over from–to (X units) and at most maxPoints values: when there are more,
  // maxPoints/2 equal parts each give their lowest and highest value, in the order they come.
  function readValues(d, opts) {
    const o = opts || {}, y = d.y, n = y.length, maxPoints = o.maxPoints == null ? 200 : o.maxPoints;
    const xAt = i => d.x ? d.x[i] : (d.x0 || 0) + i * d.dx;
    let i0 = 0, i1 = n;
    if (o.from != null || o.to != null) {
      const a = o.from == null ? -Infinity : o.from, b = o.to == null ? Infinity : o.to;
      if (!(b >= a)) throw new Error('to must not be less than from');
      if (d.x) { while (i0 < n && !(d.x[i0] >= a)) i0++; i1 = i0; while (i1 < n && d.x[i1] <= b) i1++; }
      else {
        const x0 = d.x0 || 0, eps = 1e-9;
        i0 = Math.max(0, Math.ceil((a - x0) / d.dx - eps)); i1 = Math.min(n, Math.floor((b - x0) / d.dx + eps) + 1);
        if (!(i1 > i0)) i1 = i0 = Math.min(n, i0);
      }
    }
    let count = 0, sum = 0, sum2 = 0, min = Infinity, max = -Infinity, iMin = -1, iMax = -1;
    for (let i = i0; i < i1; i++) {
      const v = y[i]; if (!Number.isFinite(v)) continue;
      count++; sum += v; sum2 += v * v;
      if (v < min) { min = v; iMin = i; } if (v > max) { max = v; iMax = i; }
    }
    const mean = count ? sum / count : null, out = { count };
    if (i1 > i0) Object.assign(out, { from: xAt(i0), to: xAt(i1 - 1) });
    if (count) Object.assign(out, { min, xOfMin: xAt(iMin), max, xOfMax: xAt(iMax), mean, rms: Math.sqrt(sum2 / count),
      std: count > 1 ? Math.sqrt(Math.max(0, (sum2 - sum * mean) / (count - 1))) : 0 });
    if (maxPoints > 0 && i1 > i0) {
      const xs = [], ys = [], put = i => { xs.push(sig(xAt(i), 10)); ys.push(sig(y[i], 7)); };
      if (i1 - i0 <= maxPoints) for (let i = i0; i < i1; i++) put(i);
      else {
        const parts = Math.max(1, Math.floor(maxPoints / 2)), len = (i1 - i0) / parts;
        for (let k = 0; k < parts; k++) {
          const a = i0 + Math.floor(k * len), b = Math.min(i1, i0 + Math.floor((k + 1) * len));
          let lo = -1, hi = -1;
          for (let i = a; i < b; i++) { const v = y[i]; if (!Number.isFinite(v)) continue; if (lo < 0 || v < y[lo]) lo = i; if (hi < 0 || v > y[hi]) hi = i; }
          if (lo < 0) { put(a); continue; }                // a part of gaps only: one gap keeps it visible
          if (lo === hi) put(lo); else if (lo < hi) { put(lo); put(hi); } else { put(hi); put(lo); }
        }
        out.decimated = true;
      }
      out.x = xs; out.y = ys;
    }
    return out;
  }

  const MCPCORE = { createServer, checkArguments, negotiate, readValues, textResult, rpcError };
  if (typeof module !== 'undefined' && module.exports) module.exports = MCPCORE; else root.MCPCORE = MCPCORE;
})(typeof window !== 'undefined' ? window : globalThis);
