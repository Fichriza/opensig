# Delivery Gate: clock time on the X-axis (2026-12-02)

Scope: Edit ▸ Axes settings gets a Time axis choice (Seconds or Clock time) and the Recording start for time
signals and spectrograms; clock-time ticks, labels and axis title (`opensig/js/plot.js`); cursor, status and Value
picker readouts (`app.js`, `pick.js`); the start time passed to spectrograms and their cross sections (`ops.js`) and
kept in workspaces (`app.js`); Help topic Axes settings.

Direction (R-37): the app's own classic theme and dialog layout; no new visual style. Dials ENERGY 1 / RHYTHM 1 /
MOTION 1 (no motion added).

## Block 1: Hard Gate

- R-02 PASS: no em dash in added lines or the new test file (scan: 0); no new spaced en dashes in new copy (the only ones are the existing titles "Axes settings – W1" and "Application settings – advanced…").
- R-03 PASS: clock labels never overflow: a label that would be cut by the window's edge is left out (checked at the right edge after zooming to 2 s); label spacing is measured so labels do not collide (unit test).
- R-17 / R-18 / R-28 / R-38 PASS: no statistics, testimonials, FAQ or invented content.
- R-23 PASS: no assets.
- R-24 PASS: Help links (`picker`, `graphstyle`, `display`) resolve to topics.
- R-25 PASS: axis labels and readouts use the existing theme colours; no new colours.
- R-26 PASS: the Time axis list, Recording start field and OK all act; Edit ▸ Show absolute time on X-axis still toggles (checked off and on).
- R-27 PASS: no start time: the field is empty with a hint, and OK is refused with "Enter the recording start as a date and time…" (seen); a malformed or impossible date (2026-02-30, 24:00) is refused (unit test); logarithmic X-axis and the mesh view fall back to seconds.
- R-32 PASS: native select and text field, chosen and filled by keyboard (Down, Enter, typing, Enter to confirm).
- R-33 PASS: written in source with Edit.
- R-34 PASS: clock-time axis checked in light and dark mode.
- R-35 PASS: ran in the browser pane: Axes settings on a 2-minute signal crossing midnight (ticks 23:58:30 … 2026-12-03, title "2026-12-02 to 2026-12-03, UTC+07:00"), zoom to 2 s (0.2 s ticks, cursor box "00:00:00.300 (0.5416472)"), a spectrogram switched in its own Axes settings (15 s ticks, readout "t 14:31:10.5"), workspace save and reload (start and choice kept), Edit menu toggle; no console errors. `node --test`: 405 pass, 0 fail; the clock tests pass in UTC, UTC+07:00, UTC−05:00 and UTC+05:30.
- R-36 PASS: Help states only what the code does (sources of the start time checked: OpenSig WAV metadata, EDF, OpenSig data logs, live input, file date setting).
- R-39 PASS: labelled native controls; info rows appear only with clock time.
- R-40 PASS: no media; tick choice measures at most about 30 candidate steps of a few labels each per draw.

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: no visual technique added; the axis keeps the app's look.

## Block 3: Liveliness

- Dials declared (1 / 1 / 1) and kept; the focal point stays the signal; no new accent. This is a working feature in an existing interface, so its character is the app's own.

## Block 4: Craftsmanship and Quality Locks

- C-1 PASS: each choice has a reason (round clock times rather than round seconds after the start; ISO dates rather than M/D; the time zone in the title so local time is not mistaken for UTC; the start belongs to the recording, the seconds-or-clock choice to the window).
- C-2 to C-5 PASS: every control works; no template content; states, themes and keyboard covered; no claims.
- R-05, R-11, R-15, R-16, R-20, R-21, R-29 to R-31 PASS: unchanged look; plain labels ("Time axis", "Clock time (date and time of day)", "Recording start (the time at 0 s)").

Also fixed on the way: workspaces did not save the start time, so clock time was lost on reopening.

Result: PASS.
