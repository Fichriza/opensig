# Delivery Gate: report as Word or PDF (2026-12-23)

Asked for: the geometry, modes, tracking plots, cable tensions and noise check in one Word or PDF document.

- `opensig/js/report.js` (new): File ▸ **Report as Word or PDF…**, the dialog and the sections: structure and sensors,
  signal quality, modes, modes over time, cable tension, remarks.
- `opensig/js/reportdoc.js` (new, pure, tested in Node): writes the document as Word (.docx) or as the page to print.
- `geometry.js`, `tracking.js`, `cable.js`, `noise.js`: each window can draw its own plots on another canvas, in light
  colours and at 3 pixels per CSS pixel. `i18n.js`: `I18N.as(code, fn)`, the texts of a report in its own language.
- `desktop/Program.cs`: the host call `printPdf` saves the page as PDF without a print dialog.
- The project's details are saved with the workspace; author, organisation, language and format on the computer.
- Translations (`js/lang/report.js`), Help topic "Report as Word or PDF", both READMEs.

Direction (R-37): a plain engineering report. One text typeface (Calibri, Microsoft YaHei for Chinese), rules instead of
filled tables, colour only in the figures. Dials ENERGY 1 / RHYTHM 1 / MOTION 1.

## Block 1: Hard Gate

- R-02 PASS: no em dash and no spaced en dash in the new text (checked on the diff and the new files).
- R-03 PASS: A4 pages in English, Indonesian, Chinese (PDF or Word) and German: no table or figure leaves the margins. The
  dialog was seen at 1024 × 768; other sizes were not looked at.
- R-17 / R-18 / R-28 / R-38 PASS: every number in a report comes from the open windows; a value that is missing is "–".
- R-23 PASS: no assets.
- R-24 PASS: Help names the real menu entry, parts and limits.
- R-25 / R-34 PASS: calculated by formula (the contrast MCP server did not connect), on white: text 15.93:1, notes and
  footer 5.88:1, labels in the figures 4.97:1.
- R-26 PASS: every field acts; Cancel makes nothing; the menu entry is off when there is nothing to report.
- R-27 PASS: covered: no window to report from, a part without a result (not offered, the dialog says why), an empty
  title, nothing ticked, a cable without a result, a PDF file that another program holds, the save dialog cancelled (by
  reading the code; the native save dialog was replaced in the tests).
- R-32 PASS: pictures have alternative texts, tables have repeated head rows, headings are real headings, and the
  language of the document is set.
- R-33 PASS with a note: new files written with Write; changes to existing files made by small Node scripts of exact
  replacements that stop when a text is not found the expected number of times.
- R-35 PASS: ran it. See the tests below.
- R-36 PASS: the report says what limits it: one setup of several, setups that fit badly, tables cut at 80 rows.
- R-39 PASS: the dialog explains the empty lines, the remarks and the parts not offered yet.
- R-40 PASS: 10 channels, 4 modes, tracking, 3 noisy signals and 2 cables: 0.2 to 0.6 s for both files together.

## Tests

- `node --test`: 456 pass, 0 fail (22 skipped, as before), 5 of them new (`test/report.test.js`).
- Desktop test copy (own data folder): Word files in English and Indonesian opened in Microsoft Word (the last one with
  repair switched off): pages, pictures with their alternative texts, tables, headings and proofing language as expected;
  PDF in English, Indonesian, Chinese and German rendered and looked at; an empty title and no part ticked refused; the dialog used in dark mode; a locked PDF file; two workspace tabs saved and restored.
- Browser: the dialog in English and Indonesian, Word download (caught in the page), the print route with the print dialog
  replaced, a workspace file saved and opened.
- Not tested: the Mac app, a real print dialog of a browser, LibreOffice, real bridge records.

## Problems found while testing, all fixed

- 153 clipped places filled three pages: the table now has their number and time, and the plot shows where they are.
- The margins of the PDF were grey, the colour of the app behind the page.
- SSI-COV modes of one setup looked as if half of the deck stood still: the report now says so.
- Names given by the user were translated when they matched a text of the interface.
- The title stayed English in a German report; "Contents" was "table of contents" in Indonesian.

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: no decoration; the figures are the windows' own plots.
