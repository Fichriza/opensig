'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const MCP = require('../js/mcpcore.js');
const DEFS = require('../js/mcp-tools.json');

const server = (callTool = async () => ({ ok: true })) => MCP.createServer({ defs: DEFS, info: { name: 'opensig', title: 'OpenSig', version: 'test' }, callTool });
const req = (id, method, params) => ({ jsonrpc: '2.0', id, method, params });

test('the tools file: unique names, an object schema each, a handler for each in mcp.js', () => {
  const names = DEFS.tools.map(t => t.name), src = fs.readFileSync(path.join(__dirname, '../js/mcp.js'), 'utf8');
  assert.equal(new Set(names).size, names.length);
  assert.ok(DEFS.protocolVersions.length > 0 && DEFS.instructions.length > 0);
  for (const t of DEFS.tools) {
    assert.match(t.name, /^[a-z_]+$/);
    assert.ok(t.description.length > 20, t.name);
    assert.equal(t.inputSchema.type, 'object', t.name);
    for (const r of t.inputSchema.required || []) assert.ok(t.inputSchema.properties[r], `${t.name}: required ${r} is a property`);
    assert.match(src, new RegExp(`\\n    (async )?${t.name}(\\(| ?:)`), `mcp.js has a handler for ${t.name}`);
  }
  assert.doesNotMatch(JSON.stringify(DEFS), /\u2014/, 'no em dash in what the assistant reads');
});

test('initialize: the version asked for when known, else the newest; tools capability and server info', async () => {
  const s = server();
  const a = await s.handle(req(1, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } }));
  assert.equal(a.id, 1); assert.equal(a.result.protocolVersion, '2025-06-18');
  assert.deepEqual(a.result.capabilities, { tools: { listChanged: false } });
  assert.equal(a.result.serverInfo.name, 'opensig'); assert.equal(a.result.instructions, DEFS.instructions);
  const b = await s.handle(req('x', 'initialize', { protocolVersion: '2099-01-01' }));
  assert.equal(b.id, 'x'); assert.equal(b.result.protocolVersion, DEFS.protocolVersions[0]);
});

test('ping, tools/list, notifications, responses and unknown methods', async () => {
  const s = server();
  assert.deepEqual(await s.handle(req(2, 'ping')), { jsonrpc: '2.0', id: 2, result: {} });
  assert.deepEqual((await s.handle(req(3, 'tools/list'))).result.tools, DEFS.tools);
  assert.equal(await s.handle({ jsonrpc: '2.0', method: 'notifications/initialized' }), null);
  assert.equal(await s.handle({ jsonrpc: '2.0', id: 9, result: {} }), null);
  assert.equal((await s.handle(req(4, 'resources/list'))).error.code, -32601);
  assert.equal((await s.handle({ id: 5, method: 'ping' })).error.code, -32600);
  assert.equal((await s.handle([1])).length, 1);
});

test('tools/call: the result, a value as JSON text, errors the assistant can read', async () => {
  const calls = [];
  const s = server(async (name, args) => {
    calls.push([name, args]);
    if (name === 'close_window') throw new Error('No window W9 (GET /api/windows lists them)');
    if (name === 'window_image') return { content: [{ type: 'image', data: 'AA==', mimeType: 'image/png' }] };
    return { name: 'W1', n: 3 };
  });
  const a = await s.handle(req(1, 'tools/call', { name: 'read_signal', arguments: { window: 'W1', maxPoints: 10 } }));
  assert.deepEqual(a.result, { content: [{ type: 'text', text: '{"name":"W1","n":3}' }] });
  const b = await s.handle(req(2, 'tools/call', { name: 'close_window', arguments: { window: 'W9' } }));
  assert.equal(b.result.isError, true); assert.match(b.result.content[0].text, /No window W9/);
  assert.equal((await s.handle(req(3, 'tools/call', { name: 'window_image', arguments: { window: 1 } }))).result.content[0].type, 'image');
  assert.equal((await s.handle(req(4, 'tools/call', { name: 'nope', arguments: {} }))).error.code, -32602);
  // arguments are checked before the tool runs
  const c = await s.handle(req(5, 'tools/call', { name: 'read_signal', arguments: { maxPoints: 5 } }));
  assert.equal(c.result.isError, true); assert.equal(c.result.content[0].text, 'window is required');
  const d = await s.handle(req(6, 'tools/call', { name: 'read_signal', arguments: { window: 'W1', maxPoints: 1e6 } }));
  assert.equal(d.result.content[0].text, 'maxPoints must be at most 10000');
  assert.equal(calls.length, 3);
  // list_windows takes no arguments, given or not
  assert.ok(!(await s.handle(req(7, 'tools/call', { name: 'list_windows' }))).result.isError);
});

test('a batch is answered in order, without the notifications', async () => {
  const order = [];
  const s = server(async name => { order.push(name); return name; });
  const r = await s.handle([req(1, 'tools/call', { name: 'list_windows', arguments: {} }), { jsonrpc: '2.0', method: 'notifications/initialized' }, req(2, 'tools/call', { name: 'list_analyses', arguments: {} })]);
  assert.deepEqual(r.map(x => x.id), [1, 2]); assert.deepEqual(order, ['list_windows', 'list_analyses']);
  assert.equal(await s.handle([{ jsonrpc: '2.0', method: 'notifications/initialized' }]), null);
});

test('arguments: types, required, enum, limits, unknown names, nested objects, anyOf', () => {
  const tool = n => DEFS.tools.find(t => t.name === n).inputSchema, chk = MCP.checkArguments;
  assert.equal(chk(tool('open_file'), { path: 'C:\\a.csv' }), null);
  assert.equal(chk(tool('open_file'), {}), 'path is required');
  assert.equal(chk(tool('open_file'), { path: 3 }), 'path must be a string');
  assert.equal(chk(tool('open_file'), { path: 'a', csv: { separator: '|' } }), 'csv.separator must be one of "auto", ",", ";", "\\t", " "');
  assert.equal(chk(tool('open_file'), { path: 'a', csv: { sampleRate: 0 } }), 'csv.sampleRate must be more than 0');
  assert.equal(chk(tool('open_file'), { path: 'a', csv: { ignoreColumns: [1, 0] } }), 'csv.ignoreColumns[1] must be at least 1');
  assert.match(chk(tool('open_file'), { path: 'a', mode: 'x' }), /^mode is not an argument here/);
  assert.equal(chk(tool('read_signal'), { window: 'W1', maxPoints: 2.5 }), 'maxPoints must be an integer');
  assert.equal(chk(tool('read_signal'), { window: 2 }), null);
  assert.equal(chk(tool('create_signal'), { y: [1, null, 2], sampleRate: 10 }), null);
  assert.equal(chk(tool('create_signal'), { y: [1, 'a'] }), 'y[1] must be a number or a null');
  assert.equal(chk(tool('update_window'), { window: 'W1', view: 'all' }), null);
  assert.equal(chk(tool('update_window'), { window: 'W1', view: { from: 0, to: 1 } }), null);
  assert.match(chk(tool('update_window'), { window: 'W1', view: 'some' }), /^view is not/);
  assert.equal(chk(tool('run_command'), { args: [] }), 'args needs at least 1 item');
  assert.equal(chk(tool('list_windows'), {}), null);
});

// the plain way, to compare with
function naive(y, i0, i1) {
  const v = Array.from(y.slice(i0, i1)).filter(Number.isFinite), n = v.length, mean = v.reduce((a, b) => a + b, 0) / n;
  return { n, min: Math.min(...v), max: Math.max(...v), mean, rms: Math.sqrt(v.reduce((a, b) => a + b * b, 0) / n), std: Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1)) };
}

test('read values: statistics of a range, as a plain computation gives them', () => {
  const fs = 100, y = Float64Array.from({ length: 1000 }, (_, i) => Math.sin(2 * Math.PI * 5 * i / fs) + 0.3 * Math.cos(i));
  const d = { y, x0: 0, dx: 1 / fs };
  const all = MCP.readValues(d, { maxPoints: 0 }), ref = naive(y, 0, 1000);
  assert.equal(all.count, 1000); assert.equal(all.from, 0); assert.ok(Math.abs(all.to - 9.99) < 1e-12);
  for (const k of ['min', 'max', 'mean', 'rms', 'std']) assert.ok(Math.abs(all[k] - ref[k]) < 1e-12, k);
  assert.equal(all.x, undefined);
  assert.equal(y[Math.round(all.xOfMax * fs)], all.max);
  // from 2 s to 3 s: samples 200 to 300, both ends inside
  const part = MCP.readValues(d, { from: 2, to: 3, maxPoints: 0 }), r2 = naive(y, 200, 301);
  assert.equal(part.count, 101); assert.equal(part.from, 2); assert.equal(part.to, 3);
  assert.ok(Math.abs(part.rms - r2.rms) < 1e-12);
  // a range past the end, and an empty one
  assert.equal(MCP.readValues(d, { from: 50, to: 60 }).count, 0);
  assert.throws(() => MCP.readValues(d, { from: 3, to: 2 }), /to must not be less than from/);
  // uneven X
  const u = { y: Float64Array.from([5, 1, 7, 3]), x: Float64Array.from([0, 0.5, 2, 2.1]) };
  const ur = MCP.readValues(u, { from: 0.4, to: 2.05 });
  assert.equal(ur.count, 2); assert.deepEqual(ur.x, [0.5, 2]); assert.deepEqual(ur.y, [1, 7]);
  // gaps (NaN) are left out of the statistics and given as null
  const g = MCP.readValues({ y: Float64Array.from([1, NaN, 3]), x0: 0, dx: 1 }, {});
  assert.equal(g.count, 2); assert.equal(g.mean, 2); assert.deepEqual(g.y, [1, null, 3]);
});

test('read values: more values than maxPoints keep each part\'s lowest and highest, in order', () => {
  const n = 100000, y = new Float64Array(n);
  for (let i = 0; i < n; i++) y[i] = Math.sin(i / 50);
  y[31337] = 9; y[77777] = -9;                      // two spikes a stride would miss
  const r = MCP.readValues({ y, x0: 10, dx: 0.001 }, { maxPoints: 200 });
  assert.equal(r.decimated, true); assert.ok(r.y.length <= 200 && r.y.length > 150, String(r.y.length));
  assert.ok(r.y.includes(9) && r.y.includes(-9));
  assert.equal(r.max, 9); assert.ok(Math.abs(r.xOfMax - (10 + 31.337)) < 1e-9);
  for (let i = 1; i < r.x.length; i++) assert.ok(r.x[i] > r.x[i - 1], 'X rises');
  // few values: all of them, rounded to 7 significant digits
  const s = MCP.readValues({ y: Float64Array.from([Math.PI, 2]), x0: 0, dx: 0.1 }, {});
  assert.deepEqual(s.y, [3.141593, 2]); assert.deepEqual(s.x, [0, 0.1]); assert.equal(s.decimated, undefined);
});
