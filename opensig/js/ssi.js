/* OpenSig SSI-COV: covariance-driven stochastic subspace identification (Peeters & De Roeck, 1999), used by the
   Geometry window's SSI-COV tab and the tests. The output correlations R_k = E[y(t+k) y_ref(t)ᵀ] of the channels with
   the reference channels fill a block Toeplitz matrix T = O·Γ. Its SVD gives the observability matrix O = U_n S_n^½ of a
   model of order n; the shift structure of O gives the state matrix A (O↑·A = O↓, least squares) and its first block
   row the output matrix C. Every eigenvalue μ of A is a pole λ = ln(μ)·fs with natural frequency |λ|/2π, damping
   ratio −Re(λ)/|λ| and mode shape C·ψ. Poles that stay put from one model order to the next (frequency, damping and
   shape) are stable; the groups of stable poles are the modes. */
(function (root) {
  'use strict';
  const DSP = root.DSP || (typeof require !== 'undefined' ? require('./dsp.js') : null);
  const GM = root.GEOMATH || (typeof require !== 'undefined' ? require('./geomath.js') : null);
  const nextPow2 = n => { let p = 1; while (p < n) p <<= 1; return p; };
  const dot = (a, b, n = a.length) => { let s = 0; for (let i = 0; i < n; i++) s += a[i] * b[i]; return s; };

  /* ---------- signals ---------- */
  // one channel low-passed (windowed sinc, Blackman window of 64·q + 1 taps, cut-off at 90 % of the new Nyquist
  // frequency, flat to about 80 % of it) and every q-th sample kept
  function decimate(y, q) {
    if (!(q > 1)) return Float64Array.from(y);
    const half = 32 * q, fc = 0.45 / q, h = new Float64Array(2 * half + 1);
    let sum = 0;
    for (let k = -half; k <= half; k++) {
      const sinc = k === 0 ? 2 * fc : Math.sin(2 * Math.PI * fc * k) / (Math.PI * k);
      const wnd = 0.42 + 0.5 * Math.cos(Math.PI * k / half) + 0.08 * Math.cos(2 * Math.PI * k / half);
      h[k + half] = sinc * wnd; sum += h[k + half];
    }
    for (let k = 0; k < h.length; k++) h[k] /= sum;
    const N = y.length, n = Math.floor(N / q), out = new Float64Array(n);
    for (let j = 0; j < n; j++) {
      const c = j * q; let acc = 0;
      if (c - half >= 0 && c + half < N) for (let k = 0; k < h.length; k++) acc += h[k] * y[c - half + k];
      else for (let k = -half; k <= half; k++) { const i = Math.min(N - 1, Math.max(0, c + k)); acc += h[k + half] * y[i]; } // the ends: the end sample repeated
      out[j] = acc;
    }
    return out;
  }
  // the correlations of every channel with every reference channel for lags 0 … K, by FFT:
  // R[k][a·r + b] = Σ_t y_a(t + k)·y_ref_b(t) / (N − k)
  function correlations(ys, refs, K) {
    const l = ys.length, r = refs.length, N = ys[0].length, M = nextPow2(N + K + 1);
    const F = ys.map(y => { const re = new Float64Array(M), im = new Float64Array(M); re.set(y); DSP.fft(re, im, false); return { re, im }; });
    const R = Array.from({ length: K + 1 }, () => new Float64Array(l * r)), re = new Float64Array(M), im = new Float64Array(M);
    for (let a = 0; a < l; a++) for (let b = 0; b < r; b++) {
      const A = F[a], B = F[refs[b]];
      for (let f = 0; f < M; f++) { re[f] = A.re[f] * B.re[f] + A.im[f] * B.im[f]; im[f] = A.im[f] * B.re[f] - A.re[f] * B.im[f]; }
      DSP.fft(re, im, true);
      for (let k = 0; k <= K; k++) R[k][a * r + b] = re[k] / M / (N - k);
    }
    return R;
  }

  /* ---------- linear algebra ---------- */
  // modified Gram-Schmidt, twice (columns as Float64Arrays, changed in place)
  function orthonormalize(Q) {
    for (let pass = 0; pass < 2; pass++) for (let j = 0; j < Q.length; j++) {
      for (let k = 0; k < j; k++) { const c = dot(Q[j], Q[k]); for (let i = 0; i < Q[j].length; i++) Q[j][i] -= c * Q[k][i]; }
      const n = Math.sqrt(dot(Q[j], Q[j])); if (n > 0) for (let i = 0; i < Q[j].length; i++) Q[j][i] /= n;
    }
    return Q;
  }
  // one-sided Jacobi SVD (Hestenes) of a matrix given as columns (changed in place): singular values in falling order,
  // the left singular vectors U and, with wantV, the right ones V (as columns)
  function jacobiSVD(cols, wantV) {
    const n = cols.length, m = n ? cols[0].length : 0, V = wantV ? Array.from({ length: n }, (_, j) => { const c = new Float64Array(n); c[j] = 1; return c; }) : null;
    for (let sweep = 0; sweep < 60; sweep++) {
      let rotated = false;
      for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
        const a = cols[p], b = cols[q];
        let alpha = 0, beta = 0, gamma = 0;
        for (let i = 0; i < m; i++) { alpha += a[i] * a[i]; beta += b[i] * b[i]; gamma += a[i] * b[i]; }
        if (!(Math.abs(gamma) > 1e-15 * Math.sqrt(alpha * beta))) continue;
        rotated = true;
        const zeta = (beta - alpha) / (2 * gamma), t = (zeta >= 0 ? 1 : -1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta)), c = 1 / Math.sqrt(1 + t * t), s = c * t;
        for (let i = 0; i < m; i++) { const x = a[i], y = b[i]; a[i] = c * x - s * y; b[i] = s * x + c * y; }
        if (V) { const x = V[p], y = V[q]; for (let i = 0; i < n; i++) { const u = x[i], w = y[i]; x[i] = c * u - s * w; y[i] = s * u + c * w; } }
      }
      if (!rotated) break;
    }
    const sv = cols.map(c => Math.sqrt(dot(c, c))), order = sv.map((_, j) => j).sort((x, y) => sv[y] - sv[x]);
    return { s: order.map(j => sv[j]), U: order.map(j => { const u = new Float64Array(m), k = sv[j]; if (k > 0) for (let i = 0; i < m; i++) u[i] = cols[j][i] / k; return u; }), V: V ? order.map(j => V[j]) : null };
  }
  // the k largest singular values and left singular vectors of an m×n matrix (n columns): by subspace iteration with a
  // seeded random start (Halko, Martinsson & Tropp, 2011) and an exact SVD of the small projected matrix; exactly when
  // k is close to n
  function topSVD(cols, k, iters = 5) {
    const n = cols.length, m = cols[0].length;
    if (k >= n - 4) { const r = jacobiSVD(cols.map(c => Float64Array.from(c)), false); return { s: r.s.slice(0, k), U: r.U.slice(0, k) }; }
    const p = Math.min(n, k + 12);
    let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff - 0.5; };
    const times = x => { const y = new Float64Array(m); for (let j = 0; j < n; j++) { const v = x[j]; if (v) { const c = cols[j]; for (let i = 0; i < m; i++) y[i] += v * c[i]; } } return y; }; // T·x
    const timesT = y => Float64Array.from(cols, c => dot(c, y));                                                                                // Tᵀ·y
    let Q = orthonormalize(Array.from({ length: p }, () => times(Float64Array.from({ length: n }, rnd))));
    for (let it = 0; it < iters; it++) Q = orthonormalize(orthonormalize(Q.map(timesT)).map(times));
    const Bt = Q.map(timesT);                    // Bᵀ = Tᵀ·Q (n×p): Bᵀ = Ũ·S·Ṽᵀ, so B = Ṽ·S·Ũᵀ and T ≈ Q·B = (Q·Ṽ)·S·Ũᵀ
    const r = jacobiSVD(Bt, true), U = [];
    for (let j = 0; j < k; j++) { const u = new Float64Array(m), v = r.V[j]; for (let t = 0; t < p; t++) { const c = v[t], q = Q[t]; for (let i = 0; i < m; i++) u[i] += c * q[i]; } U.push(u); }
    return { s: r.s.slice(0, k), U };
  }
  // X = G⁻¹·H for n×n matrices (flat, row by row), Gaussian elimination with partial pivoting
  function solve(G, H, n) {
    const a = Float64Array.from(G), x = Float64Array.from(H);
    for (let c = 0; c < n; c++) {
      let piv = c; for (let r = c + 1; r < n; r++) if (Math.abs(a[r * n + c]) > Math.abs(a[piv * n + c])) piv = r;
      if (!(Math.abs(a[piv * n + c]) > 0)) throw new Error('singular matrix');
      if (piv !== c) for (let j = 0; j < n; j++) { let t = a[c * n + j]; a[c * n + j] = a[piv * n + j]; a[piv * n + j] = t; t = x[c * n + j]; x[c * n + j] = x[piv * n + j]; x[piv * n + j] = t; }
      for (let r = c + 1; r < n; r++) {
        const f = a[r * n + c] / a[c * n + c]; if (!f) continue;
        for (let j = c; j < n; j++) a[r * n + j] -= f * a[c * n + j];
        for (let j = 0; j < n; j++) x[r * n + j] -= f * x[c * n + j];
      }
    }
    for (let c = n - 1; c >= 0; c--) for (let j = 0; j < n; j++) {
      let s = x[c * n + j]; for (let k = c + 1; k < n; k++) s -= a[c * n + k] * x[k * n + j];
      x[c * n + j] = s / a[c * n + c];
    }
    return x;
  }
  // eigenvalues of a real n×n matrix (flat, row by row): reduction to Hessenberg form by elimination, then the shifted
  // QR algorithm (elmhes and hqr of Numerical Recipes, Press et al.). Returns {re, im}.
  function eigenvalues(A0, n) {
    const a = Array.from({ length: n + 1 }, (_, i) => { const r = new Float64Array(n + 1); if (i) for (let j = 1; j <= n; j++) r[j] = A0[(i - 1) * n + j - 1]; return r; }); // 1-based
    for (let m = 2; m < n; m++) { // elmhes
      let x = 0, i = m;
      for (let j = m; j <= n; j++) if (Math.abs(a[j][m - 1]) > Math.abs(x)) { x = a[j][m - 1]; i = j; }
      if (i !== m) { for (let j = m - 1; j <= n; j++) { const t = a[i][j]; a[i][j] = a[m][j]; a[m][j] = t; } for (let j = 1; j <= n; j++) { const t = a[j][i]; a[j][i] = a[j][m]; a[j][m] = t; } }
      if (x) for (i = m + 1; i <= n; i++) {
        let y = a[i][m - 1]; if (!y) continue;
        y /= x; a[i][m - 1] = y;
        for (let j = m; j <= n; j++) a[i][j] -= y * a[m][j];
        for (let j = 1; j <= n; j++) a[j][m] += y * a[j][i];
      }
    }
    for (let i = 3; i <= n; i++) for (let j = 1; j < i - 1; j++) a[i][j] = 0;
    const wr = new Float64Array(n + 1), wi = new Float64Array(n + 1), sign = (x, y) => y >= 0 ? Math.abs(x) : -Math.abs(x);
    let anorm = 0; for (let i = 1; i <= n; i++) for (let j = Math.max(i - 1, 1); j <= n; j++) anorm += Math.abs(a[i][j]);
    let nn = n, t = 0;
    while (nn >= 1) { // hqr
      let its = 0, l;
      do {
        for (l = nn; l >= 2; l--) { let s = Math.abs(a[l - 1][l - 1]) + Math.abs(a[l][l]); if (s === 0) s = anorm; if (Math.abs(a[l][l - 1]) + s === s) { a[l][l - 1] = 0; break; } }
        let x = a[nn][nn];
        if (l === nn) { wr[nn] = x + t; wi[nn--] = 0; }
        else {
          let y = a[nn - 1][nn - 1], w = a[nn][nn - 1] * a[nn - 1][nn];
          if (l === nn - 1) {
            const p = 0.5 * (y - x), q = p * p + w; let z = Math.sqrt(Math.abs(q)); x += t;
            if (q >= 0) { z = p + sign(z, p); wr[nn - 1] = wr[nn] = x + z; if (z) wr[nn] = x - w / z; wi[nn - 1] = wi[nn] = 0; }
            else { wr[nn - 1] = wr[nn] = x + p; wi[nn - 1] = -(wi[nn] = z); }
            nn -= 2;
          } else {
            if (its === 60) throw new Error('The eigenvalues did not converge');
            if (its === 10 || its === 20) { t += x; for (let i = 1; i <= nn; i++) a[i][i] -= x; const s = Math.abs(a[nn][nn - 1]) + Math.abs(a[nn - 1][nn - 2]); y = x = 0.75 * s; w = -0.4375 * s * s; }
            ++its;
            let m, p = 0, q = 0, r = 0, z = 0;
            for (m = nn - 2; m >= l; m--) {
              z = a[m][m]; r = x - z; let s = y - z;
              p = (r * s - w) / a[m + 1][m] + a[m][m + 1]; q = a[m + 1][m + 1] - z - r - s; r = a[m + 2][m + 1];
              s = Math.abs(p) + Math.abs(q) + Math.abs(r); p /= s; q /= s; r /= s;
              if (m === l) break;
              const u = Math.abs(a[m][m - 1]) * (Math.abs(q) + Math.abs(r)), v = Math.abs(p) * (Math.abs(a[m - 1][m - 1]) + Math.abs(z) + Math.abs(a[m + 1][m + 1]));
              if (u + v === v) break;
            }
            for (let i = m + 2; i <= nn; i++) { a[i][i - 2] = 0; if (i !== m + 2) a[i][i - 3] = 0; }
            for (let k = m; k <= nn - 1; k++) {
              if (k !== m) {
                p = a[k][k - 1]; q = a[k + 1][k - 1]; r = 0; if (k !== nn - 1) r = a[k + 2][k - 1];
                if ((x = Math.abs(p) + Math.abs(q) + Math.abs(r)) !== 0) { p /= x; q /= x; r /= x; }
              }
              const s = sign(Math.sqrt(p * p + q * q + r * r), p);
              if (s !== 0) {
                if (k === m) { if (l !== m) a[k][k - 1] = -a[k][k - 1]; } else a[k][k - 1] = -s * x;
                p += s; x = p / s; y = q / s; z = r / s; q /= p; r /= p;
                for (let j = k; j <= nn; j++) {
                  p = a[k][j] + q * a[k + 1][j];
                  if (k !== nn - 1) { p += r * a[k + 2][j]; a[k + 2][j] -= p * z; }
                  a[k + 1][j] -= p * y; a[k][j] -= p * x;
                }
                const mmin = nn < k + 3 ? nn : k + 3;
                for (let i = l; i <= mmin; i++) {
                  p = x * a[i][k] + y * a[i][k + 1];
                  if (k !== nn - 1) { p += z * a[i][k + 2]; a[i][k + 2] -= p * r; }
                  a[i][k + 1] -= p * q; a[i][k] -= p;
                }
              }
            }
          }
        }
      } while (l < nn - 1);
    }
    return { re: wr.slice(1), im: wi.slice(1) };
  }
  // the eigenvector of the eigenvalue μ (complex) of a real n×n matrix, by inverse iteration: (A − μ'I)·x = b twice,
  // μ' a hair beside μ so the matrix can be solved; one LU factorisation (complex, partial pivoting)
  function eigenvector(A, n, mr, mi) {
    const e = 1e-10 * (Math.hypot(mr, mi) || 1), sr = mr + e, si = mi + e, re = Float64Array.from(A), im = new Float64Array(n * n), perm = new Int32Array(n);
    for (let i = 0; i < n; i++) { re[i * n + i] -= sr; im[i * n + i] -= si; }
    for (let c = 0; c < n; c++) {
      let piv = c; for (let r = c + 1; r < n; r++) if (Math.hypot(re[r * n + c], im[r * n + c]) > Math.hypot(re[piv * n + c], im[piv * n + c])) piv = r;
      perm[c] = piv;
      if (piv !== c) for (let j = 0; j < n; j++) { let t = re[c * n + j]; re[c * n + j] = re[piv * n + j]; re[piv * n + j] = t; t = im[c * n + j]; im[c * n + j] = im[piv * n + j]; im[piv * n + j] = t; }
      let pr = re[c * n + c], pi = im[c * n + c]; if (pr === 0 && pi === 0) { pr = re[c * n + c] = 1e-300; }
      const d = pr * pr + pi * pi;
      for (let r = c + 1; r < n; r++) {
        const ar = re[r * n + c], ai = im[r * n + c]; if (!ar && !ai) continue;
        const fr = (ar * pr + ai * pi) / d, fi = (ai * pr - ar * pi) / d; re[r * n + c] = fr; im[r * n + c] = fi;
        for (let j = c + 1; j < n; j++) { const br = re[c * n + j], bi = im[c * n + j]; re[r * n + j] -= fr * br - fi * bi; im[r * n + j] -= fr * bi + fi * br; }
      }
    }
    let xr = new Float64Array(n).fill(1), xi = new Float64Array(n);
    for (let it = 0; it < 2; it++) {
      for (let c = 0; c < n; c++) { const p = perm[c]; if (p !== c) { let t = xr[c]; xr[c] = xr[p]; xr[p] = t; t = xi[c]; xi[c] = xi[p]; xi[p] = t; } } // P·b
      for (let r = 0; r < n; r++) for (let c = 0; c < r; c++) { const fr = re[r * n + c], fi = im[r * n + c]; xr[r] -= fr * xr[c] - fi * xi[c]; xi[r] -= fr * xi[c] + fi * xr[c]; } // L (unit)
      for (let r = n - 1; r >= 0; r--) { // U
        let sr2 = xr[r], si2 = xi[r];
        for (let c = r + 1; c < n; c++) { const ur = re[r * n + c], ui = im[r * n + c]; sr2 -= ur * xr[c] - ui * xi[c]; si2 -= ur * xi[c] + ui * xr[c]; }
        const ur = re[r * n + r], ui = im[r * n + r], d = ur * ur + ui * ui;
        xr[r] = (sr2 * ur + si2 * ui) / d; xi[r] = (si2 * ur - sr2 * ui) / d;
      }
      let nr = 0; for (let i = 0; i < n; i++) nr = Math.max(nr, Math.hypot(xr[i], xi[i]));
      if (nr > 0) for (let i = 0; i < n; i++) { xr[i] /= nr; xi[i] /= nr; }
    }
    return { re: xr, im: xi };
  }

  /* ---------- SSI-COV ---------- */
  const MAX_ORDER = 120; // the highest model order: beyond it a run takes many seconds and adds only noise poles
  // chans: one Float64Array per channel (one length, one sample rate fs). o: {refs: the reference channels (indices,
  // default all), fMin / fMax: the frequency range looked at (the signals are resampled so that fMax is at most 80 %
  // of the new Nyquist frequency; poles outside the range are left out), blockRows (i; default: the lags span 3
  // periods of fLow, the lowest frequency of interest, default fs/50), maxOrder 40 (at most 120), minOrder 2, stepOrder 2, the stability limits df
  // 0.01 (relative frequency), dz 0.05 (relative damping), mac 0.98, and zMax 0.2 (largest damping ratio kept)}.
  // Returns {fs, q, i, l, r, refs, orders, poles: per order [{f, zeta, shape, order, stable: 's' | 'fv' | 'fd' | 'f' | 'u'}],
  // sv (singular values), N (samples used)}.
  function ssiCov(chans, fs, o = {}) {
    const l = chans.length, N0 = Math.min(...chans.map(c => c.length));
    if (!l) throw new Error('No channels');
    const fMax = Math.min(o.fMax || fs / 2, fs / 2), q = Math.max(1, Math.floor(0.4 * fs / fMax)), fsE = fs / q;
    const center = y => { let s = 0; for (let i = 0; i < y.length; i++) s += y[i]; s /= y.length || 1; const z = new Float64Array(y.length); for (let i = 0; i < y.length; i++) z[i] = y[i] - s; return z; };
    const ys = chans.map(c => center(decimate(center(c.subarray(0, N0)), q))), N = ys[0].length;
    const refs = (o.refs && o.refs.length ? o.refs : ys.map((_, k) => k)).filter(k => k >= 0 && k < l), r = refs.length;
    if (!r) throw new Error('No reference channels');
    let maxOrder = Math.max(2, Math.min(MAX_ORDER, Math.round(o.maxOrder || 40))); maxOrder -= maxOrder % 2;
    const fMin = Math.max(0, o.fMin || 0), fLow = Math.max(o.fLow || fMin || fsE / 50, fsE / 400);
    // block rows: as given, or enough for the lags to span 3 periods of fLow and for the highest order
    let i = o.blockRows ? Math.round(o.blockRows) : Math.max(Math.ceil(1.5 * fsE / fLow), Math.ceil((maxOrder + 2) / r), Math.ceil(maxOrder / l) + 2);
    i = Math.min(Math.max(i, 2), Math.floor(1600 / Math.max(l, r)), Math.floor(N / 20));
    if (i < 2) throw new Error('The signals are too short for SSI-COV');
    maxOrder = Math.min(maxOrder, i * r, (i - 1) * l); maxOrder -= maxOrder % 2;
    if (maxOrder < 2) throw new Error('Too few block rows or channels for SSI-COV');
    // the block Toeplitz matrix of lags 1 … 2i−1 (rows: i blocks of the channels, columns: i blocks of the references)
    const R = correlations(ys, refs, 2 * i - 1), m = i * l, cols = [];
    for (let qb = 0; qb < i; qb++) for (let b = 0; b < r; b++) {
      const c = new Float64Array(m);
      for (let pb = 0; pb < i; pb++) { const Rk = R[i + pb - qb]; for (let a = 0; a < l; a++) c[pb * l + a] = Rk[a * r + b]; }
      cols.push(c);
    }
    const { s, U } = topSVD(cols, maxOrder);
    // G = U↑ᵀU↑ and H = U↑ᵀU↓ once for the highest order; a lower order uses their leading blocks
    const up = (m - l), G = new Float64Array(maxOrder * maxOrder), H = new Float64Array(maxOrder * maxOrder);
    for (let a = 0; a < maxOrder; a++) for (let b = 0; b < maxOrder; b++) {
      let g = 0, h = 0; const ua = U[a], ub = U[b];
      for (let t = 0; t < up; t++) { g += ua[t] * ub[t]; h += ua[t] * ub[t + l]; }
      G[a * maxOrder + b] = g; H[a * maxOrder + b] = h;
    }
    const minOrder = Math.max(2, Math.round(o.minOrder || 2)), step = Math.max(1, Math.round(o.stepOrder || 2)), zMax = o.zMax ?? 0.2;
    const lo = Math.max(fMin, 0), hi = Math.min(o.fMax || fsE / 2, 0.98 * fsE / 2), orders = [], poles = [];
    for (let n = minOrder; n <= maxOrder; n += step) {
      const Gn = new Float64Array(n * n), Hn = new Float64Array(n * n);
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { Gn[a * n + b] = G[a * maxOrder + b]; Hn[a * n + b] = H[a * maxOrder + b]; }
      let A, ev;
      try {
        const X = solve(Gn, Hn, n); A = new Float64Array(n * n);
        for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) A[a * n + b] = X[a * n + b] * Math.sqrt(s[b] / s[a]); // A = S^-½·X·S^½
        ev = eigenvalues(A, n);
      } catch (e) { orders.push(n); poles.push([]); continue; }
      const list = [];
      for (let k = 0; k < n; k++) {
        const mr = ev.re[k], mi = ev.im[k]; if (!(mi > 0)) continue;   // one pole of each complex pair; real poles are no vibration
        const lr = Math.log(Math.hypot(mr, mi)) * fsE, li = Math.atan2(mi, mr) * fsE, w0 = Math.hypot(lr, li), f = w0 / (2 * Math.PI), zeta = -lr / w0;
        if (!(f >= lo && f <= hi && zeta > 0 && zeta < zMax)) continue;
        const psi = eigenvector(A, n, mr, mi), sh = { re: new Float64Array(l), im: new Float64Array(l) };
        for (let a = 0; a < l; a++) { let sr = 0, si = 0; for (let b = 0; b < n; b++) { const c = U[b][a] * Math.sqrt(s[b]); sr += c * psi.re[b]; si += c * psi.im[b]; } sh.re[a] = sr; sh.im[a] = si; } // C·ψ
        list.push({ f, zeta, shape: GM.normShape(sh), order: n });
      }
      list.sort((x, y) => x.f - y.f);
      orders.push(n); poles.push(list);
    }
    // stability against the next lower order: the nearest pole in frequency
    const dfMax = o.df ?? 0.01, dzMax = o.dz ?? 0.05, macMin = o.mac ?? 0.98;
    poles.forEach((list, j) => list.forEach(p => {
      const prev = j ? poles[j - 1] : [];
      let best = null; for (const x of prev) if (!best || Math.abs(x.f - p.f) < Math.abs(best.f - p.f)) best = x;
      if (!best || Math.abs(best.f - p.f) > dfMax * p.f) { p.stable = 'u'; return; }
      const dz = Math.abs(best.zeta - p.zeta) <= dzMax * p.zeta, dv = GM.mac(best.shape, p.shape) >= macMin;
      p.stable = dz && dv ? 's' : dv ? 'fv' : dz ? 'fd' : 'f';
    }));
    return { fs: fsE, q, i, l, r, refs, orders, poles, sv: Array.from(s), N, fMin: lo, fMax: hi };
  }

  // The modes of a stabilization diagram: the stable poles (o.use: 's' only, or 'sv' with those stable in frequency and
  // shape too) grouped by frequency (within o.df of the group's mean, default 1 %) and shape (MAC ≥ o.mac with the
  // group's first pole, default 0.9). groups: all groups; modes: those at o.minOrders model orders or more (default
  // 30 % of the orders, at least 3). Each: f and zeta (medians), their spread (standard deviations), the shape of the
  // pole nearest to the median frequency at the highest order, the number of orders, and the poles.
  function ssiModes(res, o = {}) {
    const use = o.use === 'sv' ? x => x.stable === 's' || x.stable === 'fv' : x => x.stable === 's';
    const pts = []; res.poles.forEach(list => list.forEach(p => { if (use(p)) pts.push(p); })); // the poles themselves, so a group's poles are those of the diagram
    pts.sort((a, b) => a.f - b.f);
    const df = o.df ?? 0.01, macMin = o.mac ?? 0.9, groups = [];
    for (const p of pts) {
      let best = null;
      for (const g of groups) { const d = Math.abs(p.f - g.f) / g.f; if (d <= df && GM.mac(g.poles[0].shape, p.shape) >= macMin && (!best || d < Math.abs(p.f - best.f) / best.f)) best = g; }
      if (best) { best.poles.push(p); best.f += (p.f - best.f) / best.poles.length; } else groups.push({ f: p.f, poles: [p] });
    }
    const median = a => { const b = a.slice().sort((x, y) => x - y), k = b.length >> 1; return b.length % 2 ? b[k] : (b[k - 1] + b[k]) / 2; };
    const sd = a => { if (a.length < 2) return 0; const mu = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - mu) ** 2, 0) / (a.length - 1)); };
    const out = groups.map(g => {
      const fs = g.poles.map(p => p.f), zs = g.poles.map(p => p.zeta), f = median(fs), zeta = median(zs), ords = new Set(g.poles.map(p => p.order));
      const near = g.poles.filter(p => Math.abs(p.f - f) <= 0.002 * f);
      const rep = near.length ? near.reduce((a, b) => b.order > a.order ? b : a) : g.poles.reduce((a, b) => Math.abs(b.f - f) < Math.abs(a.f - f) ? b : a);
      return { f, zeta, fSpread: sd(fs), zetaSpread: sd(zs), orders: ords.size, from: Math.min(...ords), shape: rep.shape, poles: g.poles };
    }).sort((a, b) => a.f - b.f);
    const minOrders = o.minOrders || Math.max(3, Math.round(0.3 * res.orders.length));
    return { groups: out, modes: out.filter(g => g.orders >= minOrders), minOrders };
  }

  const SSI = { ssiCov, ssiModes, MAX_ORDER, decimate, correlations, jacobiSVD, topSVD, eigenvalues, eigenvector, solve };
  if (typeof module !== 'undefined' && module.exports) module.exports = SSI; else root.SSI = SSI;
})(typeof window !== 'undefined' ? window : globalThis);
