# Delivery Gate: interface languages (2026-12-14)

Scope, as chosen by the user: the interface only (menus, toolbars, dialogs, tabs, messages) in Indonesian, Simplified
Chinese and German, next to English. The Help manual stays English.

- `opensig/js/i18n.js` (new): the code keeps writing its interface in English; the module translates what the page
  shows (text nodes, `title`, `aria-label`, `placeholder`), watched by a MutationObserver, by exact texts and by
  patterns with `{0}` for the parts that vary. A part of a pattern is translated as a text of its own; a pattern of
  placeholders only counts when a part was translated; a text of lines, or of pieces joined by " · ", that is not in
  the tables as a whole goes line by line and piece by piece; the pattern with the most fixed text is tried first.
  Each node keeps its English, so a change of language (or back to English) works from the English.
- `opensig/js/lang/*.js` (9 new tables): 2,079 exact texts and 344 patterns, one per line,
  `English ¦ Indonesian ¦ Chinese ¦ German`.
- Application settings ▸ Language: Automatic (the first of the four in the language list of Windows or the browser,
  else English), English, Bahasa Indonesia, 简体中文, Deutsch. Applied at once, saved with the settings.
- Geometry window: its two canvas labels (Deflection, order) ask `I18N.t()` and are drawn again on a change; the SSI-COV
  summary line was split into its pieces so each can be translated.
- Cable tension window: the calculation steps (prose around formulas) are marked `data-notr` and stay English, like
  the manual; translated piece by piece they came out half German, half English.
- `opensig/test/i18n-extract.js` (new): lists the interface texts of the code; `--missing` lists those without a
  translation. Help (topic "Window styles, dark mode and language") and both READMEs say what is translated and what
  is not.

Direction (R-37): no visual change. The words change, the layout stays; German, the longest, was checked for overflow.
Dials ENERGY 1 / RHYTHM 1 / MOTION 1.

## Block 1: Hard Gate

- R-02 PASS with a note: no em dash anywhere in the tables, code, Help or READMEs; no new spaced en dash in the new
  English text (Help, READMEs, settings hint, code comments). 336 translations keep a spaced en dash that is in their
  English text, so the message reads the same in every language; no translation adds one (checked by script). Four
  test strings copy app texts with their en dash.
- R-03 PASS: German in the Geometry window at 1280 × 800: no button, tab, heading or label cut off (checked by
  scrollWidth); one table heading ("R² der Anpassung") wraps onto two lines.
- R-17 / R-18 / R-28 / R-38 PASS: the numbers given are measured: 85.1 % of the 2,725 texts the extractor finds are
  translated; switching the language with the Geometry window open took 12 to 16 ms in the browser pane.
- R-23 PASS: no assets.
- R-24 PASS: Help and README name the real setting and its choices.
- R-25 / R-34 PASS: no colours changed.
- R-26 PASS: the setting acts at once, persists across a restart (desktop test copy), and Automatic follows the
  language list (tested in Node for de, id, in, zh-TW, fr then de, fr alone).
- R-27 PASS: covered: a text the tables do not know stays English; a file name inside a known text stays as it is; a
  text of unknown pieces is left alone; back to English restores every node from its English.
- R-32 PASS: `html lang` follows the language (zh-CN for Chinese); `aria-label` texts are translated too.
- R-33 PASS: written in source with Edit and Write.
- R-35 PASS: ran it. `node --test`: 437 pass, 0 fail (22 skipped, as before). `test/i18n.test.js` (6 tests): the tables
  have four filled columns and only the placeholders of their English; a text written twice has the same translations;
  every English key is in the code (texts put together at run time are marked in their table); more than 80 % of the
  extracted texts are translated; exact texts, patterns, nested patterns, pieces, lines, spaces and unknown texts in
  all three languages; the Automatic choice. Browser pane: the main window, menus, start page and examples in German;
  the Geometry window (bridge deck, SSI-COV, Modes, roving test with two setups) in Chinese, Indonesian and German,
  including tooltips and the caption under the 3D view; the Settings dialog in Indonesian; the Cable tension window
  in German; the Help topic. Desktop test copy (own data folder, `OpenSig-i18n.exe`): the tables load from the exe,
  Windows English gives English, German chosen in Settings applies at once and is still German after a restart; the
  Geometry window in German; closed through its own pipe. The later engine changes (pieces, lines, pattern order) and
  the cable steps were checked in the browser pane and Node, not again in a desktop build.
- R-36 PASS: Help and README state what is and is not translated as found in the checks above.
- R-39 PASS: the setting's hint says the manual stays English.
- R-40 PASS: a change of language walks the page once; the observer translates only what is added or changed.

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: one field in the existing Display section of the settings.

## Block 3: Liveliness

- Dials declared (1 / 1 / 1) and kept.

## Block 4: Craftsmanship and Quality Locks

- C-1 PASS: each choice has a reason. Translating the page rather than the code: about 2,700 texts in 30 files, and
  the code looks menus and windows up by their English labels, which the HTTP API and MCP server also use, so the
  data stays English. Patterns: many messages carry numbers and names. Window titles left alone: they are names the
  user and the API refer to.
- C-2 to C-5 PASS: works in the browser and the desktop app; the Mac app loads the same page (its build copies the
  whole folder; not run on a Mac).
- Known gaps, stated: 15 % of the extracted texts have no entry. Checked by file: most are TeX formulas (drawn as
  MathML, not translated), window-title fragments, technical names (Hann, dB(A)), key names, CSS selectors, Windows
  file-dialog filters, Excel sheet headings, and HTTP API and MCP answers. Text drawn in the graphs (axis units such as
  "sec") and the desktop app's own start screen and messages stay English.
- R-05, R-11, R-15, R-16, R-20, R-21, R-29 to R-31 PASS: plain labels.

Result: PASS.

## Follow-up: status bar

- The status bar's "parent W1, W2" and "4 linked child windows" stayed English. Three pattern rows added
  (main3.js); the plural one is marked as put together at run time.
- The test that looks for every key in the code applied the last note of a file to all its rows, because it read the
  notes in a filter and the rows in a later map. It reads both in one pass now. That uncovered one row of geometry2.js
  (the SSI-COV line with "setup {0}, ") that the code also builds from pieces; it moved under the note.
- Checked: 459 tests, 437 pass, 0 fail, 22 skipped. Browser pane: the parent, singular child and plural child pieces in
  German, Indonesian and Chinese, back to English on switching. The rebuilt exe was started as a test copy.
