# Delivery Gate: Audio analyzer (2026-12-23)

Asked for: the FLAC analyzer suggested before, with an icon beside those of cable tension and modal analysis.

- `opensig/js/flac.js` (new, pure): a FLAC reader after RFC 9639 with its checks (CRC-8, CRC-16, MD5).
- `opensig/js/audiomath.js` (new, pure): loudness, true peak, DR, clipping, used bits, spectrogram, the search for a lossy
  source; a WAV reader with exact values; the example files.
- `opensig/js/audio.js` (new): Signal tools ▸ **Audio analyzer (FLAC, WAV, MP3)…**, the window, the big icon and the example.
- `js/host.js`, `desktop/Program.cs`: `listFiles` can look into the folders inside a folder.
- Translations (`js/lang/audio.js`), Help topic "Audio analyzer (FLAC, WAV, MP3)" (also F1), both READMEs.

Direction (R-37): the window follows Noise analysis (table above, details below, the same type, lines and buttons). The icon
follows the two beside it: dark grey axis, light blue area, dark blue details, one red curve. Dials ENERGY 1 / RHYTHM 1 /
MOTION 1.

## Block 1: Hard Gate

- R-02 PASS: no em dash and no spaced en dash in the new files and in the lines added (checked by script).
- R-03 PASS with a limit: seen at 1440 × 900 and in the desktop app; the columns wrap by the same rules as in Noise analysis.
  Phone sizes were not looked at.
- R-17 / R-18 / R-28 / R-38 PASS: every value is measured from the file; a value that is missing is "–".
- R-23 PASS: the icon was asked for; it is drawn for OpenSig as SVG in the code. No other assets.
- R-24 PASS: Help names the real menu entry, the real example and the limits.
- R-25 / R-34 PASS: calculated by formula (the contrast MCP server did not connect), on the window and on a chosen row, light
  and dark: marks from 5.24:1, folder names and hints from 4.81:1 (they were 3.06:1 and were darkened for this window). A
  mark has a sign (✕ ! ✓) and words, not colour alone.
- R-26 PASS: every button acts; Stop is there only while files are read, Copy and Excel only with files.
- R-27 PASS: covered: nothing opened yet, waiting, analysing with its progress, stopped, a file that is no audio, an empty
  folder, a damaged block, a file cut short, a file without a checksum, a silent file, a workspace without spectrograms.
- R-32 PASS: rows are chosen with Enter, Space and the arrow keys and keep the focus; column titles are buttons with
  `aria-sort`; plots have names.
- R-33 PASS with a note: new files written whole; changes to existing files made by small Node scripts of exact
  replacements that stop when a text is not found the expected number of times.
- R-35 PASS: ran it. See the tests below.
- R-36 PASS: a cutoff is called evidence, not proof; "Nothing suspicious" instead of "lossless"; Help says what was tested
  and that DR was not compared with other programs.
- R-39 PASS: the first screen says what the window does and has both buttons on it.
- R-40 PASS: 5 minutes at 44.1 kHz take 2.5 s, 2 minutes at 192 kHz 3.9 s, in slices (the longest 85 ms); it also runs at
  full speed in a minimised window.

## Tests

- `node --test`: 466 pass, 0 fail (22 skipped, as before), 10 of them new. The FLAC reader gives back every kind of subframe,
  stereo mode and depth from 8 to 32 bits; loudness and true peak are within the tolerances of EBU Tech 3341 and 3342.
- Real files made with the encoders of Windows from music-like sound: the MD5 of all 7 FLAC files is right. Made from MP3 of
  128 kbit/s and AAC of 128: "probably lossy source"; AAC of 192: "cut off at 19.4 kHz"; MP3 of 192 and 320: "possibly from
  an MP3"; 16 bits in 24: found; the original: nothing suspicious. None of the 70 sounds of Windows is called lossy.
- Desktop test copy (own data folder): a folder with folders inside, 13 files, one with a single changed bit, one cut short,
  a text named .mp3; sorting, keyboard, Copy and Excel (caught), a workspace saved and loaded, Analyse again, Open as signals.
- Browser: files dropped on the window, Stop, F1, dark mode, English, Indonesian, Chinese and German.
- Not tested: commercial music, encoders other than those of Windows, the Mac app, Firefox and Safari, a dropped folder,
  FLAC files over 5 minutes, a library of thousands of files.

## Problems found while testing, all fixed

- MP3 of 192 and 320 kbit/s have no overall cutoff and passed as lossless: now found by the moments without sound above 16 kHz.
- Five sounds of Windows (bells that end near 3 kHz) were called lossy: the search starts at 9.5 kHz and asks for emptiness above.
- The clipped example was not clipped; the places of clipping repeated one moment twelve times.
- The analysis would have been slow in a minimised window (timers run once a second there).
- The status line of the window said "0 files".

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: no decoration; the spectrogram and the spectrum show the cutoff.

## Block 3: Quality Locks

- PASS: same buttons, tables and type as the windows beside it; signs and words instead of badges.
