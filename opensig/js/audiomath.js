/* OpenSig audio measurements, the math of the Audio analyzer (audio.js) and of test/audio.test.js. The samples come
   block by block, in units of full scale (−1 … 1), so a long file needs little memory.
   loudness      ITU-R BS.1770 with the gates of EBU R 128: integrated, largest momentary (0.4 s) and short-term (3 s);
                 loudness range after EBU Tech 3342
   true peak     the largest value between the samples too: 4 × oversampled (2 × from 96 kHz, as it is from 192 kHz)
   DR            20·log of the second largest block peak over the RMS of the loudest fifth of the 3 s blocks
   clipping      3 equal samples or more in a row at the file's largest or smallest value, reached with a jump
   used bits     the bits of the samples that are ever set: 16 in a 24-bit file made from 16 bits
   shelf         moments with nothing above 16 kHz, as MP3 encoders without a low-pass filter leave them
   cutoff        where the spectrum of the loud passages falls off a cliff and stays down (a low-pass filter, as lossy
                 encoders use one, or an upsampled recording) */
(function (root) {
  'use strict';
  const DSP = root.DSP || (typeof require !== 'undefined' ? require('./dsp.js') : null);
  const FLAC = root.FLAC || (typeof require !== 'undefined' ? require('./flac.js') : null);
  const dB = p => p > 0 ? 10 * Math.log10(p) : -Infinity, lufs = p => -0.691 + dB(p);

  // the K weighting at any sample rate: a shelf for the head, then a high-pass; [b0, b1, b2, a1, a2] each
  function kWeighting(fs) {
    let K = Math.tan(Math.PI * 1681.974450955533 / fs), Q = 0.7071752369554196; const Vh = 10 ** (3.999843853973347 / 20), Vb = Vh ** 0.4996667741545416, a = 1 + K / Q + K * K;
    const shelf = [(Vh + Vb * K / Q + K * K) / a, 2 * (K * K - Vh) / a, (Vh - Vb * K / Q + K * K) / a, 2 * (K * K - 1) / a, (1 - K / Q + K * K) / a];
    K = Math.tan(Math.PI * 38.13547087602444 / fs); Q = 0.5003270373238773; const b = 1 + K / Q + K * K;
    return [shelf, [1, -2, 1, 2 * (K * K - 1) / b, (1 - K / Q + K * K) / b]];
  }
  // blocks: the mean squares of 0.1 s pieces, all channels weighted and summed
  function loudness(pieces) {
    const over = (n, hop) => { const out = []; for (let i = 0; i + n <= pieces.length; i += hop) { let s = 0; for (let k = 0; k < n; k++) s += pieces[i + k]; out.push(s / n); } return out; };
    const mean = a => a.reduce((s, v) => s + v, 0) / a.length, gate = (a, rel) => { const loud = a.filter(p => lufs(p) >= -70); if (!loud.length) return []; const g = lufs(mean(loud)) + rel; return loud.filter(p => lufs(p) >= g); };
    const m = over(4, 1), s = over(30, 1), i = gate(m, -10), r = gate(over(30, 10), -20).map(lufs).sort((a, b) => a - b), top = a => a.length ? a.reduce((x, y) => Math.max(x, y), 0) : 0;
    const at = q => r[Math.round((r.length - 1) * q)], or = v => Number.isFinite(v) ? v : null;
    return { integrated: i.length ? lufs(mean(i)) : null, momentary: or(lufs(top(m))), shortTerm: or(lufs(top(s))), range: r.length > 1 ? at(0.95) - at(0.1) : null };
  }

  // the filters between two samples: a sinc of 48 taps under a Hann window, one row per position
  function phases(factor) {
    const taps = 48, rows = Array.from({ length: factor }, () => []);
    for (let j = 0; j <= taps; j++) { const m = j - taps / 2, c = m ? Math.sin(m * Math.PI / factor) / (m * Math.PI / factor) : 1, v = c * 0.5 * (1 - Math.cos(2 * Math.PI * j / taps)); if (Math.abs(v) > 1e-9) rows[j % factor].push([Math.floor(j / factor), v]); }
    return rows.filter(r => r.length > 1).map(r => { const h = new Float64Array(taps / factor + 1); r.forEach(([k, v]) => { h[k] = v; }); return h; });
  }
  function truePeak(fs) {
    const factor = fs < 96000 ? 4 : fs < 192000 ? 2 : 1, rows = factor > 1 ? phases(factor) : [], len = rows.length ? rows[0].length : 1, most = Math.max(1, ...rows.map(h => h.reduce((s, v) => s + Math.abs(v), 0)));
    let peak = 0, buf = new Float64Array(0); const G = 32;
    return {
      factor, get peak() { return peak; },
      channel() { // its own memory of the last samples
        const old = new Float64Array(len);
        return (x, n) => {
          for (let i = 0; i < n; i++) { const v = Math.abs(x[i]); if (v > peak) peak = v; }
          if (!rows.length) return;
          if (buf.length < n + len) buf = new Float64Array(n + len);
          buf.set(old); for (let i = 0; i < n; i++) buf[len + i] = x[i];
          for (let a = 0; a < n; a += G) { // quiet pieces cannot hold the peak
            const b = Math.min(n, a + G); let q = 0; for (let i = a + 1; i < b + len; i++) { const v = Math.abs(buf[i]); if (v > q) q = v; }
            if (q * most <= peak) continue;
            for (const h of rows) for (let i = a; i < b; i++) { let s = 0; for (let k = 0; k < len; k++) s += h[k] * buf[len + i - k]; if (s < 0) s = -s; if (s > peak) peak = s; }
          }
          old.set(buf.subarray(n, n + len));
        };
      }
    };
  }

  // runs of equal samples at the extreme values; prev: the sample before the run
  function clipFinder() {
    let v = NaN, n = 0, before = NaN, i = 0, top = 0; let runs = [];
    const close = next => {
      const a = Math.abs(v); if (a > top) { if (a > top * 1.001) runs = runs.filter(r => r.a >= a * 0.999); top = a; }
      if (n >= 3 && a >= top * 0.999 && a > 0 && Math.max(Math.abs(before - v) || 0, Math.abs(next - v) || 0) >= 0.002 * a) { if (runs.length < 200000) runs.push({ i: i - n, n, a }); }
    };
    return {
      push(x, m) { for (let k = 0; k < m; k++) { const q = x[k]; if (q === v) n++; else { if (n > 0 && (n >= 3 || q !== q || Math.abs(v) > top)) close(q); before = v; v = q; n = 1; } i++; } },
      done() { close(NaN); return runs.filter(r => r.a >= top * 0.999).map(r => ({ i: r.i, n: r.n })); }
    };
  }

  /* the loudness of one or two channels over time (loudness.js); 1 is full scale. {integrated, momentary, shortTerm,
     range, now: {momentary, shortTerm}, peak (dBTP), over: {momentary, shortTerm} (LUFS for every 0.1 s, NaN until there is
     enough before it), step} */
  function meter(chans, fs, full = 1) {
    const K = kWeighting(fs), step = Math.round(fs / 10), n = Math.min(...chans.map(y => y.length)), count = Math.floor(n / step), sums = new Float64Array(count), tp = truePeak(fs), k0 = 1 / full, part = new Float64Array(65536);
    for (const y of chans) {
      const push = tp.channel(); for (let a = 0; a < n; a += part.length) { const m = Math.min(part.length, n - a); for (let i = 0; i < m; i++) { const v = y[a + i]; part[i] = v === v ? v * k0 : 0; } push(part, m); }
      push(new Float64Array(48), 48); // the filters' delay: the peak of the last samples too
      let a1 = 0, a2 = 0, b1 = 0, b2 = 0; const [p, q] = K; for (let k = 0, i = 0; k < count; k++) { let s = 0; for (const end = i + step; i < end; i++) { const u = y[i], x = u === u ? u * k0 : 0, v = p[0] * x + a1; a1 = p[1] * x - p[3] * v + a2; a2 = p[2] * x - p[4] * v; const o = q[0] * v + b1; b1 = q[1] * v - q[3] * o + b2; b2 = q[2] * v - q[4] * o; s += o * o; } sums[k] += s / step; }
    }
    const over = m => { const out = new Float64Array(count).fill(NaN); let s = 0; for (let k = 0; k < count; k++) { s += sums[k]; if (k >= m) s -= sums[k - m]; if (k >= m - 1) out[k] = lufs(Math.max(0, s) / m); } return out; }, o = { momentary: over(4), shortTerm: over(30) }, last = a => count && Number.isFinite(a[count - 1]) ? a[count - 1] : null;
    return Object.assign(loudness(Array.from(sums)), { now: { momentary: last(o.momentary), shortTerm: last(o.shortTerm) }, peak: tp.peak > 0 ? 20 * Math.log10(tp.peak) : null, over: o, step: step / fs });
  }

  const ROWS = 256, COLS = 1600; // the spectrogram: rows from 0 Hz to half the sample rate, at most this many columns
  function spectra(fs, total) {
    const N = fs < 64000 ? 4096 : fs < 128000 ? 8192 : 16384, hop = Math.max(N, Math.ceil((total || 0) / COLS)), per = N / 2 / ROWS, win = Float64Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
    const re = new Float64Array(N), im = new Float64Array(N), a = new Float64Array(N), b = new Float64Array(N), cols = []; let fill = 0, wait = 0;
    const scale = 16 / (N * N); // a sine of full scale: 0 dB
    function column(two) {
      for (let i = 0; i < N; i++) { re[i] = a[i] * win[i]; im[i] = two ? b[i] * win[i] : 0; }
      DSP.fft(re, im, false);
      const c = new Float32Array(ROWS), k2 = two ? 0.25 : 0.5; // the mean power of the channels
      for (let r = 0; r < ROWS; r++) { let s = 0; for (let k = r * per || 1; k < (r + 1) * per; k++) s += (re[k] * re[k] + im[k] * im[k] + re[N - k] * re[N - k] + im[N - k] * im[N - k]) * k2; c[r] = Math.max(-200, dB(s / per * scale)); }
      cols.push(c);
    }
    return {
      N, hop, cols,
      push(ch, n) {
        const y = ch[1];
        for (let i = 0; i < n;) {
          if (wait) { const m = Math.min(wait, n - i); wait -= m; i += m; continue; }
          const m = Math.min(N - fill, n - i); for (let k = 0; k < m; k++) { a[fill + k] = ch[0][i + k]; if (y) b[fill + k] = y[i + k]; }
          fill += m; i += m; if (fill === N) { column(!!y); fill = 0; wait = hop - N; }
        }
      }
    };
  }
  // the noise of rounding to so many bits, with the usual dither, in a bin of the spectrum
  const roundingNoise = (bits, N) => dB(18 * (2 ** (1 - bits)) ** 2 / 12 / N);

  /* The cutoff. level: per row the 90th percentile over the loud columns. An edge: the 0.9 kHz below it lie 18 dB or
     more above the 0.9 kHz beyond it, which hold next to nothing, and nothing beyond comes back up. Looked for from
     9.5 kHz: no encoder for music cuts lower, while a bell or a voice can end there by itself. */
  function cutoff(cols, fs, N, bits) {
    const df = fs / 2 / ROWS, power = cols.map(c => dB(c.reduce((s, v) => s + 10 ** (v / 10), 0))), loudest = power.reduce((a, b) => Math.max(a, b), -Infinity);
    const loud = cols.filter((_, i) => power[i] > Math.max(-80, loudest - 40)); if (loud.length < 4) return { level: null, reach: null, edge: null };
    const level = new Float64Array(ROWS), tmp = new Float64Array(loud.length); for (let r = 0; r < ROWS; r++) { for (let i = 0; i < loud.length; i++) tmp[i] = loud[i][r]; tmp.sort(); level[r] = tmp[Math.floor(0.9 * (loud.length - 1))]; }
    const floor = Math.max(roundingNoise(bits || 24, N), -140) + 6; let reach = 0; for (let r = ROWS - 1; r > 0; r--) if (level[r] > floor) { reach = (r + 1) * df; break; }
    const gap = Math.max(1, Math.round(300 / df)), len = Math.max(3, Math.round(900 / df)), mean = (a, b) => { let s = 0; for (let r = a; r < b; r++) s += level[r]; return s / (b - a); };
    let edge = null; const empty = roundingNoise(Math.min(16, bits || 16), N) + 12;
    for (let r = Math.ceil(9500 / df); r + gap + 3 <= ROWS - 1; r++) {
      if (r - gap - len < 0) continue;
      const lo = mean(r - gap - len, r - gap), hi = mean(r + gap, Math.min(ROWS - 1, r + gap + len)), drop = lo - hi; if (drop < 18 || hi > empty || edge && drop <= edge.drop) continue;
      let back = false; for (let k = r + gap; k < ROWS - 1; k++) if (level[k] > hi + 10 || level[k] > lo - 9) { back = true; break; }
      if (!back) edge = { r, drop, lo, hi };
    }
    if (edge) { let r = edge.r + gap; while (r > 0 && level[r] < edge.hi + edge.drop / 2) r--; edge = { f: (r + 1) * df, drop: edge.drop }; }
    return { level, reach, edge };
  }

  /* MP3 encoders without a low-pass filter still drop what lies above 16 kHz (their last band has no scale of its own)
     whenever bits run short. The share of the moments with sound just below 16 kHz and nothing but rounding noise just
     above it, if that is rare at the frequencies beside it. Only at the sample rates that have the band there. */
  function shelf(cols, fs, N, bits) {
    if (fs !== 44100 && fs !== 48000 || cols.length < 20) return 0;
    const df = fs / 2 / ROWS, quiet = roundingNoise(Math.min(16, bits || 16), N) + 4, rows = c => [c - 1200, c - 200, c + 200, c + 1200].map(f => Math.round(f / df));
    const count = c => { const [a, b, p, q] = rows(c); let n = 0; for (const x of cols) { let lo = 0, hi = 0; for (let r = a; r < b; r++) lo += x[r]; for (let r = p; r < q; r++) hi += x[r]; lo /= b - a; hi /= q - p; if (hi < quiet && lo - hi > 12) n++; } return n; };
    const n = count(16000), other = Math.max(count(14600), count(17600)); return n >= 8 && n >= 4 * other ? n / cols.length : 0;
  }

  /* src: {format, fs, channels, bits (null: unknown), total, whole: samples are whole numbers of `bits` bits, blocks: an
     iterable of {ch, n, bad?, at?}}; a generator that gives the part done (0 … 1) and returns the result */
  function* analyse(src) {
    const { fs, channels: m, bits, whole } = src, scale = whole ? 2 ** (1 - bits) : 1, tp = truePeak(fs), K = kWeighting(fs), piece = Math.round(fs / 10), long = Math.round(3 * fs);
    const five = m >= 5, weight = c => five ? c === 3 && m >= 6 ? 0 : c >= (m >= 6 ? 4 : 3) ? 1.41 : 1 : 1; // front left, right, centre, (bass,) the surrounds
    const C = Array.from({ length: m }, (_, c) => ({ w: weight(c), peak: tp.channel(), clip: clipFinder(), z: new Float64Array(4), sum: 0, sq: 0, top: 0, bs: 0, bp: 0, blocks: [] }));
    const spec = spectra(fs, src.total), pieces = [], x = C.map(() => new Float64Array(0)), errors = []; let used = 0, n0 = 0, inPiece = 0, acc = 0, inBlock = 0, same = m > 1, lr = 0, bad = 0, sum = null;
    if (src.md5 && FLAC) sum = FLAC.md5(bits);
    let lastTell = 0;
    for (const blk of src.blocks) {
      if (blk.bad) { bad++; if (errors.length < 100) errors.push({ t: blk.at / fs, why: blk.bad }); continue; }
      const n = blk.n; if (sum) sum.push(blk.ch, n);
      for (let c = 0; c < m; c++) {
        if (x[c].length < n) x[c] = new Float64Array(n); const s = blk.ch[c], y = x[c];
        if (whole) { let u = 0; for (let i = 0; i < n; i++) { u |= s[i]; y[i] = s[i] * scale; } used |= u; } else for (let i = 0; i < n; i++) y[i] = s[i];
      }
      const ch = x.map(y => y.subarray(0, n));
      if (m > 1) { const [a, b] = ch; for (let i = 0; i < n; i++) { if (a[i] !== b[i]) same = false; lr += a[i] * b[i]; } }
      for (let c = 0; c < m; c++) {
        const q = C[c], y = ch[c]; q.peak(y, n); q.clip.push(y, n);
        let s = 0, t = q.sum, p = q.top; for (let i = 0; i < n; i++) { const v = y[i]; t += v; s += v * v; if (v > p) p = v; else if (-v > p) p = -v; } q.sum = t; q.sq += s; q.top = p;
      }
      // 3 s blocks for DR
      for (let a = 0; a < n;) {
        const k = Math.min(n - a, long - inBlock);
        for (let c = 0; c < m; c++) { const q = C[c], y = ch[c]; let s = q.bs, p = q.bp; for (let i = a; i < a + k; i++) { const v = y[i]; s += v * v; if (v > p) p = v; else if (-v > p) p = -v; } q.bs = s; q.bp = p; }
        a += k; inBlock += k; if (inBlock === long) { for (const q of C) { q.blocks.push([Math.sqrt(2 * q.bs / long), q.bp]); q.bs = q.bp = 0; } inBlock = 0; }
      }
      spec.push(ch, n);
      // K weighting, in pieces of 0.1 s
      const [[b0, b1, b2, a1, a2], [, , , c1, c2]] = K;
      for (let a = 0; a < n;) {
        const k = Math.min(n - a, piece - inPiece);
        for (let c = 0; c < m; c++) {
          const q = C[c]; if (!q.w) continue; const y = ch[c], z = q.z; let [z0, z1, z2, z3] = z, s = 0;
          for (let i = a; i < a + k; i++) { const v = y[i], u = b0 * v + z0; z0 = b1 * v - a1 * u + z1; z1 = b2 * v - a2 * u; const g = u + z2; z2 = -2 * u - c1 * g + z3; z3 = u - c2 * g; s += g * g; }
          z[0] = Math.abs(z0) < 1e-30 ? 0 : z0; z[1] = Math.abs(z1) < 1e-30 ? 0 : z1; z[2] = Math.abs(z2) < 1e-30 ? 0 : z2; z[3] = Math.abs(z3) < 1e-30 ? 0 : z3; acc += q.w * s;
        }
        a += k; inPiece += k; if (inPiece === piece) { pieces.push(acc / piece); acc = 0; inPiece = 0; }
      }
      n0 += n; if (n0 - lastTell > 65536) { lastTell = n0; yield src.total ? Math.min(1, n0 / src.total) : 0; }
    }
    if (inBlock && !C[0].blocks.length) for (const q of C) q.blocks.push([Math.sqrt(2 * q.bs / inBlock), q.bp]);
    const top = Math.max(0, ...C.map(q => q.top)), clips = C.flatMap((q, c) => q.top >= top * 0.5 ? q.clip.done().map(r => ({ c, i: r.i, n: r.n })) : []).sort((a, b) => a.i - b.i);
    const dr = C.map(q => { const r = q.blocks.map(b => b[0]).sort((a, b) => b - a), p = q.blocks.map(b => b[1]).sort((a, b) => b - a), k = Math.max(1, Math.floor(r.length / 5)); const loud = Math.sqrt(r.slice(0, k).reduce((s, v) => s + v * v, 0) / k); return loud > 0 ? 20 * Math.log10((p[1] || p[0]) / loud) : null; }).filter(v => v != null);
    let bitsUsed = null; if (whole) { let z = 0; if (used) while (!(used >>> z & 1)) z++; bitsUsed = used ? bits - z : 0; }
    const deep = whole ? Math.min(bits, bitsUsed || bits) : null, cut = cutoff(spec.cols, fs, spec.N, deep), L = loudness(pieces), peak = 20 * Math.log10(top), rms = dB(C.reduce((s, q) => s + q.sq, 0) / (m * n0 || 1)), or = v => Number.isFinite(v) ? v : null;
    return { samples: n0, seconds: n0 / fs, missing: src.total ? Math.max(0, src.total - n0) : 0, bad, errors, md5: sum ? sum.hex() : null, bitsUsed, peak: or(peak), truePeak: or(20 * Math.log10(tp.peak)), rms: or(rms), loudness: L,
      dr: dr.length ? dr.reduce((a, b) => a + b, 0) / dr.length : null, offset: C.map(q => n0 ? q.sum / n0 : 0), same: same && n0 > 0, correlation: m > 1 && C[0].sq > 0 && C[1].sq > 0 ? lr / Math.sqrt(C[0].sq * C[1].sq) : null,
      clips: clips.length, clipped: clips.slice(0, 1000), reach: cut.reach, edge: cut.edge, shelf: cut.edge ? 0 : shelf(spec.cols, fs, spec.N, deep), level: cut.level, cols: spec.cols, hop: spec.hop / fs, N: spec.N };
  }

  /* What the numbers mean: [{key, state: 'ok' | 'note' | 'bad', …}], worst first. lossless: the format promises it */
  const LOSSLESS = ['FLAC', 'WAV', 'AIFF', 'ALAC', 'Ogg FLAC', 'FLAC in MP4'], LOSSY = ['MP3', 'AAC', 'Ogg Vorbis', 'Opus'];
  function checks(info, r) {
    const out = [], add = (key, state, more) => out.push(Object.assign({ key, state }, more)), lossless = LOSSLESS.includes(info.format);
    if (!r.samples || r.peak == null) add('silent', 'note');
    if (r.bad || r.missing > 0) add('damaged', 'bad', { bad: r.bad, missing: r.missing / info.fs });
    if (info.format === 'FLAC') { if (!info.md5) add('nosum', 'note'); else if (r.md5 !== info.md5) add('sum', 'bad'); else add('sum', 'ok'); }
    if (lossless && r.edge) {
      const f = r.edge.f; // the edges of the usual sample rates themselves are no sign of a lossy encoder
      if (f < 19300) add('lossy', 'bad', { f }); else if (f < 20700) add('maybe', 'note', { f }); else if (info.fs >= 80000 && f < 25000) add('upsampled', 'bad', { f });
    } else if (lossless && r.shelf >= 0.05) add('shelf', 'note', { part: r.shelf });
    else if (lossless && r.level) add('edge', 'ok', { f: r.reach });
    if (LOSSY.includes(info.format)) add('format', 'note', { format: info.format });
    const said = info.valid || info.bits; if (r.bitsUsed && r.bitsUsed < said) add('padded', said > 16 && r.bitsUsed <= 16 ? 'bad' : 'note', { used: r.bitsUsed, bits: said });
    if (r.clips) add('clipped', 'note', { n: r.clips }); if (r.truePeak > 0) add('over', 'note', { v: r.truePeak });
    if (r.same && r.peak != null) add('mono', 'note');
    const rank = { bad: 0, note: 1, ok: 2 }; return out.map((c, i) => [c, i]).sort((a, b) => rank[a[0].state] - rank[b[0].state] || a[1] - b[1]).map(a => a[0]);
  }

  // what a file is, by its first bytes, whatever its name says
  function sniff(u8) {
    const t = (a, n) => String.fromCharCode(...u8.subarray(a, a + n)); if (FLAC && FLAC.isFlac(u8)) return 'FLAC';
    if (t(0, 4) === 'RIFF' && t(8, 4) === 'WAVE') return 'WAV'; if (t(0, 4) === 'OggS') { const s = t(0, Math.min(u8.length, 256)); return /OpusHead/.test(s) ? 'Opus' : /FLAC/.test(s) ? 'Ogg FLAC' : 'Ogg Vorbis'; }
    if (t(4, 4) === 'ftyp') return 'M4A'; if (t(0, 4) === 'FORM') return 'AIFF'; if (u8[0] === 0x1a && u8[1] === 0x45 && u8[2] === 0xdf) return 'WebM';
    if (u8[0] === 0xff && (u8[1] & 0xf6) === 0xf0) return 'AAC'; if (t(0, 3) === 'ID3' || u8[0] === 0xff && (u8[1] & 0xe0) === 0xe0) return 'MP3'; return null;
  }
  // the coding inside an MP4 file (M4A): the first sample description
  function mp4Codec(u8) {
    for (let i = u8.indexOf(0x73); i >= 0 && i < u8.length - 20; i = u8.indexOf(0x73, i + 1)) if (u8[i + 1] === 0x74 && u8[i + 2] === 0x73 && u8[i + 3] === 0x64) return { alac: 'ALAC', mp4a: 'AAC', fLaC: 'FLAC in MP4', Opus: 'Opus' }[String.fromCharCode(...u8.subarray(i + 16, i + 20))] || 'M4A';
    return 'M4A';
  }
  // a WAV file: {fs, channels, bits, valid (the bits said to be used), float, total (as the header says), start, step}
  function wav(u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), id = p => String.fromCharCode(...u8.subarray(p, p + 4)); let f = null, p = 12;
    if (u8.length < 12 || id(0) !== 'RIFF' || id(8) !== 'WAVE') throw new Error('Not a WAV file');
    while (p + 8 <= u8.length) {
      const name = id(p), n = dv.getUint32(p + 4, true), b = p + 8;
      if (name === 'fmt ' && b + 16 <= u8.length) {
        f = { code: dv.getUint16(b, true), channels: dv.getUint16(b + 2, true), fs: dv.getUint32(b + 4, true), step: dv.getUint16(b + 12, true), bits: dv.getUint16(b + 14, true) };
        if (f.code === 0xfffe && n >= 26) { f.valid = dv.getUint16(b + 18, true) || undefined; f.code = dv.getUint16(b + 24, true); }
      } else if (name === 'data') {
        if (!f) break; const ok = f.code === 1 && [8, 16, 24, 32].includes(f.bits) || f.code === 3 && [32, 64].includes(f.bits); if (!ok || !f.channels || !f.fs) throw new Error('This kind of WAV file is not supported');
        const step = f.channels * f.bits / 8, size = n === 0 || n >= 0xffffff00 ? u8.length - b : n; // written by a program that never knew the length
        return { fs: f.fs, channels: f.channels, bits: f.bits, valid: f.valid && f.valid < f.bits ? f.valid : undefined, float: f.code === 3, total: Math.floor(size / step), start: b, step };
      }
      p = b + n + (n & 1);
    }
    throw new Error('The WAV file has no sound in it');
  }
  function* wavBlocks(u8, f, size = 8192) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), n = Math.min(f.total, Math.floor((u8.length - f.start) / f.step)), by = f.bits / 8, m = f.channels, ch = Array.from({ length: m }, () => f.float ? new Float64Array(size) : new Int32Array(size));
    for (let a = 0; a < n; a += size) {
      const k = Math.min(size, n - a); let p = f.start + a * f.step;
      for (let i = 0; i < k; i++) for (let c = 0; c < m; c++, p += by) ch[c][i] = f.float ? by === 8 ? dv.getFloat64(p, true) : dv.getFloat32(p, true) : by === 2 ? dv.getInt16(p, true) : by === 3 ? u8[p] | u8[p + 1] << 8 | dv.getInt8(p + 2) << 16 : by === 4 ? dv.getInt32(p, true) : u8[p] - 128;
      yield { ch, n: k };
    }
  }
  // whole numbers → a WAV file of 16 or 24 bits (for the example)
  function toWav(ch, fs, bits) {
    const n = ch[0].length, by = bits / 8, step = by * ch.length, u8 = new Uint8Array(44 + n * step), dv = new DataView(u8.buffer), put = (p, s) => [...s].forEach((c, i) => { u8[p + i] = c.charCodeAt(0); });
    put(0, 'RIFF'); dv.setUint32(4, 36 + n * step, true); put(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch.length, true); dv.setUint32(24, fs, true); dv.setUint32(28, fs * step, true); dv.setUint16(32, step, true); dv.setUint16(34, bits, true); put(36, 'data'); dv.setUint32(40, n * step, true);
    let p = 44; for (let i = 0; i < n; i++) for (const c of ch) { let v = c[i]; for (let k = 0; k < by; k++) { u8[p++] = v & 255; v >>= 8; } }
    return u8;
  }
  /* Help ▸ Examples: 12 s of chords and percussion as three files: the recording in 24 bits, the same without what lies
     above 16 kHz (as an MP3 of 128 kbit/s leaves it), and the same louder, clipped, and in 16 bits filled up to 24 */
  function exampleFiles() {
    const fs = 44100, n = fs * 12, ch = [new Float64Array(n), new Float64Array(n)]; let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 1073741823.5 - 1;
    const chords = [[110, 220, 277.2, 329.6], [98, 196, 246.9, 293.7], [87.3, 174.6, 220, 261.6]];
    for (let b = 0; b < 24; b++) {
      const at = Math.round(b * 0.5 * fs), len = Math.min(fs, n - at), soft = b < 8 ? 0.4 : 1;
      if (b % 4 === 0) for (const f of chords[(b >> 2) % 3]) for (let k = 1; k <= 12; k++) { const q = 0.5 + 0.4 * rnd(), a = 0.09 * soft / k, w = 2 * Math.PI * f * k / fs; for (let i = 0; i < Math.min(2 * fs, n - at); i++) { const v = a * Math.exp(-i / fs * (0.8 + 0.25 * k)) * Math.sin(w * i); ch[0][at + i] += q * v; ch[1][at + i] += (1 - q) * v; } }
      if (b % 2 === 0) for (let i = 0; i < len; i++) { const t = i / fs, v = 0.5 * soft * Math.exp(-t / 0.12) * Math.sin(2 * Math.PI * (55 * t - 1.8 * Math.exp(-t / 0.03))); ch[0][at + i] += v; ch[1][at + i] += v; }
      let x1 = 0, x2 = 0; for (let i = 0; i < len; i++) { const e = 0.2 * soft * Math.exp(-i / (0.07 * fs)), x = rnd(), z = rnd(); ch[0][at + i] += e * (x - x1); ch[1][at + i] += e * (0.6 * x + 0.4 * z - x2); x1 = x; x2 = 0.6 * x + 0.4 * z; }
    }
    let top = 0; for (const c of ch) for (const v of c) top = Math.max(top, Math.abs(v)); for (const c of ch) for (let i = 0; i < n; i++) c[i] *= 0.8 / top;
    const low = ch.map(c => { // nothing above 16 kHz: overlapping pieces, each cut in its spectrum
      const N = 8192, H = N / 2, out = new Float64Array(n); for (let a = -H; a < n; a += H) { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = (c[a + i] || 0) * Math.sin(Math.PI * (i + 0.5) / N) ** 2; DSP.fft(re, im, false); for (let k = 0; k < N; k++) if (Math.min(k, N - k) * fs / N > 16000) re[k] = im[k] = 0; DSP.fft(re, im, true); for (let i = 0; i < N; i++) if (a + i >= 0 && a + i < n) out[a + i] += re[i] / N; } return out; });
    const whole = (cs, bits, g = 1, up = 0) => cs.map(c => Int32Array.from(c, v => Math.round(Math.max(-0.985, Math.min(0.985, g * v)) * 2 ** (bits - 1)) * 2 ** up));
    return [['Recording, 24 bit.wav', toWav(whole(ch, 24), fs, 24)], ['The same from an MP3.wav', toWav(whole(low, 16), fs, 16)], ['Louder, 16 bits in 24.wav', toWav(whole(ch, 16, 2.4, 8), fs, 24)]];
  }
  // samples that are in memory, in blocks
  function* pieces(ch, n = ch[0].length, size = 8192) { for (let a = 0; a < n; a += size) { const b = Math.min(n, a + size); yield { ch: ch.map(c => c.subarray(a, b)), n: b - a }; } }

  const AUDIOMATH = { kWeighting, loudness, meter, truePeak, clipFinder, cutoff, shelf, roundingNoise, analyse, checks, sniff, mp4Codec, wav, wavBlocks, toWav, exampleFiles, pieces, LOSSLESS, ROWS };
  if (typeof module !== 'undefined' && module.exports) module.exports = AUDIOMATH; else root.AUDIOMATH = AUDIOMATH;
})(typeof window !== 'undefined' ? window : globalThis);
