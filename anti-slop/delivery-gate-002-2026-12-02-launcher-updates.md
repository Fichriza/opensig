# Delivery Gate: start screen and updates (2026-12-02)

Scope: the start screen of the Windows app (`SplashForm`, `desktop/Program.cs`), the update check, offer, download and
install (`opensig/js/update.js`, host requests in `Program.cs`, `/UPDATE` and `/WAITPID` in `desktop/Setup.cs`), the
version in one place (`opensig/js/version.js`, read by `build.ps1`, `build-installer.ps1`, `mac/build-mac.sh`), the
Updates setting, About, Help and READMEs.

Direction (R-37): OpenSig's own classic theme, the same tokens as the app (light #fff / #000 / muted #6d6d6d / border
#aaa / accent #0078d7; dark #2b2b2b / #e8e8e8 / #a3a3a3 / #4a4a4a / #4ea1ff), Segoe UI, square corners.
Dials: ENERGY 1 / RHYTHM 1 / MOTION 1. The only motion is the start screen's indeterminate progress line.

## Block 1: Hard Gate (all must be "no")

- R-02 PASS: no em dash in any added line or new file (scan of `git diff` plus the new files: 0). New copy also avoids spaced en dashes; the only ones are the existing menu label "Application settings – advanced…".
- R-03 PASS: desktop app, no page layout changed; the dialogs use the app's existing dialog layout; Help topic checked in the 800 px pane without overflow.
- R-17 PASS: no statistics.
- R-18 PASS: no testimonials.
- R-23 PASS: no new asset. The start screen shows the app icon the user chose (existing `logos.js` icons, saved as `splash.png`), or the exe's existing blue-wave icon.
- R-24 PASS: no navigation added; Help links `updates` and `ai` resolve to topics (checked in the page).
- R-25 PASS: start screen measured: muted text 5.17:1 (light), 5.61:1 (dark); status and title 21:1 and 11.56:1; progress line 4.50:1 and 5.30:1 (UI, needs 3:1). Dialogs use the existing themed styles.
- R-26 PASS: every button works and was clicked: Install now, Later, Skip this version, What is new (opens the release page), Cancel, Open the release page, Close; Help ▸ Check for updates…; the Updates checkbox saves and reloads.
- R-27 PASS: start screen states Starting…, Unpacking OpenSig…, Loading…, Checking for updates…; check: checking, up to date, newer than the latest release, offline, timeout, rate limit, HTTP error, no version; install: connecting, progress in MB, checked, wrong checksum, no checksum, file not on the release page, no file, cancelled, administrator rights declined, restart failed.
- R-28 PASS: no FAQ.
- R-32 PASS: native buttons; Escape closes the offer as Later (tested); focus starts on the first control; the progress bar has role progressbar with aria values.
- R-33 PASS: every change written in source with Edit; no patch scripts.
- R-34 PASS: start screen captured in light and dark; offer and progress dialogs captured in light and dark inside OpenSig.exe.
- R-35 PASS: built OpenSig.exe and ran it with its own data folder (`OPENSIG_DATA`): start screen captured, window revealed on the start screen's monitor, update check against the real GitHub release, real download of v1.26.1201.1 with progress, SHA-256 equal to GitHub's digest (a189d614…f9c1), exe swapped and restarted with `/updated`, `.old` removed; all failure paths called. Test installer run with `/REGTEST` and `/SHORTCUTDIR`: `/UPDATE` keeps Start menu and file types, does not bring back a deleted desktop shortcut, honours `/NOASSOC`, `/WAITPID` waited for a 4 s process; uninstall left nothing. Web build checked in the browser pane; no console errors; `node --test`: 401 pass, 0 fail.
- R-36 PASS: claims are what the code does: SHA-256 against GitHub's listed digest; "None of your files or settings is sent; GitHub sees the request as it sees any visit to a web page" (no stronger privacy claim).
- R-37 PASS: direction is the app's classic theme, dials declared above.
- R-38 PASS: no fabricated content.
- R-39 PASS: native controls with names; the start screen has an accessible name and its status as description; the progress line follows Windows' Animation effects setting and only runs while OpenSig loads (about 1 to 3 s; at most 30 s if the page never answers).
- R-40 PASS: no media or third-party scripts added; the timings quoted (2.5 s wait, about 1 to 3 s start) were measured in the test runs.

## Block 2: Purpose-Gate

- R-01 PASS: no gradient or glow added.
- R-04 PASS: no icons added besides the user's chosen app icon.
- R-06 PASS: Segoe UI as in the app; no monospace headings or tracked uppercase.
- R-07 PASS: no background pattern.
- R-08 PASS: no decorative arrows.
- R-09 PASS: no badges.
- R-10 PASS: no glassmorphism.
- R-12 PASS: no shadows added; the start screen has a 1 px border like the app's windows.
- R-13 PASS: no glow.
- R-14 PASS: no cards.
- R-19 PASS: one functional motion (the loading line), consistent with MOTION 1.
- R-22 PASS: no illustrations.

## Block 3: Liveliness

- Dials declared: yes (ENERGY 1 / RHYTHM 1 / MOTION 1).
- Output matches the dials: yes, a quiet utility screen and standard dialogs.
- Focal point: yes, the app icon and name on the start screen; the question in the offer.
- Structural whitespace: yes, icon column and text column, status line separated at the bottom.
- One deliberate accent: yes, the progress line and the progress bar fill in the app accent.
- Identity motif: yes, the user's own app icon choice carries from the window and taskbar to the start screen.
- Design Read before building: yes, the classic theme direction above.

## Block 4: Craftsmanship and Quality Locks

- C-1 PASS: each choice has a reason (start screen centred on the screen under the mouse, like the main window; 2.5 s cap so a slow network never holds the start).
- C-2 PASS: no inert controls.
- C-3 PASS: no template sections.
- C-4 PASS: light and dark, update check off, offline and failure paths, keyboard.
- C-5 PASS: no fabricated claims.
- R-05 PASS: no landing-page template.
- R-11 PASS: square corners as in the app.
- R-15 PASS: buttons say what they do: Install now, Later, Skip this version, Open the release page.
- R-16 PASS: no buzzwords (scan: 0).
- R-20 PASS: the screens are OpenSig's own classic look with the user's icon.
- R-21 PASS: dark only when the user chose dark mode in OpenSig.
- R-29 PASS: the app's palette only.
- R-30 PASS: not modelled on another product.
- R-31 PASS: every visual decision has a one-line reason above.

Not tested end to end: an installed copy's restart through the installer (`updateRestart` with `OpenSig-Setup.exe`).
It would run the real installer against this PC's registry and shortcuts, and the published release's installer does
not know `/UPDATE` yet. The installer side was tested on its own with `/REGTEST` and `/SHORTCUTDIR`; the first real
check is the update from the next release to the one after it.

Result: PASS.

## Re-run after the photo background (same day)

Change: at the owner's request, the start screen keeps its 440 × 190 size and shows the owner's photo of the arch bridge
under a white layer (`desktop/splash-photo.jpg`, cropped to the arch, 880 × 380, 71 KB). The start screen is now
always light; it no longer follows dark mode, so the host no longer writes `splash.txt`.

- R-23 PASS: the photo was supplied by the owner for this purpose; only cropped and resized, no other asset made.
- R-25 PASS: measured over the darkest photo pixel under each text line with the 80 % layer: title and status (#000) 13.6:1, tagline and version (#555, was #6d6d6d) 4.8:1, progress line (#005a9e, was #0078d7) 4.4:1 (UI, needs 3:1). The 75 % layer was rejected: #555 would drop to 4.25:1.
- R-01 / R-31 PASS: the photo is the only added visual, and its reason is one line: the owner's own bridge work as the screen's identity; the white layer exists for legibility.
- R-34 PASS: one look for both themes by design (the owner asked for a white layer); the app itself still follows dark mode.
- R-35 PASS: built and ran OpenSig.exe with a fresh data folder; the start screen was captured at 440 × 190 with the photo, the default icon and the "Loading…" status, and handed over to the main window at 1.9 s.
- R-40 PASS: the photo is decoded once and drawn once per window size; the progress line's frames copy the cached picture.
- Liveliness: the identity motif is now the owner's bridge together with the chosen app icon; the accent stays one progress line.

Result: PASS.
