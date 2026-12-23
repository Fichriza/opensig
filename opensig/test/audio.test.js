// The FLAC reader (flac.js) and the measurements of the Audio analyzer (audiomath.js)
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('node:crypto');
const FLAC = require('../js/flac.js');
const A = require('../js/audiomath.js');

/* ---------- a small FLAC writer, straight from the format (RFC 9639): every kind of subframe on request ---------- */
function bitWriter() {
  const out = []; let acc = 0, n = 0;
  const put = (v, k) => { let q = BigInt.asUintN(k, BigInt(v)); for (let i = k - 1; i >= 0; i--) { acc = acc << 1 | Number(q >> BigInt(i) & 1n); if (++n === 8) { out.push(acc); acc = 0; n = 0; } } };
  return { out, put, unary: z => { for (let i = 0; i < z; i++) put(0, 1); put(1, 1); }, align: () => { while (n) put(0, 1); } };
}
const crc = (bytes, poly, bits) => { let c = 0; const top = 1 << bits - 1, mask = 2 ** bits - 1; for (const b of bytes) { c ^= b << bits - 8; for (let k = 0; k < 8; k++) c = c & top ? (c << 1 ^ poly) & mask : c << 1 & mask; } return c; };
const FIXED = [[], [1], [2, -1], [3, -3, 1], [4, -6, 4, -1]];
function residual(w, res, order, n, o) { // res: the residual of samples order … n−1
  const wide = o.wide ? 5 : 4, parts = o.parts || 0; w.put(o.wide ? 1 : 0, 2); w.put(parts, 4); let i = 0;
  for (let k = 0; k < 1 << parts; k++) {
    const m = (n >> parts) - (k ? 0 : order), part = res.slice(i, i + m); i += m;
    if (o.escape) { const b = 1 + Math.max(...part.map(v => (v < 0 ? ~v : v).toString(2).length)); w.put(2 ** wide - 1, wide); w.put(b, 5); part.forEach(v => w.put(v, b)); continue; }
    const zig = part.map(v => v < 0 ? -2 * v - 1 : 2 * v), mean = zig.reduce((a, b) => a + b, 0) / (m || 1), r = Math.min(2 ** wide - 2, Math.max(0, Math.round(Math.log2(mean + 1))));
    w.put(r, wide); zig.forEach(v => { w.unary(Math.floor(v / 2 ** r)); if (r) w.put(v % 2 ** r, r); });
  }
}
function subframe(w, s, bits, o) {
  const n = s.length; let waste = 0; if (o.wasted) while (s.every(v => v % 2 ** (waste + 1) === 0) && waste < bits - 2) waste++;
  if (waste) { s = s.map(v => v / 2 ** waste); bits -= waste; }
  const head = type => { w.put(0, 1); w.put(type, 6); if (waste) { w.put(1, 1); w.unary(waste - 1); } else w.put(0, 1); };
  if (o.kind === 'constant') { head(0); w.put(s[0], bits); return; }
  if (o.kind === 'verbatim') { head(1); s.forEach(v => w.put(v, bits)); return; }
  if (o.kind === 'fixed') { const c = FIXED[o.order]; head(8 + o.order); for (let i = 0; i < o.order; i++) w.put(s[i], bits); residual(w, s.slice(o.order).map((v, i) => v - c.reduce((q, k, j) => q + k * s[i + o.order - 1 - j], 0)), o.order, n, o); return; }
  const c = o.coefs, k = c.length; head(31 + k); for (let i = 0; i < k; i++) w.put(s[i], bits); w.put(o.prec - 1, 4); w.put(o.shift, 5); c.forEach(v => w.put(v, o.prec));
  residual(w, s.slice(k).map((v, i) => v - Number(c.reduce((q, a, j) => q + BigInt(a) * BigInt(s[i + k - 1 - j]), 0n) >> BigInt(o.shift))), k, n, o);
}
const utf8 = v => v < 128 ? [v] : [...Buffer.from(String.fromCodePoint(v))]; // enough for the short files here
function md5Of(ch, bits) { const by = Math.ceil(bits / 8), n = ch[0].length, b = Buffer.alloc(n * ch.length * by); let p = 0; for (let i = 0; i < n; i++) for (const c of ch) { b.writeIntLE(c[i], p, by); p += by; } return crypto.createHash('md5').update(b).digest('hex'); }
function writeFlac(ch, fs, bits, o = {}) {
  const n = ch[0].length, B = o.block || 256, out = [...(o.before || []), ...Buffer.from('fLaC')], info = bitWriter();
  info.put(B, 16); info.put(B, 16); info.put(0, 24); info.put(0, 24); info.put(fs, 20); info.put(ch.length - 1, 3); info.put(bits - 1, 5); info.put(n, 36);
  const md5 = o.md5 === undefined ? md5Of(ch, bits) : o.md5; out.push(0, 0, 0, 34, ...info.out, ...Buffer.from(md5, 'hex'));
  const str = s => { const b = Buffer.from(s), l = Buffer.alloc(4); l.writeUInt32LE(b.length); return [...l, ...b]; }, tags = o.tags || [], cnt = Buffer.alloc(4); cnt.writeUInt32LE(tags.length);
  const c = [...str('OpenSig test'), ...cnt, ...tags.flatMap(str)]; out.push(4 | 128, c.length >> 16, c.length >> 8 & 255, c.length & 255, ...c);
  const starts = [];
  for (let a = 0, no = 0; a < n; a += B, no++) {
    const m = Math.min(B, n - a), w = bitWriter(), x = ch.map(s => Array.from(s.slice(a, a + m))), ss = { 8: 1, 12: 2, 16: 4, 20: 5, 24: 6, 32: 7 }[bits] || 0;
    const mode = o.stereo === 'left' ? 8 : o.stereo === 'right' ? 9 : o.stereo === 'mid' ? 10 : ch.length - 1;
    w.put(0xfff8, 16); w.put(7, 4); w.put(0, 4); w.put(mode, 4); w.put(ss, 3); w.put(0, 1); utf8(no).forEach(v => w.put(v, 8)); w.put(m - 1, 16); w.put(crc(w.out, 0x07, 8), 8);
    let sub = x.map(s => [s, bits]); if (mode > 7) { const side = x[0].map((v, i) => v - x[1][i]), mid = x[0].map((v, i) => Math.floor((v + x[1][i]) / 2)); sub = mode === 8 ? [[x[0], bits], [side, bits + 1]] : mode === 9 ? [[side, bits + 1], [x[1], bits]] : [[mid, bits], [side, bits + 1]]; }
    sub.forEach(([s, b]) => subframe(w, s, b, m === B ? o : { kind: 'verbatim' })); w.align(); w.put(crc(w.out, 0x8005, 16), 16); starts.push(out.length); for (const v of w.out) out.push(v);
  }
  return { u8: Uint8Array.from([...out, ...(o.after || [])]), starts, md5 };
}
function read(u8) {
  const info = FLAC.parse(u8), ch = Array.from({ length: info.channels }, () => []), bad = [], sum = FLAC.md5(info.bits); let at = [];
  for (const f of FLAC.frames(u8, info)) { if (f.bad) { bad.push(f.bad); at.push(f.at); continue; } sum.push(f.ch, f.n); f.ch.forEach((c, k) => { for (let i = 0; i < f.n; i++) ch[k].push(c[i]); }); }
  return { info, ch, bad, at, md5: sum.hex() };
}
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647 * 2 - 1;
const tone = (n, bits, amp, f, noise = 0.002) => Array.from({ length: n }, (_, i) => Math.max(-(2 ** (bits - 1)), Math.min(2 ** (bits - 1) - 1, Math.round(2 ** (bits - 1) * (amp * Math.sin(f * i) + noise * rnd())))) || 0);

test('FLAC: every kind of subframe, stereo mode and bit depth gives the samples back exactly', () => {
  const lpc = { kind: 'lpc', coefs: [3900, -1900, 60], prec: 14, shift: 11 };
  const cases = [
    [16, 1, { kind: 'verbatim' }], [16, 1, { kind: 'fixed', order: 0 }], [16, 1, { kind: 'fixed', order: 1 }], [16, 2, { kind: 'fixed', order: 2, stereo: 'mid' }], [16, 2, { kind: 'fixed', order: 3, stereo: 'left', parts: 3 }], [16, 2, { kind: 'fixed', order: 4, stereo: 'right', wide: true }],
    [16, 2, lpc], [16, 2, { ...lpc, stereo: 'mid', parts: 2 }], [16, 1, { ...lpc, escape: true }], [8, 1, lpc], [12, 2, { kind: 'fixed', order: 2 }], [20, 2, { ...lpc, stereo: 'left', wide: true }], [24, 2, { ...lpc, stereo: 'mid', wide: true, parts: 1 }], [24, 6, { kind: 'fixed', order: 1, wide: true }],
    [32, 1, { kind: 'verbatim' }], [32, 2, { kind: 'verbatim', stereo: 'mid' }], [32, 1, { ...lpc, wide: true, escape: true }], [24, 1, { ...lpc, coefs: [16000, -8000, 100, -90, 80, -70, 60, -50, 40, -30, 20, -10], prec: 15, shift: 13, wide: true }]];
  for (const [bits, m, o] of cases) {
    const ch = Array.from({ length: m }, (_, c) => tone(1100, bits, 0.8, 0.031 + 0.004 * c)), name = `${bits} bit, ${m} ch, ${JSON.stringify(o)}`, w = writeFlac(ch, 48000, bits, o), r = read(w.u8);
    assert.deepStrictEqual(r.bad, [], name); assert.deepStrictEqual(r.ch, ch, name); assert.strictEqual(r.md5, w.md5, name); assert.deepStrictEqual([r.info.fs, r.info.channels, r.info.bits, r.info.total, r.info.md5], [48000, m, bits, 1100, w.md5]);
  }
  const flat = [Array(600).fill(-1234)]; assert.deepStrictEqual(read(writeFlac(flat, 8000, 16, { kind: 'constant', block: 200 }).u8).ch, flat);
  const coarse = [tone(900, 16, 0.5, 0.02).map(v => v * 256)]; assert.deepStrictEqual(read(writeFlac(coarse, 96000, 24, { kind: 'fixed', order: 2, wasted: true }).u8).ch, coarse, 'wasted bits');
  const loud = [Array.from({ length: 512 }, (_, i) => i & 1 ? 32767 : -32768), Array.from({ length: 512 }, (_, i) => i & 1 ? -32768 : 32767)]; assert.deepStrictEqual(read(writeFlac(loud, 44100, 16, { kind: 'fixed', order: 0, stereo: 'left', wide: true }).u8).ch, loud, 'full scale, opposite signs');
  const many = [tone(200 * 16, 16, 0.3, 0.05)]; assert.deepStrictEqual(read(writeFlac(many, 44100, 16, { kind: 'fixed', order: 1, block: 16 }).u8).ch, many, 'frame numbers of two bytes');
});

test('FLAC: tags, an ID3 tag before and after, and files that are none', () => {
  const ch = [tone(600, 16, 0.4, 0.03)], id3 = [0x49, 0x44, 0x33, 4, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0], w = writeFlac(ch, 44100, 16, { kind: 'fixed', order: 2, tags: ['TITLE=Señor', 'artist=A', 'ARTIST=B'], before: id3, after: [...Buffer.from('TAG'), ...Array(125).fill(0)] });
  const r = read(w.u8); assert.deepStrictEqual(r.ch, ch); assert.deepStrictEqual(r.bad, []); assert.strictEqual(r.info.vendor, 'OpenSig test'); assert.deepStrictEqual(r.info.tags, { TITLE: 'Señor', ARTIST: 'A; B' });
  assert.ok(FLAC.isFlac(w.u8)); assert.strictEqual(A.sniff(w.u8), 'FLAC'); assert.throws(() => FLAC.parse(new Uint8Array(100)), /Not a FLAC file/); assert.throws(() => FLAC.parse(w.u8.subarray(0, 40)), /ends within its metadata/);
  assert.strictEqual(FLAC.parse(writeFlac(ch, 44100, 16, { kind: 'verbatim', md5: '0'.repeat(32) }).u8).md5, null, 'no checksum stored');
});

test('FLAC: a damaged frame is found, left out, and the rest is read', () => {
  const ch = [tone(2560, 16, 0.6, 0.03), tone(2560, 16, 0.5, 0.05)], w = writeFlac(ch, 44100, 16, { kind: 'fixed', order: 2, stereo: 'mid' });
  const u8 = w.u8.slice(); u8[w.starts[4] + 60] ^= 4; const r = read(u8);
  assert.strictEqual(r.bad.length, 1); assert.strictEqual(r.at[0], 4 * 256); assert.notStrictEqual(r.md5, r.info.md5); assert.deepStrictEqual(r.ch[1], ch[1].filter((_, i) => i < 1024 || i >= 1280));
  const cut = read(w.u8.subarray(0, w.starts[7] + 40)); assert.strictEqual(cut.ch[0].length, 7 * 256); assert.strictEqual(cut.bad.length, 1);
  const head = w.u8.slice(); head[w.starts[2] + 5] ^= 1; const h = read(head); assert.strictEqual(h.bad.length, 1); assert.strictEqual(h.ch[0].length, 9 * 256);
});

/* ---------- the measurements ---------- */
const run = (info, ch, whole = false) => { const g = A.analyse(Object.assign({ whole, total: ch[0].length, channels: ch.length, blocks: A.pieces(ch) }, info)); for (;;) { const x = g.next(); if (x.done) return x.value; } };
const sine = (fs, parts, f = 1000, ph = 0) => { const n = parts.reduce((s, p) => s + p[0], 0) * fs, y = new Float64Array(n); let i = 0; for (const [sec, dB] of parts) { const a = 10 ** (dB / 20); for (const end = i + sec * fs; i < end; i++) y[i] = a * Math.sin(2 * Math.PI * f * i / fs + ph); } return y; };
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a}, expected ${b} ± ${tol}`);

test('true peak: the sines between the samples of EBU Tech 3341, cases 15 to 19', () => {
  const fs = 48000, a = 20 * Math.log10(0.5), rad = Math.PI / 180;
  for (const [f, ph, dB, want] of [[fs / 4, 0, a, -6], [fs / 4, 45, a, -6], [fs / 6, 60, a, -6], [fs / 8, 67.5, a, -6], [fs / 4, 45, 20 * Math.log10(1.41), 3]]) {
    const y = sine(fs, [[1, dB]], f, ph * rad); for (let i = 0; i < 480; i++) { const q = i / 480; y[i] *= q; y[y.length - 1 - i] *= q; }
    const r = run({ fs }, [y]); assert.ok(r.truePeak >= want - 0.4 && r.truePeak <= want + 0.2, `${f} Hz at ${ph}°: ${r.truePeak}`);
  }
});

test('real bit depth, clipping, DR, offset, mono and the block size does not matter', () => {
  const n = 44100 * 8, y = Array.from({ length: n }, (_, i) => Math.round(8000 * Math.sin(i * 0.05) + 40 * rnd())), pad = Int32Array.from(y, v => v * 256), r = run({ fs: 44100, bits: 24 }, [pad, pad], true);
  assert.strictEqual(r.bitsUsed, 16); assert.strictEqual(r.same, true); near(r.correlation, 1, 1e-9, 'correlation');
  assert.deepStrictEqual(A.checks({ format: 'WAV', fs: 44100, bits: 24 }, r).filter(c => c.key === 'padded').map(c => [c.state, c.used]), [['bad', 16]]);
  const full = Int32Array.from(y, v => v * 256 + 1); assert.strictEqual(run({ fs: 44100, bits: 24 }, [full], true).bitsUsed, 24);
  const clip = Float64Array.from({ length: n }, (_, i) => Math.max(-0.9, Math.min(0.9, 1.2 * Math.sin(i * 0.02)))), c = run({ fs: 44100 }, [clip]); near(c.clips, n * 0.02 / Math.PI, 2, 'clipped places'); near(c.peak, 20 * Math.log10(0.9), 1e-9, 'peak');
  assert.strictEqual(run({ fs: 44100 }, [Float64Array.from({ length: n }, (_, i) => 0.9 * Math.sin(i * 0.02))]).clips, 0, 'a sine is not clipped');
  near(run({ fs: 44100 }, [sine(44100, [[30, -6]], 997)]).dr, 0, 0.05, 'DR of a sine is 0'); near(run({ fs: 44100 }, [clip.map(v => v * 0.5 + 0.1)]).offset[0], 0.1, 1e-3, 'offset');
  const z = Float64Array.from({ length: 100000 }, () => 0.4 * rnd()), one = run({ fs: 44100 }, [z]), g = A.analyse({ fs: 44100, channels: 1, total: z.length, blocks: A.pieces([z], z.length, 777) }); let x; do x = g.next(); while (!x.done);
  near(x.value.truePeak, one.truePeak, 1e-9, 'true peak'); near(x.value.loudness.integrated, one.loudness.integrated, 1e-9, 'loudness'); near(x.value.reach, one.reach, 1e-9, 'spectrum');
});

test('cutoff: a low-pass is found at its frequency, a natural fall-off is not', () => {
  const DSP = require('../js/dsp.js'), fs = 44100, n = fs * 20, info = { format: 'FLAC', fs, bits: 16, md5: 'x' }, noise = Float64Array.from({ length: n }, () => 0.3 * rnd());
  const wall = (y, f) => { const N = 65536, out = new Float64Array(n); for (let a = 0; a < n; a += N) { const re = new Float64Array(N), im = new Float64Array(N); re.set(y.subarray(a, Math.min(n, a + N))); DSP.fft(re, im, false); for (let k = 0; k < N; k++) if (Math.min(k, N - k) * fs / N > f) re[k] = im[k] = 0; DSP.fft(re, im, true); for (let i = 0; i < N && a + i < n; i++) out[a + i] = re[i] / N; } return out; };
  const to16 = y => Int32Array.from(y, v => Math.round(v * 32768 + (rnd() + rnd()) / 2)), keys = r => A.checks(info, Object.assign(r, { md5: 'x' })).map(c => c.key);
  for (const f of [15500, 16000, 17500, 19000]) { const r = run({ fs, bits: 16 }, [to16(wall(noise, f))], true); assert.ok(r.edge, `${f} Hz`); near(r.edge.f, f, 200, 'cutoff'); assert.ok(keys(r).includes('lossy')); }
  assert.ok(keys(run({ fs, bits: 16 }, [to16(wall(noise, 20000))], true)).includes('maybe'));
  const r = run({ fs, bits: 16 }, [to16(noise)], true); assert.strictEqual(r.edge, null); assert.strictEqual(r.shelf, 0); near(r.reach, 22050, 1, 'reach'); assert.deepStrictEqual(keys(r).filter(k => /lossy|maybe|shelf/.test(k)), []);
  let a = 0, b = 0, d = 0; const dull = noise.map(v => { a += 0.12 * (v - a); b += 0.12 * (a - b); d += 0.12 * (b - d); return 6 * d; }); // falls off by itself
  const q = run({ fs, bits: 16 }, [to16(dull)], true); assert.strictEqual(q.edge, null, 'a gentle fall-off'); assert.strictEqual(q.shelf, 0);
  // an MP3 without a low-pass: the band above 16 kHz is empty in some moments only
  const low = wall(noise, 16000), mix = noise.map((v, i) => Math.floor(i / 65536) % 4 === 1 ? low[i] : v), s = run({ fs, bits: 16 }, [to16(mix)], true); assert.strictEqual(s.edge, null); near(s.shelf, 0.25, 0.08, 'moments'); assert.ok(keys(s).includes('shelf'));
});

test('what a file is, by its first bytes', () => {
  const b = (...p) => Uint8Array.from(Buffer.concat(p.map(x => Buffer.from(x))));
  assert.strictEqual(A.sniff(b('RIFF', [0, 0, 0, 0], 'WAVE')), 'WAV'); assert.strictEqual(A.sniff(b('OggS', Array(24).fill(0), 'OpusHead')), 'Opus'); assert.strictEqual(A.sniff(b([0, 0, 0, 32], 'ftypM4A ')), 'M4A');
  assert.strictEqual(A.sniff(b([0xff, 0xfb, 0x90, 0])), 'MP3'); assert.strictEqual(A.sniff(b('ID3', Array(20).fill(0))), 'MP3'); assert.strictEqual(A.sniff(b([0xff, 0xf1, 0x50, 0x80])), 'AAC'); assert.strictEqual(A.sniff(b('hello world')), null);
});

test('WAV: 8 to 32 bits, float, extensible, cut short; and the example files show what they are named for', () => {
  const ch = [tone(3000, 24, 0.7, 0.03), tone(3000, 24, 0.5, 0.04)], read = u8 => { const f = A.wav(u8), out = ch.map(() => []); for (const b of A.wavBlocks(u8, f, 700)) b.ch.forEach((c, k) => { for (let i = 0; i < b.n; i++) out[k].push(c[i]); }); return { f, out }; };
  const u8 = A.toWav(ch, 48000, 24), r = read(u8); assert.deepStrictEqual(r.out, ch); assert.deepStrictEqual([r.f.fs, r.f.channels, r.f.bits, r.f.total, r.f.float], [48000, 2, 24, 3000, false]);
  const cut = u8.subarray(0, 44 + 6 * 1000), q = A.wav(cut), g = A.analyse({ whole: true, fs: 48000, channels: 2, bits: 24, total: q.total, blocks: A.wavBlocks(cut, q) }); let x; do x = g.next(); while (!x.done); assert.strictEqual(x.value.missing, 2000); assert.strictEqual(A.checks({ format: 'WAV', fs: 48000, bits: 24 }, x.value)[0].key, 'damaged');
  const head = (code, bits, m, data, more = []) => { const b = Buffer.alloc(28 + more.length); b.write('WAVEfmt ', 0); b.writeUInt32LE(16 + more.length, 8); b.writeUInt16LE(code, 12); b.writeUInt16LE(m, 14); b.writeUInt32LE(8000, 16); b.writeUInt16LE(m * bits / 8, 24); b.writeUInt16LE(bits, 26); Buffer.from(more).copy(b, 28); const d = Buffer.alloc(8); d.write('data', 0); d.writeUInt32LE(data.length, 4); const all = Buffer.concat([Buffer.from('RIFF\0\0\0\0'), b, d, data]); return Uint8Array.from(all); };
  const one = u => { const f = A.wav(u), b = [...A.wavBlocks(u, f)][0]; return { f, y: Array.from(b.ch[0].slice(0, b.n)) }; };
  assert.deepStrictEqual(one(head(1, 8, 1, Buffer.from([0, 128, 255]))).y, [-128, 0, 127]); const i32 = Buffer.alloc(8); i32.writeInt32LE(-2147483648, 0); i32.writeInt32LE(2147483647, 4); assert.deepStrictEqual(one(head(1, 32, 1, i32)).y, [-2147483648, 2147483647], '32 bits exact');
  const f32 = Buffer.alloc(8); f32.writeFloatLE(-0.5, 0); f32.writeFloatLE(1.25, 4); const fl = one(head(3, 32, 1, f32)); assert.deepStrictEqual(fl.y, [-0.5, 1.25]); assert.strictEqual(fl.f.float, true);
  const ext = one(head(0xfffe, 32, 1, i32, [22, 0, 24, 0, 0, 0, 0, 0, 1, 0, ...Array(14).fill(0)])); assert.strictEqual(ext.f.valid, 24); assert.throws(() => A.wav(head(85, 16, 1, Buffer.alloc(4))), /not supported/); assert.throws(() => A.wav(new Uint8Array(20)), /Not a WAV file/);
  const seen = A.exampleFiles().map(([, b]) => { const f = A.wav(b), it = A.analyse({ whole: true, fs: f.fs, channels: f.channels, bits: f.bits, total: f.total, blocks: A.wavBlocks(b, f) }); let y; do y = it.next(); while (!y.done); return A.checks({ format: 'WAV', fs: f.fs, bits: f.bits }, y.value).map(c => c.key + ':' + c.state); });
  assert.deepStrictEqual(seen[0], ['edge:ok']); assert.deepStrictEqual(seen[1], ['lossy:bad']); assert.deepStrictEqual(seen[2].slice(0, 2), ['padded:bad', 'clipped:note']);
});
