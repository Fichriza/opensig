# Delivery Gate: opening a CSV file of several hundred MB (2026-12-03)

Scope: a 500 MB CSV did not open. In the desktop app the host read every opened file whole into one base64 text
(a 500 MB file is ~667 million characters, more than a JavaScript string holds; the host grew to 3.2 GB and never
answered), and the parser kept every row as its own array. Now:

- `IO.csvReader` reads text that comes in parts, straight into one growing Float64Array per column (sized from the
  file size); `IO.parseCsv` is the same reader on one text. Values are doubles, read exactly as `parseFloat` reads them
  (before: float32).
- ASCII / CSV import reads the file in 8 MB parts: the settings from a preview of its first 64 KB, then a progress
  dialog with Cancel from 32 MB on. The columns become the windows' data without a copy.
- Desktop: the Open dialog returns paths (with size and date); files are read when needed, in parts handed to the page
  in WebView2 shared memory (`readPart`), or over the app's own address (`mediaUrl`, as for a video) with a runtime
  older than 114. Recent signals, workspace reloads, batch and command-line files and a video's sound use the same
  path; `HOST.readFile` no longer goes through base64.
- Help: the CSV row of Opening signals says how large files are read and what limits them.

Direction (R-37): the app's classic look. The progress dialog is the app's own dialog with the same bar as the update
download. Dials ENERGY 1 / RHYTHM 1 / MOTION 1 (the bar moves only with real progress).

## Block 1: Hard Gate

- R-02 PASS: no em dash or new spaced en dash in new text. Window titles keep the existing "file – column" form of CSV windows, which scripts use to address windows.
- R-03 PASS: the progress dialog is the standard dialog; text and bar fit at the app's sizes.
- R-17 / R-18 / R-28 / R-38 PASS: no invented content. The numbers in Help (8 bytes per value, ~350 MB for 11 million rows of 4 columns) are measured: 4 × 11,048,931 × 8 bytes.
- R-23 PASS: no assets.
- R-24 PASS: Help names real paths and the real Cancel button.
- R-25 PASS: the dialog uses the theme's text and the existing `.upd-bar` colours.
- R-26 PASS: every control acts: OK in the import settings, Cancel during reading (stops, no windows, a toast says so).
- R-27 PASS: small file (no progress dialog), large file, Cancel, empty file and a file without numbers (the reader's errors, as before), lines cut anywhere between parts, CRLF, BOM, decimal comma, header row, ignored columns, ragged rows; a runtime without shared memory falls back to the slower address route.
- R-32 PASS: the app's dialog, progressbar role with aria values.
- R-33 PASS: written in source with Edit.
- R-34 PASS: the dialog and bar take the theme tokens of the update dialog; checked in light and dark mode during a real import.
- R-35 PASS: ran it. Reader against the old parser: 8,000 generated files, whole and in random parts, the same (old values = new values rounded to float32); 200,000 random numbers read to exactly parseFloat's double. 500 MB file (11,048,931 rows, 5 columns with time): Node 6.6 to 8.5 s; browser pane as a File 20.5 s from opening (reading 0.8 s, numbers 11.2 s); desktop test copy through File ▸ Open (its native dialog filled by a script addressing only that window) 8.2 s after OK, host process 55 MB (released build: 3.2 GB, no answer after 170 s). Parts by shared memory: 500 MB in 2.1 s, bytes checked at the start, the end, past the end and empty; Cancel at 264 of 477 MB; WAV, workspace and small decimal-comma CSV opened by path. `node --test`: 415 pass, 0 fail (22 skipped).
- R-36 PASS: Help states only what the code does.
- R-39 PASS: the dialog says what happens ("read in parts and turned into signals as it goes") and how far it is (MB and rows).
- R-40 PASS: no media; the page holds parts of 8 MB, not the file.

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: one dialog, shown only for files that take long enough to need it.

## Block 3: Liveliness

- Dials declared (1 / 1 / 1) and kept; nothing new in style.

## Block 4: Craftsmanship and Quality Locks

- C-1 PASS: each choice has a reason. Parts instead of one text: a string cannot hold the file. Hand-read numbers only where the result is provably parseFloat's (15 digits, a power of ten within ±22, one rounding), parseFloat for the rest. Shared memory: the address route reads ~30 MB/s, shared memory ~240 MB/s. The window's source stays `{type: 'file', name}` so a workspace saved without data does not start reloading CSV files.
- C-2 to C-5 PASS: works in the desktop app and the browser (Mac); progress, cancel and errors covered.
- R-05, R-11, R-15, R-16, R-20, R-21, R-29 to R-31 PASS: plain labels.

Side effect: in the desktop app the setting "Use file date/time as signal time when opening audio files" used the time of opening, because the host sent no file date. Files opened by path now carry their real date, so that setting works there as it does in the browser.

Result: PASS.
