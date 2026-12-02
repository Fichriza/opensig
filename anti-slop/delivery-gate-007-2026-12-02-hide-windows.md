# Delivery Gate: hiding windows, made easy to reach (2026-12-02)

Scope: hiding windows existed only as "Hide selected windows" / "Show selected windows" in the Control window's
empty-space menu. Added: `APP.setHidden` (one place for hiding and showing, used by the Control window, the menus and
the HTTP API; the focus leaves a hidden window, a single window shown comes to the front, auto-organize follows),
`APP.hiddenWins`; in the Control window the toolbar buttons Hide (Show when the whole selection is hidden) and Show all
(with the count), the H key, Hide window / Show window in a node's menu (on the whole selection when the node is part
of it), Show all hidden windows in the empty-space menu, and hidden nodes drawn faded beside their H; Hide window in
every window's right-click menu; Window ▸ Hide active window and Window ▸ Hidden windows (one or all shown again);
Help section "Hide windows" in the Control Window page.

Direction (R-37): the app's classic look; the new buttons are the Control window's own toolbar buttons, the menu
entries plain menu items. Dials ENERGY 1 / RHYTHM 1 / MOTION 1 (no motion).

## Block 1: Hard Gate

- R-02 PASS: no em dash or spaced en dash in the new text (scan; the one hit is the existing "Zoom – click" tooltip on the toolbar line that was extended).
- R-03 PASS: the toolbar wraps as before; checked at the Control window's default width.
- R-17 / R-18 / R-28 / R-38 PASS: no statistics, testimonials or invented content.
- R-23 PASS: no assets; the buttons are text.
- R-24 PASS: Help names real paths (Window ▸ Hide active window, Window ▸ Hidden windows, Hide window, Show window).
- R-25 PASS: labels keep full contrast (only the node icon is faded, its name and the H stay at full strength); a disabled button uses the theme's muted colour, as elsewhere.
- R-26 PASS: every control acts: H, Hide / Show, Show all (n), the node menu entry, Show all hidden windows, Hide window in a window's menu, Hide active window, the Hidden windows list and its Show all; each checked.
- R-27 PASS: nothing selected (Hide disabled, H explains), nothing hidden (Show all disabled, the list says so), the active window hidden (the focus goes to the top visible one), all windows hidden (no active window), a hidden window shown alone (comes to the front).
- R-32 PASS: keyboard: H in the Control window; the rename box keeps its own keys; native buttons and menus.
- R-33 PASS: written in source with Edit.
- R-34 PASS: checked in light and dark mode.
- R-35 PASS: ran in the browser pane: Filters example, nodes 2 and 3 selected and H pressed (windows gone from the desktop, their FFT windows still showing results, nodes faded with H, Show all (2)); the Window menu list; a workspace round trip (still hidden); Show all; Hide active window (focus to W5); a hidden node's menu showing Show window and bringing W3 back to the front; a window's own menu with Hide window; no console errors from this build. `node --test`: 408 pass, 0 fail (22 skipped).
- R-36 PASS: Help states only what the code does (double-click shows a hidden window, the toolbar labels, the difference from folding).
- R-39 PASS: tooltips on Hide say what it will do and why it is disabled.
- R-40 PASS: no media; hidden windows keep computing as before (the feature changes visibility only).

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: the fade exists to tell hidden from shown at a glance, with the H for those who cannot see the difference.

## Block 3: Liveliness

- Dials declared (1 / 1 / 1) and kept; nothing new in style.

## Block 4: Craftsmanship and Quality Locks

- C-1 PASS: each choice has a reason. One hide function, so the Control window, the menus and the API cannot drift apart. The focus moves off a hidden window, so keys do not act on an invisible one. A node's menu acts on the whole selection when the node belongs to it, as Del and the empty-space menu do. Show all carries the count, so hidden windows are not forgotten.
- C-2 to C-5 PASS: every control works; states, themes and keyboard covered; no claims beyond the code.
- R-05, R-11, R-15, R-16, R-20, R-21, R-29 to R-31 PASS: plain labels ("Hide window", "Show all (2)", "Hidden windows").

Noticed, not changed: a signal window's menu shows "Sideband cursor offset… [undefined]" before a sideband cursor is set; it is older than this change.

Result: PASS.
