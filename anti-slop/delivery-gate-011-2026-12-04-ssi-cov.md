# Delivery Gate: SSI-COV in the Geometry window (2026-12-04)

Scope: operational modal analysis by covariance-driven stochastic subspace identification (SSI-COV, Peeters and De
Roeck 1999), next to FDD and Enhanced FDD.

- `opensig/js/ssi.js` (new, pure, tested in Node): decimation (Blackman windowed sinc), correlations by FFT, block
  Toeplitz matrix, top singular vectors (seeded subspace iteration plus one-sided Jacobi SVD), state matrix by least
  squares for every order, eigenvalues (elmhes + hqr), eigenvectors (inverse iteration), poles, stability classes, and
  the modes picked from the stable poles.
- Geometry window: an **SSI-COV** tab (Run SSI-COV, Settings…, Use as modes) with the stabilization diagram (poles by
  class, the FDD curve behind, hover readout, click a column to add a mode), the list of modes (f, damping, stable
  orders, MAC with the FDD shape), and the animation of a mode's own shape ("Identified mode shape").
- Modes tab: a Method column (EFDD, or SSI with its stable orders); SSI-COV rows animate their own shape; Identify modes
  replaces everything with EFDD, + Current and the EFDD settings keep the SSI-COV modes. Copy and Excel carry the method,
  the stable orders and spreads, and the SSI-COV settings on the Info sheet.
- Help: a new topic "SSI-COV: modes in the time domain" with the formulas; the Modes topic links to it; F1 on the tab
  opens it. README section.
- Fixed on the way: the FDD plot and the new diagram are drawn again when the window is resized (they stayed at their
  old size and looked blurred after maximizing).

Direction (R-37): the Geometry window's own look: the same plot style as the FDD tab, the same buttons, tables and hint
lines. Dials ENERGY 1 / RHYTHM 1 / MOTION 1 (nothing moves except the mode animation that was there).

## Block 1: Hard Gate

- R-02 PASS: no em dash and no new spaced en dash in new text (checked on the diff and the new files). The legend's
  line sign is a box-drawing line (─). One pre-existing EFDD tooltip with an en dash moved with its line, unchanged.
- R-03 PASS: the diagram is 280 px high and the width of the side pane; tabs wrap if the pane is narrow.
- R-17 / R-18 / R-28 / R-38 PASS: no invented numbers. Every claim in Help and the tab is measured: four modes within
  0.5 % and MAC > 0.99 on the bridge deck; over six 600 s records the mean damping within 6 % of the true one; the
  record-to-record scatter of the damping about half that of Enhanced FDD (8 records of 300 s: ±0.24 against ±0.35,
  ±0.17 against ±0.32, ±0.08 against ±0.16, ±0.06 against ±0.15 percentage points), and smaller in the test. A claim
  that SSI-COV separates close modes was removed: not tested.
- R-23 PASS: no assets.
- R-24 PASS: Help names the real tab, buttons, settings and defaults.
- R-25 / R-34 PASS: the diagram uses the FDD plot's theme colours; checked in light and dark mode.
- R-26 PASS: every control acts: Run SSI-COV, Settings… (Apply reruns, Defaults), Use as modes, × in the list, a click
  on a column (adds the mode), a click on a row (animates), the Modes tab rows, Copy and Excel.
- R-27 PASS: covered: no channels or not read yet (message), one setup or several (one at a time), all or reference
  channels, a whole range and a zoomed range (resampled), an order higher than the block rows allow (lowered), a click
  on empty space (nothing) and on an unstable pole (message), stale results after the channels change (note), EFDD and
  SSI-COV modes in one table.
- R-32 PASS: the diagram canvas has role img and a label; the list is a table; buttons are buttons.
- R-33 PASS: written in source with Edit and Write (two helper scripts halved backslashes in the new Help formulas and
  wrote the transposes as ^T after the renderer showed `\top` unsupported).
- R-35 PASS: ran it. `node --test`: 431 pass, 0 fail (22 skipped); `test/ssi.test.js` (8 tests): SVD against
  reconstruction, subspace iteration against the exact SVD, eigenvalues of a companion matrix (complex pair included)
  and eigenvector residuals of a random 30×30 matrix, decimation (passband within 0.2 %, stopband below −60 dB),
  correlations against plain sums, the four bridge modes three ways (resampled, two references, whole range), damping
  without bias and steadier than EFDD, limits. Browser (local server): the bridge example, Run (4 modes, 0.7 s), remove
  and re-add a mode by clicking its column, Use as modes, the Modes tab with SSI and EFDD rows, the Excel book
  (captured: sheets Modes, MAC, Mode shapes, Info with the SSI-COV settings), the FDD range zoomed to 0.3 to 20 Hz and
  order 60 (resampled to 50 Hz, 24 block rows, 0.45 s), dark mode, the Help topic (26 formulas, none in error).
  Desktop test copy (own data folder, `OpenSig-ssi.exe`): the same four modes in 0.6 s, the diagram drawn at its size,
  the torsion mode animated; closed through its own pipe.
- R-36 PASS: Help and hints state only what was measured or what the code does.
- R-39 PASS: the tab says what SSI-COV does, which range it looks at and what to press; the diagram has a legend.
- R-40 PASS: the run is bounded (order at most 120, block rows at most 1600 / channels), and shows "Running…" while it
  works.

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: one tab next to FDD and Modes; the results join the Modes
  table rather than a second table.

## Block 3: Liveliness

- Dials declared (1 / 1 / 1) and kept; nothing new in style.

## Block 4: Craftsmanship and Quality Locks

- C-1 PASS: each choice has a reason. The FDD tab's range as the band: the user already chooses the band there, and
  resampling to it keeps the poles away from μ = 1. Subspace iteration: the block Toeplitz matrix can be 480×480 and only
  the top 40 to 120 singular vectors are needed. U↑ᵀU↑ and U↑ᵀU↓ once for the highest order: a lower order uses their
  leading blocks. Inverse iteration only for poles in the range: the eigenvectors are needed for the shapes and MAC.
  Modes kept in one table with a Method column: EFDD and SSI-COV can be compared mode by mode, with the model too.
- C-2 to C-5 PASS: works in the browser, the Mac page and the desktop app; empty, busy, stale and error states shown.
- R-05, R-11, R-15, R-16, R-20, R-21, R-29 to R-31 PASS: plain labels.

Result: PASS.
