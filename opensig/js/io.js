/* OpenSig file formats: WAV, ASCII/CSV, raw binary. Pure functions on ArrayBuffer/strings. */
(function (root) {
  'use strict';

  function parseWav(buf) {
    const dv = new DataView(buf), str = (o, n) => String.fromCharCode(...new Uint8Array(buf, o, n));
    if (buf.byteLength < 12 || str(0, 4) !== 'RIFF' || str(8, 4) !== 'WAVE') throw new Error('Not a RIFF/WAVE file');
    let off = 12, fmt = null, data = null;
    while (off + 8 <= buf.byteLength) {
      const id = str(off, 4); let size = dv.getUint32(off + 4, true);
      const body = off + 8;
      if (body + size > buf.byteLength) size = buf.byteLength - body;
      if (id === 'fmt ') {
        fmt = { format: dv.getUint16(body, true), channels: dv.getUint16(body + 2, true), sampleRate: dv.getUint32(body + 4, true),
          blockAlign: dv.getUint16(body + 12, true), bits: dv.getUint16(body + 14, true) };
        if (fmt.format === 0xFFFE && size >= 26) fmt.format = dv.getUint16(body + 24, true);
      } else if (id === 'data') data = { off: body, size };
      off = body + size + (size & 1);
    }
    if (!fmt) throw new Error('WAV file has no fmt chunk');
    if (!data) throw new Error('WAV file has no data chunk');
    if (!fmt.channels) throw new Error('Number of channels not defined');
    const { channels: ch, bits } = fmt, bps = bits / 8, frames = Math.floor(data.size / (bps * ch));
    const out = Array.from({ length: ch }, () => new Float32Array(frames));
    const isFloat = fmt.format === 3;
    if (fmt.format !== 1 && !isFloat) throw new Error('Unsupported WAV encoding (format ' + fmt.format + ')');
    for (let i = 0; i < frames; i++) {
      for (let c = 0; c < ch; c++) {
        const p = data.off + (i * ch + c) * bps;
        let v;
        if (isFloat) v = bits === 64 ? dv.getFloat64(p, true) : dv.getFloat32(p, true);
        else if (bits === 8) v = dv.getUint8(p) - 128;
        else if (bits === 16) v = dv.getInt16(p, true);
        else if (bits === 24) { v = dv.getUint8(p) | (dv.getUint8(p + 1) << 8) | (dv.getInt8(p + 2) << 16); }
        else if (bits === 32) v = dv.getInt32(p, true);
        else throw new Error('Unsupported bit depth ' + bits);
        out[c][i] = v;
      }
    }
    return { sampleRate: fmt.sampleRate, channels: out, bits, isFloat };
  }

  // Encodes channels (array of arrays) into WAV. format: 'float32' | 'int16'.
  function encodeWav(channels, sampleRate, format) {
    const ch = channels.length, n = Math.min(...channels.map(c => c.length));
    const bps = format === 'int16' ? 2 : 4, dataSize = n * ch * bps, buf = new ArrayBuffer(44 + dataSize), dv = new DataView(buf);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + dataSize, true); w(8, 'WAVE'); w(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, format === 'int16' ? 1 : 3, true); dv.setUint16(22, ch, true);
    dv.setUint32(24, Math.round(sampleRate), true); dv.setUint32(28, Math.round(sampleRate) * ch * bps, true);
    dv.setUint16(32, ch * bps, true); dv.setUint16(34, bps * 8, true); w(36, 'data'); dv.setUint32(40, dataSize, true);
    let peak = 0;
    if (format === 'int16') for (const c of channels) for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(c[i]));
    const k = format === 'int16' ? (peak > 1 ? 32767 / peak : 32767) : 1;
    let p = 44;
    for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) {
      if (format === 'int16') { dv.setInt16(p, Math.max(-32768, Math.min(32767, Math.round(channels[c][i] * k))), true); p += 2; }
      else { dv.setFloat32(p, channels[c][i], true); p += 4; }
    }
    return buf;
  }

  function detectSeparator(lines) {
    const cands = ['\t', ';', ',', ' '];
    let best = ',', bestScore = -1;
    for (const s of cands) {
      const counts = lines.slice(0, 20).map(l => (s === ' ' ? l.trim().split(/\s+/) : l.split(s)).length);
      const consistent = counts.every(c => c === counts[0]) ? 2 : 1;
      const score = (counts[0] - 1) * consistent;
      if (score > bestScore) { bestScore = score; best = s; }
    }
    return best;
  }

  /* ASCII / CSV. opts: {separator:'auto'|',', decimal:'.'|',', headerRow: 0 (none) | n, ignore:[idx...], timeColumn:bool}
     Lines are the non-empty lines; headerRow counts them. A line with at least one number is a row (its other cells
     read as 0); a line without numbers before the first row is the header, unless headerRow gives it. */
  function parseCsv(text, opts) { const r = csvReader(opts); r.push(text); return r.end(); }

  // the same, for a text that comes in parts (a large file read piece by piece): push(text) any number of times, lines
  // may be split between the parts, then end() → {columns: [{name, data: Float64Array}], sampleRate, separator}.
  // The values go straight into one growing array per column (no array per row), so a file of several hundred MB fits;
  // opts.size (the file's size in bytes) lets the arrays grow to the right length at once.
  const P10 = Array.from({ length: 23 }, (_, k) => Number('1e' + k));
  const isBlank = c => c === 32 || (c >= 9 && c <= 13) || c === 160 || c === 0xFEFF || c === 0x1680 || (c >= 0x2000 && c <= 0x200A) || c === 0x2028 || c === 0x2029 || c === 0x202F || c === 0x205F || c === 0x3000;
  function csvReader(opts) {
    opts = Object.assign({ separator: 'auto', decimal: '.', headerRow: 0, ignore: [], timeColumn: false }, opts);
    const comma = opts.decimal === ',', headerRow = opts.headerRow > 0 ? opts.headerRow : 0, size = opts.size > 0 ? opts.size : 0;
    const skip = new Set(opts.ignore);
    let rest = '', head = [], sep = null, sc = 0, header = null, read = 0;
    let n = 0, cap = 0, ncol = 0, cols = [], vals = new Float64Array(64), end = 0;

    // The number at the start of the cell s[i, line end b), as parseFloat reads it (after c.replace(',', '.') for a
    // decimal comma); `end` is where it stopped. Up to 15 digits and a power of ten within ±22 the value is m·10^e in
    // one rounding, exactly parseFloat's; anything else (Infinity, text, more digits) goes to parseFloat itself.
    function cell(s, i, b) {
      const i0 = i;
      let c = i < b ? s.charCodeAt(i) : -1;
      while (c === 32 || (c === 9 && sc !== 9)) c = ++i < b ? s.charCodeAt(i) : -1;
      let neg = false;
      if (c === 45 || c === 43) { neg = c === 45; c = ++i < b ? s.charCodeAt(i) : -1; }
      let m = 0, digits = 0, e = 0, any = false, dot = false;
      for (;;) {
        if (c >= 48 && c <= 57) {
          any = true;
          if (m !== 0 || c !== 48) { if (++digits > 15) return slow(s, i0, b); m = m * 10 + (c - 48); }
          if (dot) e--;
        } else if (!dot && (c === 46 || (comma && c === 44))) dot = true;
        else break;
        c = ++i < b ? s.charCodeAt(i) : -1;
      }
      if (!any) return slow(s, i0, b);
      if (c === 101 || c === 69) { // an exponent counts only with a digit after its sign
        let k = i + 1, d = k < b ? s.charCodeAt(k) : -1, es = 1;
        if (d === 43 || d === 45) { es = d === 45 ? -1 : 1; d = ++k < b ? s.charCodeAt(k) : -1; }
        if (d >= 48 && d <= 57) {
          let x = 0;
          while (d >= 48 && d <= 57) { if (x < 1e4) x = x * 10 + (d - 48); d = ++k < b ? s.charCodeAt(k) : -1; }
          e += es * x; i = k;
        }
      }
      let v;
      if (e === 0) v = m; else if (e > 0 && e <= 22) v = m * P10[e]; else if (e < 0 && e >= -22) v = m / P10[-e]; else return slow(s, i0, b);
      end = i;
      return neg ? -v : v;
    }
    function slow(s, i, b) {
      let k = i;
      if (sc < 0) while (k < b && !isBlank(s.charCodeAt(k))) k++; else while (k < b && s.charCodeAt(k) !== sc) k++;
      end = k;
      const t = s.slice(i, k);
      return parseFloat(comma ? t.replace(',', '.') : t);
    }
    const split = l => (sep === ' ' ? l.trim().split(/\s+/) : l.split(sep)).map(x => x.trim());

    function grow() {
      let next = cap ? cap * 2 : 1024;
      if (size && read > 0 && n > 0) next = Math.max(Math.ceil(cap * 1.25), Math.ceil(n * size / read * 1.02) + 256);
      for (let c = 0; c < cols.length; c++) if (cols[c]) { const b = new Float64Array(next); b.set(cols[c]); cols[c] = b; } // one at a time
      cap = next;
    }
    // one line s[a, b), not blank
    function line(s, a, b) {
      let k = 0, i = a, any = false;
      if (sc >= 0) {
        for (;;) {
          const v = cell(s, i, b);
          if (k === vals.length) { const w = new Float64Array(k * 2); w.set(vals); vals = w; }
          vals[k++] = v; if (v === v) any = true;
          let j = end;
          while (j < b && s.charCodeAt(j) !== sc) j++;
          if (j >= b) break;
          i = j + 1;
        }
      } else {
        while (i < b && isBlank(s.charCodeAt(i))) i++;
        while (i < b) {
          const v = cell(s, i, b);
          if (k === vals.length) { const w = new Float64Array(k * 2); w.set(vals); vals = w; }
          vals[k++] = v; if (v === v) any = true;
          let j = end;
          while (j < b && !isBlank(s.charCodeAt(j))) j++;
          while (j < b && isBlank(s.charCodeAt(j))) j++;
          i = j;
        }
      }
      if (!any) { if (!header && !n) header = split(s.slice(a, b)); return; } // a header line found by itself
      if (n === cap) grow();
      for (let c = 0; c < k; c++) {
        if (skip.size && skip.has(c + 1)) continue;
        let col = cols[c];
        if (!col) { while (cols.length <= c) cols.push(null); col = cols[c] = new Float64Array(cap); } // earlier rows: 0
        const v = vals[c]; col[n] = v === v ? v : 0;
      }
      if (k > ncol) ncol = k;
      n++;
    }
    // the separator, from the first lines after the header
    function start() {
      const data = head.slice(headerRow);
      sep = opts.separator === 'auto' ? detectSeparator(data) : opts.separator;
      if (comma && sep === ',') sep = ';';
      sc = sep === ' ' ? -1 : sep.charCodeAt(0);
      if (headerRow && head[headerRow - 1] != null) header = split(head[headerRow - 1]);
      head = null;
      for (const l of data) line(l, 0, l.length);
    }
    const blank = (s, a, b) => { while (a < b) if (!isBlank(s.charCodeAt(a++))) return false; return true; };
    function take(s, a, b) {
      if (b > a && s.charCodeAt(b - 1) === 13) b--;
      if (blank(s, a, b)) return;
      if (head) { head.push(s.slice(a, b)); if (head.length >= headerRow + 20) start(); } else line(s, a, b);
    }
    function push(text) {
      const s = rest + text, before = read; // read: the characters of the whole lines so far
      let a = 0;
      for (let nl = s.indexOf('\n'); nl >= 0; nl = s.indexOf('\n', a)) { take(s, a, nl); a = nl + 1; read = before + a; }
      rest = s.slice(a);
    }
    function finish() {
      if (rest) { take(rest, 0, rest.length); rest = ''; }
      if (head) { if (!head.length) throw new Error('No data found'); start(); }
      if (!n) throw new Error('No numeric rows found');
      let out = [];
      for (let c = 0; c < ncol; c++) {
        if (skip.has(c + 1)) continue;
        const a = cols[c]; cols[c] = null; // one column at a time: a copy cut to length, the long one let go
        out.push({ name: header && header[c] ? header[c] : 'Column ' + (c + 1), data: !a ? new Float64Array(n) : a.length === n ? a : a.slice(0, n) });
      }
      let sampleRate = null;
      if (opts.timeColumn && out.length > 1) {
        const t = out[0].data, dt = (t[n - 1] - t[0]) / Math.max(1, n - 1);
        if (dt > 0) sampleRate = 1 / dt;
        out = out.slice(1);
      }
      return { columns: out, sampleRate, separator: sep };
    }
    return { push, end: finish, get rows() { return n; } };
  }

  const RAW_TYPES = { '32-bit float': [4, 'getFloat32', 'setFloat32'], '16-bit signed': [2, 'getInt16', 'setInt16'],
    '16-bit unsigned': [2, 'getUint16', 'setUint16'], '8-bit signed': [1, 'getInt8', 'setInt8'], '8-bit unsigned': [1, 'getUint8', 'setUint8'] };

  function parseRaw(buf, type, littleEndian = true) {
    const [bps, get] = RAW_TYPES[type], dv = new DataView(buf), n = Math.floor(buf.byteLength / bps), y = new Float32Array(n);
    for (let i = 0; i < n; i++) y[i] = bps === 1 ? dv[get](i) : dv[get](i * bps, littleEndian);
    return y;
  }

  function encodeRaw(y, type) {
    const [bps, , set] = RAW_TYPES[type], buf = new ArrayBuffer(y.length * bps), dv = new DataView(buf);
    const isInt = type !== '32-bit float';
    for (let i = 0; i < y.length; i++) {
      let v = isInt ? Math.round(y[i]) : y[i];
      if (type === '16-bit signed') v = Math.max(-32768, Math.min(32767, v));
      if (type === '16-bit unsigned') v = Math.max(0, Math.min(65535, v));
      if (type === '8-bit signed') v = Math.max(-128, Math.min(127, v));
      if (type === '8-bit unsigned') v = Math.max(0, Math.min(255, v));
      if (bps === 1) dv[set](i, v); else dv[set](i * bps, v, true);
    }
    return buf;
  }

  function fmtNum(v, digits = 7) {
    if (!isFinite(v)) return String(v);
    return Number(v.toPrecision(digits)).toString();
  }

  function toCsv(x, y, withX) {
    const out = [];
    const f = IO.fmtNum;
    for (let i = 0; i < y.length; i++) out.push(withX ? f(x(i)) + ',' + f(y[i]) : f(y[i]));
    return out.join('\n');
  }

  function f32ToB64(a) {
    const u = new Uint8Array(Float32Array.from(a).buffer); let s = '';
    for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function b64ToF32(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Float32Array(u.buffer); }

  const IO = { parseWav, encodeWav, parseCsv, csvReader, detectSeparator, RAW_TYPES, parseRaw, encodeRaw, toCsv, fmtNum, f32ToB64, b64ToF32 };
  if (typeof module !== 'undefined' && module.exports) module.exports = IO; else root.IO = IO;
})(typeof window !== 'undefined' ? window : globalThis);
