/* OpenSig FLAC reader: the samples of a FLAC file as the whole numbers they were encoded from, with every check the
   format has: CRC-8 of each frame header, CRC-16 of each frame, and the MD5 of all samples that the encoder wrote into
   the file. A browser's own decoder gives neither the checks nor the bit depth (formats.js uses it to open files).
   After the FLAC format, RFC 9639: constant, verbatim, fixed and LPC subframes, Rice partitions with 4 or 5 bit
   parameters and escapes, wasted bits, left/side, side/right and mid/side stereo, 4 to 32 bits, 1 to 8 channels.
   parse(u8)            what the metadata says: {fs, channels, bits, total, md5, vendor, tags, …, start}
   frames(u8, info)     a generator of the blocks: {ch: [samples per channel], n, bad: null | reason, at: sample number};
                        the arrays are used again for the next block
   md5(bits)            the MD5 of the samples, block by block: {push(ch, n), hex()} */
(function (root) {
  'use strict';
  const CRC8 = new Uint8Array(256), CRC16 = new Uint16Array(256);
  for (let i = 0; i < 256; i++) {
    let a = i, b = i << 8;
    for (let k = 0; k < 8; k++) { a = a & 128 ? (a << 1 ^ 0x07) & 255 : a << 1; b = b & 0x8000 ? (b << 1 ^ 0x8005) & 0xffff : b << 1; }
    CRC8[i] = a; CRC16[i] = b;
  }
  const text = (u8, a, n) => new TextDecoder().decode(u8.subarray(a, a + n));
  const isFlac = u8 => u8[start(u8)] === 0x66 && text(u8, start(u8), 4) === 'fLaC';
  // some programs put an ID3 tag before the FLAC data
  function start(u8) { return u8[0] === 0x49 && u8[1] === 0x44 && u8[2] === 0x33 ? 10 + ((u8[6] & 127) << 21 | (u8[7] & 127) << 14 | (u8[8] & 127) << 7 | u8[9] & 127) : 0; }

  function parse(u8) {
    let p = start(u8); if (text(u8, p, 4) !== 'fLaC') throw new Error('Not a FLAC file');
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), info = { tags: {}, vendor: '', pictures: 0, id3: p > 0 }; p += 4;
    for (let last = false; !last;) {
      if (p + 4 > u8.length) throw new Error('The FLAC file ends within its metadata');
      last = !!(u8[p] & 128); const type = u8[p] & 127, n = u8[p + 1] << 16 | u8[p + 2] << 8 | u8[p + 3], b = p + 4; p = b + n;
      if (p > u8.length) throw new Error('The FLAC file ends within its metadata');
      if (type === 0 && n >= 34) {
        const x = dv.getUint32(b + 10), y = dv.getUint32(b + 14), sum = [...u8.subarray(b + 18, b + 34)];
        Object.assign(info, { minBlock: dv.getUint16(b), maxBlock: dv.getUint16(b + 2), fs: x >>> 12, channels: (x >>> 9 & 7) + 1, bits: ((x & 0x1ff) >>> 4) + 1, total: (x & 15) * 2 ** 32 + y,
          md5: sum.some(v => v) ? sum.map(v => v.toString(16).padStart(2, '0')).join('') : null });
      } else if (type === 4) { // the tags: lengths in little-endian order
        try {
          let q = b; const str = () => { const m = dv.getUint32(q, true); q += 4; if (q + m > p) throw new Error('tag'); const s = text(u8, q, m); q += m; return s; };
          info.vendor = str(); const k = dv.getUint32(q, true); q += 4;
          for (let i = 0; i < k; i++) { const s = str(), e = s.indexOf('='); if (e > 0) { const key = s.slice(0, e).toUpperCase(); info.tags[key] = info.tags[key] ? info.tags[key] + '; ' + s.slice(e + 1) : s.slice(e + 1); } }
        } catch (e) { info.badTags = true; }
      } else if (type === 6) info.pictures++;
    }
    if (!info.fs) throw new Error('The FLAC file has no stream information');
    info.start = p; return info;
  }

  const RATES = [0, 88200, 176400, 192000, 8000, 16000, 22050, 24000, 32000, 44100, 48000, 96000], BITS = [0, 8, 12, 0, 16, 20, 24, 32];
  // the frame header at p, or null: {n: samples, ca: channel assignment, bits, fs, no: frame or sample number, p: after it}
  function header(u8, p, info) {
    if (u8[p] !== 0xff || (u8[p + 1] & 0xfe) !== 0xf8 || p + 6 > u8.length) return null;
    const a = p, bs = u8[p + 2] >> 4, sr = u8[p + 2] & 15, ca = u8[p + 3] >> 4, ss = u8[p + 3] >> 1 & 7, variable = u8[p + 1] & 1;
    if (!bs || sr === 15 || ca > 10 || ss === 3 || u8[p + 3] & 1) return null;
    p += 4; let no = u8[p++]; // coded like a UTF-8 character
    if (no & 128) { let k = 0; while (no & 64 >> k) k++; if (!k || k > 6) return null; no &= (64 >> k) - 1; while (k--) { if ((u8[p] & 0xc0) !== 0x80) return null; no = no * 64 + (u8[p++] & 63); } }
    let n = bs === 1 ? 192 : bs < 6 ? 576 << bs - 2 : bs >= 8 ? 256 << bs - 8 : 0, fs = sr < 12 ? RATES[sr] || info.fs : 0;
    if (bs === 6) n = u8[p++] + 1; else if (bs === 7) { n = (u8[p] << 8 | u8[p + 1]) + 1; p += 2; }
    if (sr === 12) fs = u8[p++] * 1000; else if (sr > 12) { fs = (u8[p] << 8 | u8[p + 1]) * (sr === 14 ? 10 : 1); p += 2; }
    let c = 0; for (let i = a; i < p; i++) c = CRC8[c ^ u8[i]];
    if (c !== u8[p]) return null;
    return { n, ca, bits: BITS[ss] || info.bits, fs, no, variable, p: p + 1, channels: ca < 8 ? ca + 1 : 2 };
  }

  function* frames(u8, info) {
    const end = u8.length, warm = new Int32Array(32); let p = info.start, o = 0, chans = [], at = 0;
    const word = () => (u8[p] << 24 | u8[p + 1] << 16 | u8[p + 2] << 8 | u8[p + 3]) << o; // the next 32 − o bits, at the top
    const skip = n => { o += n; p += o >> 3; o &= 7; };
    const bits = n => { if (!n) return 0; if (n > 24) { const a = bits(n - 24); return a * 0x1000000 + bits(24); } const v = word() >>> 32 - n; skip(n); return v; };
    const signed = n => { const v = bits(n), h = 2 ** (n - 1); return v >= h ? v - 2 * h : v; };
    const unary = () => { let q = 0; for (;;) { const w = word(); if (w) { const z = Math.clz32(w); skip(z + 1); return q + z; } q += 32 - o; p += 4; o = 0; if (p > end) throw new Error('ends early'); } };

    function residual(s, n, order) {
      const method = bits(2); if (method > 1) throw new Error('unknown coding');
      const parts = bits(4), wide = method ? 5 : 4, each = n >> parts; let i = order;
      if (each << parts !== n && parts || each < order) throw new Error('bad partitions');
      for (let k = 0; k < 1 << parts; k++) {
        const m = bits(wide), stop = (k + 1) * each;
        if (m === (1 << wide) - 1) { const raw = bits(5); for (; i < stop; i++) s[i] = raw ? signed(raw) : 0; continue; }
        for (; i < stop; i++) { // the hot loop: unary high part, m low bits, zigzag sign
          let q = 0, w = (u8[p] << 24 | u8[p + 1] << 16 | u8[p + 2] << 8 | u8[p + 3]) << o;
          while (w === 0) { q += 32 - o; p += 4; o = 0; if (p > end) throw new Error('ends early'); w = u8[p] << 24 | u8[p + 1] << 16 | u8[p + 2] << 8 | u8[p + 3]; }
          const z = Math.clz32(w); q += z; o += z + 1; p += o >> 3; o &= 7;
          if (m) { const low = m > 24 ? bits(m) : (u8[p] << 24 | u8[p + 1] << 16 | u8[p + 2] << 8 | u8[p + 3]) << o >>> 32 - m; if (m <= 24) { o += m; p += o >> 3; o &= 7; } q = (q << m | low) >>> 0; }
          s[i] = q >>> 1 ^ -(q & 1);
        }
        if (p > end) throw new Error('ends early');
      }
    }
    function subframe(s, n, size) {
      if (bits(1)) throw new Error('bad subframe');
      const type = bits(6), wasted = bits(1) ? unary() + 1 : 0, b = size - wasted; if (b < 1) throw new Error('bad subframe');
      if (type === 0) s.fill(signed(b), 0, n);
      else if (type === 1) for (let i = 0; i < n; i++) s[i] = signed(b);
      else if (type >= 8 && type <= 12) {
        const k = type - 8; if (k > n) throw new Error('bad subframe'); for (let i = 0; i < k; i++) s[i] = signed(b);
        residual(s, n, k);
        if (k === 1) for (let i = 1; i < n; i++) s[i] += s[i - 1];
        else if (k === 2) for (let i = 2; i < n; i++) s[i] += 2 * s[i - 1] - s[i - 2];
        else if (k === 3) for (let i = 3; i < n; i++) s[i] += 3 * (s[i - 1] - s[i - 2]) + s[i - 3];
        else if (k === 4) for (let i = 4; i < n; i++) s[i] += 4 * (s[i - 1] + s[i - 3]) - 6 * s[i - 2] - s[i - 4];
      } else if (type >= 32) {
        const k = type - 31; if (k > n) throw new Error('bad subframe'); for (let i = 0; i < k; i++) s[i] = signed(b);
        const prec = bits(4) + 1, shift = signed(5); if (prec === 16 || shift < 0) throw new Error('bad predictor');
        for (let j = 0; j < k; j++) warm[j] = signed(prec);
        residual(s, n, k);
        if (b + prec + Math.ceil(Math.log2(k)) <= 32) for (let i = k; i < n; i++) { let q = 0; for (let j = 0; j < k; j++) q = q + Math.imul(warm[j], s[i - 1 - j]) | 0; s[i] += q >> shift; }
        else { const d = 2 ** shift; for (let i = k; i < n; i++) { let q = 0; for (let j = 0; j < k; j++) q += warm[j] * s[i - 1 - j]; s[i] += Math.floor(q / d); } } // up to 53 bits: exact in a double
      } else throw new Error('unknown subframe');
      if (wasted) { const f = 2 ** wasted; for (let i = 0; i < n; i++) s[i] *= f; }
    }

    while (p < end) {
      o = 0; const a = p, f = header(u8, p, info);
      let bad = f ? null : 'header';
      if (f) {
        const deep = f.bits > 31, Arr = deep ? Float64Array : Int32Array; // the side channel has one bit more
        if (chans.length !== f.channels || chans[0].length < f.n || deep !== chans[0] instanceof Float64Array) chans = Array.from({ length: f.channels }, () => new Arr(Math.max(f.n, info.maxBlock || 0)));
        const n = f.n, [x, y] = chans; p = f.p;
        try {
          for (let c = 0; c < f.channels; c++) subframe(chans[c], n, f.bits + (f.ca === 8 && c === 1 || f.ca === 9 && c === 0 || f.ca === 10 && c === 1 ? 1 : 0));
          if (o) { p++; o = 0; }
          if (p + 2 > end) bad = 'ends early';
          else { let c = 0; for (let i = a; i < p; i++) c = c << 8 & 0xffff ^ CRC16[c >> 8 ^ u8[i]]; if (c !== (u8[p] << 8 | u8[p + 1])) bad = 'checksum'; p += 2; }
        } catch (e) { bad = e.message; }
        if (f.ca === 8) for (let i = 0; i < n; i++) y[i] = x[i] - y[i];
        else if (f.ca === 9) for (let i = 0; i < n; i++) x[i] += y[i];
        else if (f.ca === 10) for (let i = 0; i < n; i++) { const d = y[i], m = 2 * x[i] + (d & 1); x[i] = (m + d) / 2; y[i] = (m - d) / 2; }
        at = f.variable ? f.no : f.no * (info.minBlock || n);
        if (!bad) { yield { ch: chans, n, bad: null, at, bits: f.bits, fs: f.fs }; at += n; continue; }
      } else if (u8[p] === 0x54 && u8[p + 1] === 0x41 && u8[p + 2] === 0x47 && end - p <= 128) return; // an ID3v1 tag at the end
      if (!f && info.total && at >= info.total) return; // something after the last sample: not audio
      // a damaged frame: go on at the next header that fits
      if (!f && a === info.start && !u8.subarray(a, a + 65536).some((v, i) => v === 0xff && header(u8, a + i, info))) throw new Error('No audio found in the FLAC file');
      p = a + 1; while (p < end && !(u8[p] === 0xff && header(u8, p, info))) p++;
      yield { ch: chans, n: 0, bad, at };
    }
  }

  const K = Int32Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) | 0), R = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
  function md5(bitsPerSample) {
    const bytes = Math.ceil(bitsPerSample / 8), st = Int32Array.of(0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476); let buf = new Uint8Array(1 << 16), fill = 0, total = 0;
    function blocks(u8, n) {
      const w = new Int32Array(u8.buffer, 0, n >> 2); let [a, b, c, d] = st;
      for (let q = 0; q < w.length; q += 16) {
        const A = a, B = b, C = c, D = d;
        for (let i = 0; i < 64; i++) {
          let f, g; if (i < 16) { f = b & c | ~b & d; g = i; } else if (i < 32) { f = d & b | ~d & c; g = 5 * i + 1 & 15; } else if (i < 48) { f = b ^ c ^ d; g = 3 * i + 5 & 15; } else { f = c ^ (b | ~d); g = 7 * i & 15; }
          const t = a + f + K[i] + w[q + g] | 0, r = R[(i >> 4) * 4 + (i & 3)]; a = d; d = c; c = b; b = b + (t << r | t >>> 32 - r) | 0;
        }
        a = a + A | 0; b = b + B | 0; c = c + C | 0; d = d + D | 0;
      }
      st.set([a, b, c, d]);
    }
    return {
      push(ch, n) { // interleaved, lowest byte first
        const m = ch.length, need = fill + n * m * bytes; if (need + 128 > buf.length) { const b = new Uint8Array(Math.ceil((need + 128) / 64) * 64); b.set(buf.subarray(0, fill)); buf = b; }
        let q = fill; for (let i = 0; i < n; i++) for (let c = 0; c < m; c++) { let v = ch[c][i]; for (let k = 0; k < bytes; k++) { buf[q++] = v & 255; v >>= 8; } }
        total += q - fill; const whole = q - q % 64; blocks(buf, whole); buf.copyWithin(0, whole, q); fill = q - whole;
      },
      hex() {
        const e = new Uint8Array(fill < 56 ? 64 : 128); e.set(buf.subarray(0, fill)); e[fill] = 128; const dv = new DataView(e.buffer);
        dv.setUint32(e.length - 8, total * 8 % 2 ** 32, true); dv.setUint32(e.length - 4, Math.floor(total / 2 ** 29), true); blocks(e, e.length);
        return [...new Uint8Array(st.buffer)].map(v => v.toString(16).padStart(2, '0')).join('');
      }
    };
  }

  const FLAC = { isFlac, parse, frames, md5, CRC8, CRC16 };
  if (typeof module !== 'undefined' && module.exports) module.exports = FLAC; else root.FLAC = FLAC;
})(typeof window !== 'undefined' ? window : globalThis);
