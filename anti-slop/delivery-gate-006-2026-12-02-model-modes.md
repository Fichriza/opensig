# Delivery Gate: measured modes against a model (2026-12-02)

Scope: Geometry window ▸ Modes tab ▸ Model modes… reads the frequencies and mode shapes of a model (MIDAS Civil result
tables or any Node / Mode / UX UY UZ table, `femodes.js`), pairs the measured modes with the model modes by MAC at the
measured DOFs, with the frequency difference, a MAC table of every measured against every model mode, pairs chosen by
hand, "Model mode shape" in the animation box, two Excel sheets (Model comparison, Model MAC); Help page "Modes
against a model"; Help ▸ Examples ▸ Bridge deck: measured modes against a model; `test/femodes.test.js`; README. Also
fixed: the chip being animated (Modes and FDD tabs) lost its text under the pointer.

Direction (R-37): the Geometry window's own look: its tool buttons, chips, tables and MAC matrix colours, reused. Dials
ENERGY 1 / RHYTHM 1 / MOTION 1 (the existing shape animation only).

## Block 1: Hard Gate

- R-02 PASS: 0 em dashes and 0 spaced en dashes in the added lines, the new files and the new Help page (scan).
- R-03 PASS: the pairs table has fixed column widths inside the editor; the MAC table is as wide as the existing one; checked maximised at 800 px.
- R-17 / R-18 / R-28 / R-38 PASS: no statistics, testimonials or FAQ. The example's model is labelled as a model of the simulated deck. Help does not name MIDAS menu paths it cannot confirm; it says what the tables must hold.
- R-23 PASS: no assets.
- R-24 PASS: Help names real paths (Modes tab ▸ Model modes…, Help ▸ Examples ▸ Bridge deck: measured modes against a model).
- R-25 PASS: MAC cells use the existing matrix colours; the pair frame #1883d7 is 3.99:1 on white and 4.46:1 on the dark panel (a non-text mark, with bold text as well); the active chip is white on #cc0000, 5.89:1, now also under the pointer.
- R-26 PASS: every control acts: Model modes… (paste, Open file…, the live summary, Use these modes, the refusal of text without modes), Remove, Automatic pairs, the model mode list per row, the model chips and the MAC column headings (animate), a pairs row (animates the measured mode), the animation box's model mode list and Dwell / 0° / 180°, Excel… (6 sheets, the download intercepted).
- R-27 PASS: states: no model (hint), no measured modes (hint, chips still animate), no DOF at a model node (warning), DOFs at nodes the model lacks (listed), a model mode without a measured partner (listed with the reason), frequencies without shapes and shapes without frequencies (notes in the dialog), a node coordinate table (not taken for shapes).
- R-32 PASS: native buttons and selects; the per-row selects have aria-labels; the dialog is the app's own.
- R-33 PASS: written in source with Edit and Write.
- R-34 PASS: checked in light and dark mode.
- R-35 PASS: ran in the browser pane: the example (modes 3.202, 4.722, 12.070 and 15.276 Hz paired with model modes 1, 2, 4 and 5 at MAC 1.00, +5.0 % and −4.6 % for the first two, model mode 3 left unpaired), animating model modes 2 (torsion) and 3 (lateral), a MIDAS output-file text pasted (two-line header, blocks per mode), a pair chosen by hand and Automatic pairs, the Excel sheets, a workspace round trip (model and chosen pair kept), the two existing deck examples unchanged; no console errors from this build. `node --test`: 413 pass, 0 fail (22 skipped).
- R-36 PASS: Help states only what the code does (pairing rule and 0.5, kept nodes, Excel sheets, animation).
- R-39 PASS: labelled controls; the dialog's intro and live summary say what is needed and what was found.
- R-40 PASS: no media; the comparison is computed when the tab is drawn (modes × model modes × DOFs).

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: no visual technique added; the frame marks which MAC cell is a pair.

## Block 3: Liveliness

- Dials declared (1 / 1 / 1) and kept; the focal point is the pairs table; no new accent.

## Block 4: Craftsmanship and Quality Locks

- C-1 PASS: each choice has a reason. Headers are read by name, as the column order of copied tables varies. MAC at the measured DOFs, as that is all the measurement holds. Greedy pairing by MAC with each model mode once, as frequencies alone mix up close modes. 0.5 as the lowest MAC for a pair, so a mode the sensors cannot see stays unpaired instead of being forced onto the nearest one. Only the geometry's nodes kept, so a large model does not swell the workspace.
- C-2 to C-5 PASS: every control works; no template content; states, themes and keyboard covered; no claims beyond the code.
- R-05, R-11, R-15, R-16, R-20, R-21, R-29 to R-31 PASS: plain labels ("Model modes…", "Automatic pairs", "Model mode shape").

Not tested: a table copied from MIDAS Civil itself. The reader was checked against the layouts known from MIDAS (result tables with Node, Mode, UX…UZ; the eigenvalue table in cycle/sec and rad/sec; an output file with a two-line header) and against spreadsheet variants; a real export should be tried before relying on it.

Result: PASS.
