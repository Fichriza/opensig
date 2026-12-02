# Delivery Gate: bridge load test evaluation (2026-12-02)

Scope: 3D tools ▸ Load test evaluation… and "Load test with the selected signals" in the Control Window open a load
test window (`loadtest.js`) with the tabs Sensors, Static load steps and Truck runs, the dialogs Test data…, Add load
step… and Add truck run…, Copy and Excel… (sheets Checks, Static, Truck runs, Sensors); the math in
`loadtestmath.js` (static values, residual and recovery, run peaks, low-pass static part, DAF, checks, a simulated
test); Help book "Bridge Load Tests" with two pages; Help ▸ Examples ▸ Bridge load test: static steps and truck runs;
`test/loadtest.test.js`; README.

Direction (R-37): the app's classic structural-tool look, as the Geometry and Cable windows have it (their bar, tabs,
tables and colour tokens); nothing new in style. Dials ENERGY 1 / RHYTHM 1 / MOTION 1 (no motion).

## Block 1: Hard Gate

- R-02 PASS: 0 em dashes and 0 spaced en dashes in the new files and the new Help book (scan). The one en dash in the Help text is the existing menu name "Application settings – advanced…", not in this feature.
- R-03 PASS: the deflection tables scroll sideways inside their own box; checked at 800 px wide and maximised.
- R-17 / R-18 / R-28 / R-38 PASS: no statistics, testimonials or FAQ. The example's limits (recovery 80 %, allowance 30 %) are called example values in Help and in the example's message; a new test fills in only span / 800 and the ratio limit 1.00, and Help says so.
- R-23 PASS: no assets; no toolbar icon was made (menu entries only).
- R-24 PASS: Help names real paths (3D tools ▸ Load test evaluation…, Signal tools ▸ Integrate…, Help ▸ Examples ▸ Bridge load test: static steps and truck runs).
- R-25 PASS: "met" / "not met" colours 5.43:1 and 6.54:1 on white, 9.24:1 and 7.79:1 on the dark panel; the result is also in words, not in colour alone.
- R-26 PASS: every control acts: Test data…, Add load step…, Add truck run…, Copy (text checked with the clipboard intercepted), Excel… (workbook built with 4 sheets, the download intercepted), Edit…, ↑, ↓ and × per row, Invert, the Model and reading cells, Add sensor and × per sensor, Hold = the view, Range = the view, F1.
- R-27 PASS: no sensors, no steps and no runs each show what to do; a closed window, an acceleration unit, an empty range and a range outside the record give a reason in the cell and in the notes; a missing typed reading is refused by the dialog; a sensor read upside down and a hold that had not settled give notes; without a crawl run the low-pass is used.
- R-32 PASS: native buttons, selects, number inputs and dialogs; tabs are buttons; inline cells keep focus while Tab moves between them (the table redraws when the focus leaves it).
- R-33 PASS: written in source with Edit and Write; one sed substitution replaced two identical lines in `loadtest.js` during the work (no script left anywhere).
- R-34 PASS: checked in light and dark mode.
- R-35 PASS: ran in the browser pane: the example (11.60 mm at midspan, ratio 0.86, recovery 96.0 %, DAF 1.188 at 40 km/h); a run added through the dialog, where choosing W4 for the first sensor moved the others to W5 and W6 and the range to that file; accelerometers integrated in the time domain, where W15 → W17 moved W16 to W18 through the Integrate step; a typed reading; a model value typed in a cell (ratio updated on leaving it); a workspace round trip with renumbered windows (identical tables); a title of the user's own kept, the automatic title following the test name; F1 opening the page; no console errors from this build. `node --test`: 416 pass, 0 fail (22 skipped).
- R-36 PASS: every statement in Help checked against the code (zero both 0, 10 % and 0.05 mm drift note, sheets, defaults, the governing sensor).
- R-39 PASS: labelled controls (aria-label on cells, selects and row buttons); the dialogs' intros say what hold, zero and range mean.
- R-40 PASS: no media; the evaluation reruns only when a signal or the test changes, not on zoom.

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: no visual technique added; colour is used only for the result of a check, beside its words.

## Block 3: Liveliness

- Dials declared (1 / 1 / 1) and kept; the focal point is the checks at the top of each tab; no new accent. A working tool in an existing interface, in the app's own character.

## Block 4: Craftsmanship and Quality Locks

- C-1 PASS: each choice has a reason. Downward positive with Invert per sensor, as LVDTs are mounted either way. Each step and run names its own windows, as tests come in one recording or one file per run. The sensor with the largest deflection governs the recovery and the DAF, as ratios of small deflections are mostly noise. A crawl run is the default reference, as the low-pass needs the slow deflection and the vibration apart in frequency. Accelerometers are not offered for residuals, as the integration zeroes them at rest.
- C-2 to C-5 PASS: every control works; no template content; states, themes and keyboard covered; no claims beyond the code.
- R-05, R-11, R-15, R-16, R-20, R-21, R-29 to R-31 PASS: unchanged look; plain labels ("Add load step…", "Crawl run", "Static deflection from").

Found and fixed on the way: after adding a run, the tab was drawn before the new results existed (a TypeError); it now waits for them.

Known limit: closing a sensor's window updates the load test at its next change, as for the Geometry window.

Result: PASS.
