# Delivery Gate: noise analysis and cleaning (2026-12-23)

Scope, as chosen by the user: spikes, offset and drift, clipping and dropouts (no mains hum); broadband noise reported
only; cleaned signals as linked windows, many channels at once.

- `opensig/js/noisemath.js` (new, pure, tested in Node): spikes, clipping, flat stretches, gaps, offset, trend, slow
  wander, noise floor with the signal-to-noise ratio per octave band, and the cleaning.
- `opensig/js/noise.js` (new): the **Noise analysis** window (a row per signal; values, places found, the signal with
  the places marked, the spectrum with the floor; Clean…, Settings…, Copy, Excel…), the operation `denoise` (a cleaned
  signal, linked to its original), the entries in Signal tools and the Control Window, and an example.
- Properties (Ctrl+P) and F1 know both; the assistant (MCP) and the HTTP API list `denoise` with its settings.
- Translations (`js/lang/noise.js`, 136 rows), Help topic "Noise analysis and cleaning", both READMEs.

Direction (R-37): the look of the Cable tension window: the same bar, tables and plot frame. Dials ENERGY 1 / RHYTHM 1 /
MOTION 1.

## Block 1: Hard Gate

- R-02 PASS: no em dash and no spaced en dash in the new text (checked on the diff and the new files).
- R-03 PASS: at 1440 × 860 in English and German, and at 760 × 900 in English, no table or bar is wider than its place.
- R-17 / R-18 / R-28 / R-38 PASS: the numbers in Help and README are measured: no false spike in 10 clean simulated
  channels of 600 s and in 130 truck-like bursts; 20 of 20 spikes of 8 to 27 times the RMS found.
- R-23 PASS: no assets. The example is computed from the bridge deck example.
- R-24 PASS: Help names the real menu entries, limits and choices.
- R-25 / R-34 PASS: calculated by formula (the contrast MCP server did not connect): trace, spike and clipping colours
  5.09 to 5.89:1 on white, 6.41 to 9.16:1 on the dark background. Kinds differ in shape too (triangle, bar, band).
- R-26 PASS: every control acts: rows (mouse and keyboard), places, a click in the signal plot, Clean… (all, one),
  Settings… (Defaults, Apply), Copy, Excel…, Properties of a cleaned window.
- R-27 PASS: covered: a dead signal, one without values, a very short one, a spectrum (refused), a signal closed while
  the window is open, all closed, nothing found, long signals ("Analysing 3 of 5"), a recording in progress (at most one
  analysis a second; not tried with a live device).
- R-32 PASS: canvases have role img and a label; rows can be focused and chosen with Enter or Space, with a visible
  outline; findings are bold and in words, not only in colour.
- R-33 PASS with a note: new files written with Write; changes to existing files made by small Node scripts of exact
  replacements that stop when a text is not found exactly once.
- R-35 PASS: ran it. `node --test`: 451 pass, 0 fail (22 skipped, as before), 8 of them new (`test/noise.test.js`).
  Browser: the example (every fault found, nothing else), a place shown in its window, cleaning of all and of one,
  Properties, several signals, the workspace saved and opened again, English, German, Indonesian, Chinese, dark mode,
  Copy and Excel (captured in the page), Help (formulas without errors), 10 channels of an hour in 0.9 s. Desktop test
  copy (own data folder, `OpenSig-noise.exe`): a CSV file with two spikes and 40 empty cells: 2 spikes and one 0.4 s
  dropout, both cleaned; `denoise` through the HTTP API's handler; closed through its own pipe.
- R-36 PASS: Help says what the method assumes (white noise from 60 to 80 % of the highest frequency) and where it fails.
- R-39 PASS: each column has a tooltip; the window says what a click does.
- R-40 PASS: an hour at 1 kHz takes 0.5 to 1.3 s (Node); between long signals the page is released.

## Problems found while testing, all fixed (the first five have a test)

- Spikes: a plain median filter called ordinary vibration spikes; a spike must now stand out twice. Bursts at the
  arrival of a truck gave 36 false spikes in 250 bursts; the ends of a signal gave one.
- A temperature in steps of 0.1 °C gave 239 false flat stretches: the lengths now grow with the ordinary repeats.
- One spike above a clipped signal hid half of its clipping: spikes are left out before the limits are looked for.
- The noise floor read half its value behind a logger's filter: it is now taken below 80 % of the Nyquist frequency.
- The CSV reader gives 0 for an empty cell: runs of 3 zeros or more count as lost values.
- German text of a signal clipped at both limits was put together wrongly; the plots did not follow the dark mode.

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: one window for finding and cleaning; the cleaned signals are
  ordinary signal windows.

## Block 3: Liveliness

- Dials declared (1 / 1 / 1) and kept.

## Block 4: Craftsmanship and Quality Locks

- C-1 PASS: each choice has a reason. Nothing is removed from the level unless chosen: for strain, temperature or
  static deflection it is part of the result. Clipping is not repaired: what was cut off is not known. Broadband noise
  is not reduced: ambient vibration is broadband too.
- C-2 to C-5 PASS: works in the browser and the desktop app; the Mac app loads the same page (not run on a Mac).
- R-05, R-11, R-15, R-16, R-20, R-21, R-29 to R-31 PASS: plain labels.

Not checked: the Mac app, a live recording, records of a real structure (all tests use simulated or built signals).

Result: PASS.
