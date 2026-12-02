# Delivery Gate: second (right) Y-axis for combined signals (2026-12-02)

Scope: System control ▸ Show signals as overlay… chooses for each signal Not shown, Left Y-axis or Right Y-axis
(`ui.js`); the right axis with its own ticks, scale and title (`plot.js`), its automatic range and the automatic legend
(`app.js`); a Right Y-axis section in Axes settings (fixed range, title); the Control Window's Show selected as overlay
puts signals in another unit on the right (`control.js`); Graph style's legend option reflects it (`style.js`);
workspaces renumber overlays when reopened; Help topic Overlays and stacked signals.

Direction (R-37): the app's classic look; the right axis copies the left axis' style. Dials ENERGY 1 / RHYTHM 1 /
MOTION 1 (no motion).

## Block 1: Hard Gate

- R-02 PASS: no em dash in added lines or new files (scan: 0); no new spaced en dashes in new copy (only the existing "W2 – Deflection" row format and dialog titles).
- R-03 PASS: the plot keeps 64 px for the right axis (unit test), so tick labels and the title stay inside the window; checked maximised and at the default size.
- R-17 / R-18 / R-28 / R-38 PASS: no statistics, testimonials, FAQ or invented content.
- R-23 PASS: no assets.
- R-24 PASS: Help names real menu paths (System control ▸ Show signals as overlay…, Edit ▸ Axes settings…, Edit ▸ Graph style…).
- R-25 PASS: right axis labels use the theme's text colour, as the left axis; legend text is theme text with coloured line swatches.
- R-26 PASS: every control acts: the per-signal list, OK, the Right Y-axis fields (fixed range 0 to 20 and title "Deflection (mm)" applied), Graph style legend option, Control Window Show selected as overlay.
- R-27 PASS: no right signal: no right axis and the plot keeps its width (unit test); a right signal without a unit gets an empty title; other right signals reset a typed range and title (checked: kept for the same signal, reset when swapped or moved left); a fixed range with max ≤ min is refused; stacked view has no right axis.
- R-32 PASS: native selects, chosen by keyboard (Down, Enter).
- R-33 PASS: written in source with Edit.
- R-34 PASS: checked in light and dark mode.
- R-35 PASS: ran in the browser pane: acceleration (m/s²) with deflection (mm) on the right axis, a fixed right range, the Control Window combine with a temperature (°C) put on the right by itself, a workspace with a gap in window numbers (W4 reopened as W2 and still the right overlay), Graph style legend option checked by itself; no console errors. `node --test`: 407 pass, 0 fail.
- R-36 PASS: Help states only what the code does.
- R-39 PASS: labelled native controls; the dialog intro says what left and right mean.
- R-40 PASS: no media; one extra pass over the visible samples of the right signals per draw.

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: no visual technique added; the legend appears only when it is needed to tell the axes apart.

## Block 3: Liveliness

- Dials declared (1 / 1 / 1) and kept; the focal point stays the signals; no new accent. A working feature in an existing interface, in the app's own character.

## Block 4: Craftsmanship and Quality Locks

- C-1 PASS: each choice has a reason (right axis per overlay, not per window, so several signals can share either side; legend on by itself because colour alone does not say which axis a line belongs to; reset on a new right signal so a range typed for mm is not applied to °C; the left grid only, so the graph does not get two grids).
- C-2 to C-5 PASS: every control works; no template content; states, themes and keyboard covered; no claims.
- R-05, R-11, R-15, R-16, R-20, R-21, R-29 to R-31 PASS: unchanged look; plain labels ("Left Y-axis", "Right Y-axis", "Right Y label").

Also fixed on the way: reopening a workspace did not renumber overlays, so an overlay could point at the wrong window or vanish.

Result: PASS.
