# Delivery Gate: locking and changing the axes of a signal graph (2026-12-03)

Scope: on every signal (1D) graph, two locks (X, Y) in the lower left corner, shown while the pointer is over the graph
or while locked, and Edit ▸ Lock X-axis / Lock Y-axis (also in the window menu). A locked X-axis (`display.lockX`)
keeps its range against zooming, panning, the wheel, double-click, Reset all windows, silent playing and the newest
data of a live recording or a followed file; a locked Y-axis is a fixed Y range at the range shown (`display.fixedY`,
the same as Fixed min/max in Axes settings). On the axes: drag moves the range, the wheel zooms that axis only, a
double-click opens a small editor (From/To and Whole signal for X, Min/Max and Automatic for Y, and the lock). Ranges
typed there or sent through the HTTP API change a locked axis. Help: two sections in Axes settings, a line in Zooming.

Direction (R-37): the app's classic look; the locks are small drawn padlocks in the empty corner of the graph, in the
theme's muted colour, filled in the app's blue when locked. Dials ENERGY 1 / RHYTHM 1 / MOTION 1 (no motion).

## Block 1: Hard Gate

- R-02 PASS: no em dash or spaced en dash in new text (the two new dialog titles read "X-axis of W1", not the older "Axes settings – W1" pattern).
- R-03 PASS: the locks sit in the corner left of the first X label and below the lowest Y label, in both the classic and the standard layout; checked maximised and at the default size.
- R-17 / R-18 / R-28 / R-38 PASS: no invented content.
- R-23 PASS: no assets; the padlocks are drawn in code.
- R-24 PASS: Help names real paths (Edit ▸ Lock X-axis, Edit ▸ Lock Y-axis, System control ▸ Reset all windows (zoom), Edit ▸ Graph style…).
- R-25 PASS: the letters beside a locked lock use the theme's text colour, an unlocked one the muted colour (5.3:1 light, 6.3:1 dark); the blue padlock is a graphic against the plot background (3.7:1 or more).
- R-26 PASS: every control acts: both corner locks, both menu entries, axis drag (X and Y), wheel over each axis, double-click on each axis with its editor (OK, Whole signal, Automatic, the lock box), the API's typed view.
- R-27 PASS: locked and unlocked in every combination; a locked axis met by wheel, drag, zoom box, double-click, playing (refused with the reason), live data; a typed range on a locked axis (applied, still locked); a log axis (the editor refuses a min of 0 or below); stacked view and hidden axes (zones off, menu works).
- R-32 PASS: menu entries with check marks; the editor is the app's own dialog; tooltips on the locks and axes.
- R-33 PASS: written in source with Edit.
- R-34 PASS: checked in light and dark mode.
- R-35 PASS: ran in the browser pane: X locked by its corner lock (the wheel left 0 to 2 s, the note shown), the wheel over the Y-axis zooming Y only, the Y editor (−2 to 2, locked), a double-click in the plot and silent playing with both locked (nothing moved; playing refused), X unlocked from the Edit menu, the X-axis dragged (0.75–1.25 s to 0.86–1.36 s, no cursor set), the Y-axis dragged, the X editor on a locked X (0.1 to 0.2 s applied, lock kept), a workspace round trip (locks and ranges kept), unlocked zoom and reset and a spectrogram unchanged, no console errors. `node --test`: 413 pass, 0 fail (22 skipped).
- R-36 PASS: Help states only what the code does (corrected while checking: playing with sound still works; live data keeps a locked X inside the data; the corner locks work in the stacked view).
- R-39 PASS: tooltips say what a click, drag, wheel and double-click do on each axis and lock.
- R-40 PASS: no media; two small drawings per graph, only while needed.

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: the padlock shape says what the control does; it shows only on hover or when locked, so graphs stay as they were.

## Block 3: Liveliness

- Dials declared (1 / 1 / 1) and kept; nothing new in style.

## Block 4: Craftsmanship and Quality Locks

- C-1 PASS: each choice has a reason. The Y lock is the fixed Y range, so Axes settings and the lock cannot disagree. The X lock is checked in setViewX, so every way of moving X (mouse, keys, Control window, playing) obeys it in one place, and typed ranges pass with `force`. Drag on an axis moves it, as grabbing the graph; the wheel over an axis zooms only that axis, so Y zoom no longer needs Shift.
- C-2 to C-5 PASS: every control works; states, themes and keyboard covered; no claims beyond the code.
- R-05, R-11, R-15, R-16, R-20, R-21, R-29 to R-31 PASS: plain labels ("Lock X-axis", "Whole signal", "Automatic").

Noticed, not changed: the last numeric X tick label can be cut at the right edge of the graph (for example "0.2" at 0.1 to 0.2 s); it is older than this change.

Result: PASS.
