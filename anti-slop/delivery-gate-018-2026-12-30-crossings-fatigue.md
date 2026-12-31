# Delivery Gate: Vehicle crossings and Fatigue (2026-12-30)

Asked for: "Tambahkan fitur ke OpenSig yang menurut Anda diperlukan." Chosen because OpenSig had the modes, the cables and the
deflection of a bridge, but nothing for the dynamic load test and nothing for the life of a steel detail.

- `opensig/js/crossmath.js` (new, pure): the crossings in a record, drift, natural frequency, static response, dynamic load
  allowance, damping of the free vibration, the values of the codes, the example.
- `opensig/js/crossing.js` (new): Signal tools ▸ **Vehicle crossings (dynamic load allowance, damping)**, its window, the
  Control Window entry, the example.
- `opensig/js/fatiguemath.js` (new, pure): rainflow counting, the strength curves of EN 1993-1-9 and AASHTO LRFD, damage, life.
- `opensig/js/fatigue.js` (new): Signal tools ▸ **Fatigue (rainflow counting, life)**, its window, Control Window entry, example.
- `js/report.js`: the parts "Dynamic load test" and "Fatigue" in the Word and PDF report.
- Translations (`js/lang/bridge.js`), Help topics (also F1), both READMEs.

Direction (R-37): both follow Room acoustics: the values first, then what to know about them, tables left, plots right, the
same type, lines and buttons. Dials ENERGY 1 / RHYTHM 1 / MOTION 1.

## Block 1: Hard Gate

- R-02 PASS: no em dash and no spaced en dash in the new files and in the lines added (checked by script; "0–5" is a range).
- R-03 PASS: at 1280 × 860, in the desktop app and at 390 × 844; no window is wider than its page, the table scrolls by itself.
- R-17 / R-18 / R-28 / R-38 PASS: every value is measured; what cannot be measured is "–", with the reason beside it.
- R-23 PASS: no new icons or other assets.
- R-24 PASS: Help names the real menu entries, the real examples and the limits.
- R-25 / R-34 PASS: calculated by formula (the contrast MCP server did not connect): curves 5.6:1 and 5.1:1 light, 7.3:1 and
  9.2:1 dark. The findings have signs (✕ ! ✓) as well as colours; dashed lines are told apart without colour.
- R-26 PASS: every button acts or says why it cannot.
- R-27 PASS: covered: analysing, no crossing, an acceleration, noise alone, a record that starts during a crossing, gaps, a
  signal without a unit, a dead gauge among good ones, one gauge that goes down, a slow crossing that is not there, no span
  entered, every crossing left out, a record that grows, a signal closed, a workspace saved and loaded.
- R-32 PASS: rows are chosen with Enter or Space; plots and boxes have names.
- R-33 PASS with a note: new files written whole; changes to existing files made by small Node scripts of exact replacements
  that stop when a text is not found exactly once.
- R-35 PASS: ran it. See the tests below.
- R-36 PASS: Help gives the errors found in simulations and says that the allowance was not compared with a load test on a
  real bridge, nor the fatigue with another program. The windows say when a record is too short for a life.
- R-39 PASS: the first line of each window is the result.
- R-40 PASS with a note: an hour of traffic 0.2 s for the fatigue; three days at 50 Hz (13 million samples) 2.9 s; crossings in
  six hours 1.9 s and in a day 7.6 s, in one go, with the page at rest meanwhile.

## Tests

- `node --test`: 488 pass, 0 fail (22 skipped, as before), 14 of them new.
- Crossings: 60 simulated ones (spans of 15 to 100 m, 10 to 80 km/h): allowance from filtering within 5.2 points per cent from
  30 m on and within 8.5 below; with a slow crossing within 2.5. Pure decays: frequency within 1 %, damping within 6 % of its value.
- Fatigue: the worked example of ASTM E1049-85; the points of the EN curves; the AASHTO constants and thresholds against the
  table of the 75-year equivalent traffic (within 0.6 %). A program written apart from OpenSig, with the four-point method,
  gives the same life for the example (28.36 years for category 80, 7.89 for 56).
- Desktop test copy with its own data folder: both examples, the report in Indonesian; the Word file and both Excel files are
  whole and every part of them can be read.
- Browser: choosing and leaving out crossings, all settings, Copy and Excel (caught), F1, dark mode, Indonesian, German, Chinese.
- Not tested: records of a real bridge; the Mac app, Firefox and Safari; the clauses of SNI 1725:2016 and most constants of
  AASHTO were not read in the codes themselves, only in papers that quote them or from knowledge.

## Problems found while testing, all fixed

- A vehicle that bounces slowly on a short span was counted as static load: the filter now depends on each crossing.
- Noise, a slow drift by the sun, and shocks in an acceleration were taken for crossings.
- One crossing with two modes beating gave a damping three times too high: such decays now give none.
- A crossing left out changed to another one when the first signal was closed.
- "Share of the damage" was drawn for a detail without damage; "5.551e-17" stood on an axis instead of 0.

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: no decoration; each plot shows where a value comes from.

## Block 3: Quality Locks

- PASS: same buttons, tables and type as the windows beside it.
