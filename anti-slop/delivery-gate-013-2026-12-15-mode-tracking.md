# Delivery Gate: tracking modes over time (2026-12-15)

Scope, as chosen by the user: records from both sources (segments of a long recording, and a series of record files),
results in a Tracking tab plus signal windows, and an environment channel such as a temperature.

- `opensig/js/trackmath.js` (new, pure, tested in Node): whole segments of a recording, a reference shape on a record's
  channels, the pairing of a record's modes with the reference modes (frequency limit, MAC level, highest MAC first,
  each record mode once, frequency alone where the reference does not move), one record by SSI-COV, the mean of a
  channel over a record, the least-squares line with r, and the summary per mode.
- `opensig/js/tracking.js` (new): the Geometry window's **Tracking** tab. Track modes… (records, pairing limits, the
  SSI-COV range, the environment channel), progress with Stop, a summary table, a strip plot per mode over time or
  against the environment channel with a hover readout, Windows… (signal windows of the tracks, clock time), Copy,
  Excel… (Records, Summary, Info). The results are kept with the geometry, so with the workspace.
- A file series: each file's signals take the place of the source windows of the channels (title without the file
  name, else position), the analyses recalculate, and the windows get their own data back at the end; the files do
  not enter the recent files list.
- `opensig/js/ui.js`: `UI.fileSeries(on)`: while a series is read, a dialog with fields is asked once and its answer
  used for the later files of the same title (CSV settings, sample rate, raw format); info toasts are held back.
- `opensig/js/geometry.js`: the tab, its pane hook, the workspace renumbering of the environment window, F1, redraw on
  a change of language.
- Translations (`js/lang/tracking.js`, 86 rows), Help topic "Tracking modes over time" (with the formulas; the
  Geometry overview now names all ten tabs, SSI-COV included, which it had missed), both READMEs.

Direction (R-37): the Geometry window's own look, as the SSI-COV tab: the same buttons, hint lines, table and plot
style. Dials ENERGY 1 / RHYTHM 1 / MOTION 1 (nothing moves but the progress bar).

## Block 1: Hard Gate

- R-02 PASS: no em dash and no spaced en dash in new text (checked on the diff and the four new files). Two that crept
  in (the window list in the environment select, the Excel title) were replaced by " · " and ":".
- R-03 PASS: the summary table was first too wide for the 420 px side pane (damping and slope cells wrapped onto three
  lines); the spreads and r moved into tooltips, and it fits in English, German, Indonesian and Chinese. The hover
  readout was cut at the right edge; it is now two lines kept inside the plot.
- R-17 / R-18 / R-28 / R-38 PASS: every number in Help and the README is measured. One hour of the simulated deck,
  frequencies 0.2 % lower per °C, 12 segments of 300 s: every mode in every segment within 0.29 % of its true
  frequency; slopes −0.00638 / −0.00973 / −0.0238 / −0.0312 Hz/°C against true −0.0064 / −0.0094 / −0.0242 / −0.0306
  (within 3.5 %); r −1.00. Node test: five records at −5 to 35 °C, every mode within 1 %, slope within 20 %, r < −0.98.
- R-23 PASS: no assets.
- R-24 PASS: Help names the real tab, buttons, fields and defaults (10 %, 0.8, the range rule).
- R-25 / R-34 PASS with a change: in dark mode the mode colours on text were 2.6 to 3.0:1 (estimated by formula; the
  contrast MCP server did not connect). Now the labels are in the text colour (15.9:1 light, 14.1:1 dark) with a dot
  of the mode's colour, and the mode colours are a light-mode set (3.96 to 6.38:1 on #fff) and a dark-mode set (6.41
  to 9.92:1 on #15181d). The axis numbers keep the Geometry window's muted grey (3.06:1 on white), as in the FDD tab.
- R-26 PASS: every control acts: Track modes… (Start, Cancel), Stop, the "Over time / Against" select, a click on a
  table row (one mode; again: all), hover on a point, Windows… (four kinds), Copy, Excel….
- R-27 PASS: covered: no modes (warning, error on start), no channels, a mode missing in a record (gap; test), files
  from more than one source file or not from a file (message), a file that cannot be read or analysed (counted, reason
  in the tooltip and the workbook), Stop (records kept, "stopped after"), modes changed since (note), a run while
  the window closes (stops), environment matched by clock time or by time axis, records without clock time (seconds).
- R-32 PASS: the plot canvas has role img and a label; the progress bar has role progressbar with its value; the
  swatches are aria-hidden next to the mode number.
- R-33 PASS: written in source with Edit and Write.
- R-35 PASS: ran it. `node --test`: 443 pass, 0 fail (22 skipped, as before); `test/track.test.js` (6 tests) and
  `test/i18n.test.js` (6) pass; translation coverage 83.6 % (the Excel sheets stay English). Browser (local server):
  one hour in 12 segments with a temperature window (18 s), the table, both plots, hover, Windows… (8 windows, clock
  time), Copy and Excel captured in the page (not written to disk), the workspace saved and loaded (results and
  environment window kept), German, Indonesian and Chinese, dark mode, the Help topic (F1 on the tab; formulas
  without errors). File series in the browser (four CSV files given to the file picker in the page): the CSV dialog
  asked once, times from the file dates, the windows' own data back, no window left over. Desktop test copy (own data
  folder, `OpenSig-track.exe`, before the colour change): the same four CSV files written to disk, the folder from a
  stub of the folder dialog only, listed and read by the desktop host: the same results, the recent files list
  unchanged; closed through its own pipe.
- R-36 PASS: Help and hints say only what the code does or what was measured.
- R-39 PASS: the tab says what tracking does, what the records can be and what to press; the plot says what a point
  and a gap are.
- R-40 PASS: at most 5000 records; between records the page is drawn and Stop can be clicked; per record SSI-COV is as
  bounded as in its tab.

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: one tab after Modes; the tracks become ordinary signal
  windows rather than a second plotting system.

## Block 3: Liveliness

- Dials declared (1 / 1 / 1) and kept; nothing new in style.

## Block 4: Craftsmanship and Quality Locks

- C-1 PASS: each choice has a reason. Fixed reference modes (the Modes tab) rather than following the last record: a
  track cannot drift onto another mode. Highest MAC first: two references near one frequency get the record mode
  whose shape is theirs. The file series through the source windows: filters and integration between file and
  channel apply to every file as they do to the first. Dialog answers kept for the series: a hundred files would
  otherwise ask a hundred times.
- C-2 to C-5 PASS: works in the browser and the desktop app; the Mac app loads the same page and uses the browser's
  file picker (not run on a Mac). Empty, running, stopped, partial and error states shown.
- R-05, R-11, R-15, R-16, R-20, R-21, R-29 to R-31 PASS: plain labels.

Not checked: the Mac app; a series of hundreds of files (four were run); the HTTP API and MCP server do not offer
tracking.

Result: PASS.

## Follow-up: bugs found by a review of the code (same day)

- After a file series the SSI-COV and Modes tabs said the channels had changed (and the Modes tab lost its correlation
  plot), though the windows had their own data back: their results now belong to the channels again when they were
  current before the run and were not replaced during it.
- A workspace loaded during a run reuses window numbers: the run now checks it has the same window, not only the same
  number, before it gives data back or writes results.
- Cancelling a question while the files were read (the CSV settings) asked again for every file: it now stops the run.
  A run stopped before its first record no longer throws away the earlier results.
- Cancelling the browser's file picker left the run waiting for ever: it now ends quietly.
- The environment list offered spectra (FFT windows) and the channels themselves: now only other signals over time.
  With a file series, an environment channel that is not in the files (a separate temperature log) was refused: it is
  now matched to each file by clock time, or refused with a reason when it has none.
- A missing damping ratio became 0 % in the damping windows and in Copy and Excel: now empty.
- The frequency range of the last run was reused even when the modes now lay outside it: it is widened to cover them.
- Stop gave no sign until the record ended: the button now reads "Stopping…" and is off. The active window comes back
  after a file series.
- Checked: `node --test` 443 pass, 0 fail (22 skipped). Browser: the separate temperature log (0, 10, 20, 30 °C
  exactly), the environment list, the active window and both tabs without the stale note after a series, a cancelled
  question (one question, run stopped, windows restored, earlier results kept), "Stopping…". Desktop test copy rebuilt
  (`OpenSig-track.exe`, own data folder): the four files again with the same results, both tabs without the note, the
  active window back, the recent files list unchanged; closed through its own pipe. The empty damping and the
  guard for a geometry without a mode list were made with one Node script of six exact replacements instead of Edit
  (R-33 note).
