# OpenSig

A signal analysis workbench built around a *linked-window* workflow, as a Windows desktop app (`OpenSig.exe`) and
as a web page. It is an independent, clean-room program: no code, help text, example media, icons or licensing logic
of any other product is included, and it is not affiliated with any other software vendor.

## Run

- **Desktop:** `desktop/dist/OpenSig.exe` (single file, 64-bit Windows 10/11), or install it with
  `desktop/dist/OpenSig-Setup.exe` (Start menu, desktop shortcut, Settings ▸ Apps entry) – see *Installer* below.
- **Mac:** `OpenSig.app` (Apple silicon and Intel, macOS 12+), built on the Mac with `bash mac/build-mac.sh` – see
  `mac/README.md`. It shows this folder in a WebKit window served from `http://localhost`, with the macOS menus,
  Open/Save panels, microphone permission and Finder "Open With"; shortcuts use ⌘ (⌃Q opens acquisition).
- **Browser:** open `index.html`, or serve the folder so live audio input works:

```bash
python -m http.server 8731 --bind 127.0.0.1 --directory opensig
```

Tests (Node 18+):

```bash
node --test opensig/test/dsp.test.js opensig/test/formats.test.js opensig/test/fft_reference.test.js opensig/test/peaks_reference.test.js
```

## Desktop app

`OpenSig.exe` (about 7 MB) embeds this folder and renders it with the Microsoft Edge WebView2 runtime that ships with
Windows. On first start it unpacks itself to `%LOCALAPPDATA%\OpenSig`. The desktop app adds:

- the original keyboard shortcuts (F5 play, F12 settings, Ctrl+W load workspace, Ctrl+N clipboard, Ctrl+R start acquisition),
- native Open/Save dialogs, recent signals/workspaces, "Replace signal with…", and workspaces that store file references,
- writing to folders: data logging, instrument value logs, alarm actions, batch processing,
- UDP/TCP network receiver/sender and serial input/output,
- EMF picture export, launching a program on an instrument alarm (asks once per program and session),
- command-line automation (see below). `host.log` in `%LOCALAPPDATA%\OpenSig` records automation calls and errors,
- a local HTTP API for programs on the same PC (see below),
- an MCP server for AI assistants (see below).

Set `OPENSIG_DEVTOOLS=1` before starting to enable the developer tools, and `OPENSIG_DATA=<folder>` to try a build
with its own settings and profile in that folder instead of `%LOCALAPPDATA%\OpenSig` (it also gets an automation pipe
of its own, so command-line calls and `--mcp` started with the same `OPENSIG_DATA` reach only that copy). Rebuild after
changing anything in `opensig/`:

```bash
powershell -ExecutionPolicy Bypass -File desktop/build.ps1
```

The script uses the .NET Framework 4.8 C# compiler that comes with Windows. It downloads the
Microsoft.Web.WebView2 NuGet package once into `%TEMP%\osbuild` and checks its Microsoft signature.

### Installer

`desktop/dist/OpenSig-Setup.exe` (about 1.7 MB: `OpenSig.exe` gzip-compressed inside) installs OpenSig:

- for the current user in `%LOCALAPPDATA%\Programs\OpenSig` without administrator rights, or – started with
  *Run as administrator* – for all users in `C:\Program Files\OpenSig`; another folder can be chosen;
- with a Start menu entry and a desktop shortcut, optionally opening `.osw` workspaces and `.osgeo` geometries with
  OpenSig, and an entry in Settings ▸ Apps ▸ Installed apps whose *Uninstall* runs `Uninstall OpenSig.exe` from the
  install folder (it removes the files, shortcuts, file types and the Apps entry; it asks whether to remove the
  settings in `%LOCALAPPDATA%\OpenSig` too);
- running it again updates an existing installation in place (close OpenSig first); it warns when the WebView2
  runtime is missing (Windows 11 includes it) and links to Microsoft's download page.

Command line: `/S` silent, `/D=<folder>`, `/NODESKTOP`, `/NOSTARTMENU`, `/NOASSOC`, `/LAUNCH`; uninstall with
`"Uninstall OpenSig.exe" /UNINSTALL [/S] [/PURGE]`. Exit codes: 0 done, 1 failed (silent: reason in
`%TEMP%\OpenSig-Setup.log`), 2 OpenSig is running. OpenSig's own update runs
`OpenSig-Setup.exe /S /UPDATE /LAUNCH /WAITPID=<id> /D=<folder>`: `/WAITPID` waits up to a minute for the closing
OpenSig, and `/UPDATE` keeps the Start menu entry and file types the installation has, and the desktop shortcut only if
it still exists; a failure is shown in a message and the installed version is started again. For testing,
`/REGTEST=<key>` puts all registry entries under `HKCU\<key>` and `/SHORTCUTDIR=<folder>` puts the shortcuts there.
Build it (after `build.ps1`, or with `-Rebuild`):

```bash
powershell -ExecutionPolicy Bypass -File desktop/build-installer.ps1
```

The version shown in Settings ▸ Apps is the one in `opensig/js/version.js` (see below); `-Version` only confirms it.
`-App desktop/dist/OpenSig-new.exe` packs a build made while OpenSig was running. The
installer is not code-signed, so Windows SmartScreen may show "Windows protected your PC" on the first run: click
*More info* ▸ *Run anyway*, or sign `OpenSig-Setup.exe` with your own certificate before handing it out.

### Version and releases

`opensig/js/version.js` holds the one version number: Help ▸ About shows it, `build.ps1` writes it into
`OpenSig.exe` (file properties and the start screen), `build-installer.ps1` into the installer and Settings ▸ Apps, and
`mac/build-mac.sh` into `Info.plist`. For a release, set it (`1.<yy>.<MMdd>`, a fourth number such as
`1.26.1129.1` for a second release on one day), build, and publish a GitHub release tagged `v` plus that number with
`OpenSig-Setup.exe`, `OpenSig.exe` and `OpenSig-mac-source.zip` attached.

The apps find it through `https://api.github.com/repos/Fichriza/opensig/releases/latest` (`opensig/js/update.js`). The
Windows app downloads `OpenSig-Setup.exe` when it was installed (an `Uninstall OpenSig.exe` lies next to it), otherwise
`OpenSig.exe`, only from that repository's release downloads, and only with a SHA-256 to check it against: GitHub's
digest of the file, or a line `<sha256>  <file name>` in the release notes for files uploaded before GitHub listed
digests. A portable `OpenSig.exe` renames itself to `OpenSig.exe.old`, puts the download in its place and starts it
with `/updated=<id>`, which waits for the old process to close; the next start deletes the `.old` file. The splash
screen (`SplashForm` in `desktop/Program.cs`) draws `desktop/splash-photo.jpg` (880 × 380, twice its size) under an
80 % white layer, so its text keeps WCAG AA contrast over the darkest part of the photo; a new photo needs that check
again. It keeps the main window off screen until the page sends `splashDone`; if it does not, the window shows 8 s
after the page has loaded, or 30 s after the start.

### Mac source zip

`desktop/dist/OpenSig-mac-source.zip` is the Mac download: `mac/` and `opensig/` of a commit (without the tests) under
`OpenSig-mac/`, built into `OpenSig.app` on the Mac (`mac/README.md`). It takes the files from git, not from the working
tree, so commit first; the same commit always gives the same zip:

```bash
python desktop/build-mac-zip.py
```

### Command-line automation

The switches follow the original's automation commands; one command per call, talking to the running instance
(started automatically if needed). Windows are named by title, `W<n>` or `<n>#title`.

```bash
OpenSig.exe -loadsws "C:\test\daq_rms.osw" "C:\data\input.wav"
```

`-closeall -closeapp -list -show -hide -reset -resetall -loadsws -saveswsd -daqstart -daqstop -daqreset -recstart
-recstop -playnotone -playwithtone -playfast -playinloop -playstop -zoomin -zoomout -getvalue -saveascii -savewav16
-savewav32 -savebitmap -savesignalmetrics -extractvaluestocsv -waitms -help`. File ▸ Batch file processing script
generator writes a `.bat` file built on these commands.

### HTTP API

System control ▸ HTTP API… (or `OpenSig.exe -apistart [port]` for one session) makes `OpenSig.exe` answer HTTP
requests on `http://127.0.0.1:8790/api` (and `localhost`): JSON in and out, one request at a time. The host
(`ApiServe`/`ApiConnection` in `desktop/Program.cs`) listens on the loopback addresses only, refuses requests that carry
an `Origin` header or a `Host` other than this PC (web pages, DNS rebinding) and passes the rest to the page;
`opensig/js/api.js` answers them with the same functions as the menus and waits for the linked windows to be recomputed.
A body needs a `Content-Length` (no chunked encoding) and may be up to 512 MB; an answer that takes longer than 5 minutes
becomes a 504. There is no password: while the API is on, any program on this PC can use it, including the commands
that write files.

```bash
curl http://127.0.0.1:8790/api/values
```

`GET /api/windows`, `/api/windows/W3`, `/api/windows/W3/data` (`?format=csv|wav`, `?part=visible`), `/value`, `/image`,
`/api/values`, `/api/analyses`, `/api/workspace`; `POST /api/signals` (JSON samples, WAV, or `"stream"` for a live
window fed by `POST /api/windows/W5/samples`), `/api/windows/W1/analyses`, `/api/calculations`, `/api/command` (any
command-line command); `PUT /api/windows/W1/data` and `/api/workspace`; `PATCH` and `DELETE /api/windows/W3`. Help ▸
HTTP API has the reference and Python and PowerShell examples. The Mac app has no HTTP API (nor command-line automation).

### MCP server

AI assistants that speak the Model Context Protocol use OpenSig through tools: `list_windows`, `open_file`,
`create_signal`, `read_signal`, `list_analyses`, `add_analysis`, `calculate`, `update_window`, `close_window`,
`window_image` and `run_command`. Their names, descriptions and argument schemas are in `opensig/js/mcp-tools.json`;
`opensig/js/mcp.js` runs them, mostly through the HTTP API's endpoints, and `opensig/js/mcpcore.js` holds the JSON-RPC
part, the argument check and the statistics with min/max decimation of `read_signal` (tested in `test/mcp.test.js`).
Two ways in:

- **stdio**: the assistant's app starts `OpenSig.exe --mcp` (`McpBridge` in `desktop/Program.cs`). It answers
  `initialize`, `ping` and `tools/list` from the copy of `mcp-tools.json` inside the exe, so OpenSig does not start
  until a tool is used; each `tools/call` goes over the automation pipe (`{"mcp": "<message>"}`) to the running OpenSig,
  started if needed, whose page answers it.
- **HTTP**: `POST http://127.0.0.1:8790/mcp` while the HTTP API is on (MCP's Streamable HTTP transport with JSON
  answers, no event stream: `GET` answers 405, a message without an `id` answers 202).

```json
{ "mcpServers": { "opensig": { "command": "C:\\path\\to\\OpenSig.exe", "args": ["--mcp"] } } }
```

System control ▸ MCP server… shows this with the real path, and the `claude mcp add` command for Claude Code. Help ▸ MCP
server has the user's reference.

## Features

- **Linked windows:** every window is a node in a tree. Derived windows recompute when their parent changes. Spectral
  tools and instruments use the parent's visible part, so zooming or playing (F5) animates everything below it.
- **Window ▸ Organize**: one band across the desktop per analysis tree (a source window and everything made from it),
  graphs side by side (3–4 to a line) and instruments in a narrow column at the right. A window made from several
  signals (geometry, calculator) takes the right half of its band, unlinked instruments a strip along the bottom; too
  many trees for the height tile instead. **Organize automatically** (Window menu, Application settings) repeats it whenever a window opens or
  closes, or the desktop changes size.
- **Control Window** (System control ▸ Control window, Alt+W): the analysis graph – a node per window,
  curves from parent to child (dotted when unlinked, coloured for the inputs of multi-input and overlay windows), "H" on
  hidden windows. **Wiring:** each node has an output port, analysis windows an input port; dragging an output onto a
  node makes that window work on this one (`APP.link`, checked first: no loops, a signal or spectrum as input, a 3D
  window only for cross sections), into empty space (or clicking it) opens the Add analysis menu there and places the
  new node at the drop point; dragging an input onto a node re-links it, into empty space unlinks it; right-clicking a
  curve unlinks / relinks it or removes an overlay. **Calculation nodes** (Signal calculator windows, `f(x)`) take
  any number of inputs: *Add calculation node* in the empty-space menu (the selected signals start the formula, the node
  goes where you clicked), in a node's menu or at the top of the Add analysis menu of a dropped curve; an output
  dropped on the node (or its input dropped on a window) opens the formula with that window added (`APP.setCalc`,
  checked by `APP.calcProblem`: signals or spectra only, no loops); a curve's menu replaces that input in the formula
  or edits it. **Add analysis** in a node's menu runs the Signal tools,
  Instruments, 3D tools and Scripts menus on that window (cursor, picker, view and settings entries left out); on all
  selected windows from the empty-space menu. **View:** wheel zooms at the pointer (25–300 %), Shift / Alt + wheel,
  middle-drag or Space-drag pan, Fit (F, double-click on empty space) keeps the whole graph in view at up to 100 %
  until the user zooms or pans, 0 = 100 %, +/−; **Pictures** draws each node as a card with a live picture of its
  window (plot canvas, video frame, instrument value), and with icons a hovered node shows its picture beside it.
  **Layout:** left-to-right or top-to-bottom tree, Compact spacing, folding a branch into its node (± box, "+N"
  hidden windows, fold / unfold all) – direction, spacing and pictures in localStorage, folds and hand-placed positions
  (per direction: `display.cwPos` / `cwPosTb`) in the workspace. `CONTROL.where(id)` gives a node and its ports in client
  coordinates (used by the tests). Click to select (numbers show the order), drag a rectangle to select several (Ctrl unselects),
  double-click to bring a window forward, Del deletes the selection. Rename a node (its window) by double-clicking its
  name, F2, or Rename… in its right-click menu: an in-place text box (Enter / Esc; empty = the automatic name for
  analysis windows); custom names are saved with workspaces and kept when settings change. Right-click an icon for its window menu, or empty
  space for the commands on all selected windows: select all / clear / invert, hide / show / delete, save as one
  multi-channel WAV or one CSV, show in one window or as overlay, average, concatenate, FFT / Time FFT / spectrogram /
  filter / custom tool on all selected (a settings dialog is shown once), zoom, sample-unit ruler, unlink / relink.
  Icons move freely: drag one (or all selected ones) anywhere – snapped to an 8 px grid unless "Snap icons to grid"
  is off – or nudge the selection with the arrow keys (Shift: 1 px). They keep their place, saved with the workspace;
  a window's Picked values node can be moved too and follows its window. "Arrange icons automatically" (all or the
  selected ones) brings back the tree layout. Dropping an icon onto another copies that analysis there (Ctrl: moves
  it); a source dropped with Shift is duplicated with its analysis.
- **Edit node** (Signal tools / Edit ▸ Edit node (table)…, window menu ▸ Add edit node): a window in the tree whose
  result is its parent's values with the changes typed into a simple spreadsheet – name box, formula bar, row numbers,
  X and Y columns, changed cells in yellow with the original in the tooltip, status bar with average / count / sum.
  Numbers or `=formulas` (x, y = original, i = row; + − * / ^, pi, sqrt, sin, abs, min, max, …), Ctrl+Enter fills the
  selection, Delete / Restore bring back originals, Ctrl+Z / Ctrl+Y, Ctrl+C / Ctrl+V (a column of numbers), name box
  jumps (Y100). Windows linked below it use the edited values; the parent is unchanged; the changes are saved with
  the workspace. "Graph" shows the result as a signal (window menu ▸ Show as table switches back).
- **Geometry and mode shapes** (3D tools ▸ Geometry and mode shapes…, Control Window ▸ Geometry with the selected
  signals): a node in the tree with a 3D model of the test object and the measured channels assigned to node directions.
  - Model: nodes, lines, surfaces; generators (grid, rectangle outline, box, circle, cylinder, truncated cone, beam) at an
    origin; CSV paste; UFF/UNV import and export (datasets 15/2411, 82, 2412); renumbering (first number, increment,
    order by number / X / Y / Z, with lines, surfaces and channels following); renaming one node (number and/or a
    name such as "Midspan north", via Rename…, double-click, right-click or F2; names show in the view and the DOF
    table and are kept in .osgeo files).
  - FDD plot: zoom by dragging over a range or with the wheel, Shift+drag to pan, double-click for the whole range;
    the level axis follows the range, a readout shows frequency and level under the pointer, and the peak list
    covers the range shown.
  - Drawing tools in the view: add points on a working plane that faces the view (through the selected node, with
    snap), move points, draw lines, draw surfaces (3 or 4 nodes). The view keeps its scale while drawing.
  - Channels (DOFs): ±X/Y/Z or ±R/T/A relative to a cylinder axis (radial, tangential, axial; set by the cylinder,
    cone and circle generators or the Cylinder axis dialog); reference channels (phase 0 of the ODS, ringed in the
    view); Auto assign (channels to nodes in turn, one or more directions per node, node order, start node, skipped
    nodes, reference windows, with a live preview).
  - Animation: the measured motion in slow motion, the operating deflection shape at a frequency (relative to a
    reference channel) or the mode shape from Frequency Domain Decomposition (singular values of the Welch
    cross-spectral matrix, prominence-picked peaks, first singular vector). Dwell, a still 0° / 180° display, or a
    frequency sweep; step back / forward while paused; recording to WebM/MP4 (MediaRecorder); a colour legend for
    the deflection.
  - Static tab – static nodes and unmeasured nodes (`GEOMATH.fillUnmeasured`): static nodes (supports) hold still in
    X, Y and/or Z (right-click a node, + Selected node, or Add… with numbers and ranges; a support triangle in the
    view). Unmeasured nodes (on by default) take, per direction, the smoothest motion through the measured and static
    nodes: the minimum of Σ cᵢ (xᵢ − weighted mean of the neighbours)² over the lines and surface edges (weights
    1/length, cᵢ = 1/hᵢ³, line ends nearly free), a natural cubic spline along a line; clamped to the range of the
    known motion; parts without a known node and directions measured nowhere stay still. Reverse Cuthill–McKee order
    and an envelope Cholesky factorisation are set up once per model and set of known nodes (≈ 20 ms for the
    1514-node MIDAS bridge model) and solved per frame (≈ 1 ms); too large a model falls back to warm-started
    neighbour means. Static nodes are kept in workspaces and .osgeo files, by renumbering and merging.
  - Deflection from acceleration: an animation mode and a Deflection tab. Every channel is integrated twice
    (`DSP.toMotion` / `DSP.integrate`: trend removed, ends tapered, ÷ (j2πf)² with a zero-phase 4th-order Butterworth
    high-pass, 0.5 Hz by default, and an optional low-pass; units m/s², g, mg, mm/s², cm/s²/Gal or velocity) to mm –
    or in the time domain (`DSP.integrateTime`, method 'time': trapezoidal rule, with the line through the means of
    the times at rest at the start and the end removed from the acceleration, the velocity and the displacement, so
    the quasi-static deflection of a vehicle crossing stays; needs a time at rest; optional zero-phase low-pass); the
    model plays the deflection at one scale for the record with the legend in mm; the tab lists each channel's largest
    deflection, its time (click to show it), peak-to-peak and RMS, Largest jumps to the overall maximum (switching
    setup), Copy gives a table and Windows opens linked displacement windows (Signal tools ▸ Integrate…, op
    `integrate`, with the same two methods). In the frequency domain the slow (quasi-static) deflection below the
    high-pass is lost; the time domain keeps it for records that start and end at rest.
  - Files: Save… writes an OpenSig geometry (.osgeo: JSON with nodes, lines, surfaces, static nodes, cylinder axis and, optionally,
    the sensor layout by channel name – reopening connects open signal windows with the same names) or a universal
    file (.unv); Open… reads .osgeo and .uff/.unv (replace or add).
  - MIDAS Civil / Civil NX models (Open…, File ▸ Open, drag and drop): `.mct` text (`GEOMATH.parseMct`: *UNIT, *NODE,
    *ELEMENT, *GROUP with `to`/`by` ranges and `\` continuation lines; *CONSTRAINT supports → static nodes, *ELASTICLINK
    and *RIGIDLINK → lines) and `.mcb` binary (`GEOMATH.parseMcb`: "MCVL"
    segments with a HEAD directory of tag, first, last, words; NODE records of node number + X, Y, Z doubles, ELEM
    records with type code and node numbers from word 13, GRUP/GRUN/GRUE structure groups; each table found where its
    records fit, past the gaps between tables, and checked against the element and group counts). The dialog takes the
    whole model or ticked structure groups; frame elements become lines, plates surfaces, solids their outer faces;
    coordinates are converted to metres (the .mcb length unit is guessed from the model size and shown to check).
    Checked on 50 MIDAS files from Civil 2009 to Civil NX 2026: .mct and .mcb of the same model give identical nodes,
    elements and groups. Large models: node numbers hidden above 300 nodes, tables show 300 rows until Show all. `.osgeo` files also open from File ▸ Open and by
    drag and drop. `GEOMATH.writeGeometryFile` / `parseGeometryFile` hold the format.
  - Modes tab: natural frequency and damping ratio of each FDD peak by Enhanced FDD (the bell of bins whose first
    singular vector has MAC ≥ 0.8 with the peak's → inverse FFT → correlation function, corrected for the Hann window
    → log decrement of its extremes between 0.9 and 0.2 and zero crossings), the MAC matrix of the mode shapes, the
    correlation function with the fitted decay, copy as text, and an Excel workbook (Modes, MAC, Mode shapes, Info)
    written by `FORMATS.xlsx`. On the simulated deck, 20-minute records give unbiased damping (1.48–1.54 % for
    1.5 %, 1.09–1.22 % for 1.2 %); `GEOMATH.efdd` / `macMatrix` hold the math and `test/dsp.test.js` checks it.
  - Model modes (Modes tab ▸ Model modes…, `js/femodes.js`): the frequencies and mode shapes of a model pasted or
    opened as text: MIDAS Civil result tables, or any table with Node and UX/UY/UZ (DX…, U1…) and Mode, plus Mode with
    a frequency in cycle/sec, Hz, rad/sec or the period; headers in any column order, a two-line header as in a MIDAS
    output file, "Mode n" lines above blocks, tabs, semicolons, commas or spaces, decimal commas. Only the geometry's
    nodes are kept (`params.fe`, saved with the workspace). The model's motion at each measured DOF (`u · e`, cylinder
    directions too) gives the MAC with every measured mode; measured modes are paired greedily by the highest MAC (≥ 0.5,
    each model mode once; a pair can be chosen by hand), with the frequency difference (measured − model) / model.
    "Model mode shape" animates a model mode (unmeasured nodes follow). Excel adds *Model comparison* and *Model MAC*.
    Example: Help ▸ Examples ▸ Bridge deck: measured modes against a model; `test/femodes.test.js` checks the reading
    and the pairing.
  - Roving tests: a Setup number per channel (same number = recorded together). Auto assign numbers the setups, puts
    a later setup's reference windows on the earlier references' nodes and directions, and skips points already
    measured. Each setup gets its own spectra; the FDD peaks are picked on the average of the setups' normalised first
    singular values; each setup's shape (FDD, ODS or EFDD) is scaled onto the others through the shared DOFs (complex
    least squares, `GEOMATH.mergeShapes`) and averaged; Modes show mean frequency and damping with the spread, the
    shared-DOF agreement (MAC), and an Excel *Setups* sheet. Time animation plays one setup. Example: Help ▸ Examples
    ▸ Bridge deck: roving test in 2 setups (6 sensors, references at 10 m); on it the combined shapes match the true
    ones with MAC ≥ 0.995 (`test/dsp.test.js`).
  - SSI-COV tab (`js/ssi.js`): covariance-driven stochastic subspace identification (Peeters & De Roeck 1999) in the
    FDD tab's frequency range. The channels are low-passed (Blackman windowed sinc, 64·q + 1 taps) and decimated by q
    so the range's top is at most 80 % of the new Nyquist; correlations with the reference channels (all, or the
    reference DOFs) by FFT; block Toeplitz matrix of i block rows (automatic: 3 periods of the lowest FDD peak shown);
    its top singular vectors by seeded subspace iteration plus a one-sided Jacobi SVD; for orders 2 … n (n ≤ 120)
    A = S^-½ (U↑ᵀU↑)⁻¹ U↑ᵀU↓ S^½ and C, eigenvalues by elmhes + hqr, eigenvectors by inverse iteration; poles
    λ = fs·ln μ. Stable poles: Δf ≤ 1 %, Δζ ≤ 5 %, MAC ≥ 0.98 against the next lower order; modes: groups of stable
    poles (1 %, MAC ≥ 0.9) at ≥ 30 % of the orders, medians of f and ζ. The stabilization diagram (with the FDD curve
    behind) adds a mode on a click; rows animate the mode's own shape (*Identified mode shape*); *Use as modes* puts
    them in the Modes tab (Method column, Excel Info sheet with the settings). One setup at a time. On the bridge deck
    (`test/ssi.test.js`) it finds the four modes within 0.5 % and MAC > 0.99; over six 600 s records the mean damping
    is within 6 % of the true one, with less scatter than Enhanced FDD.
  - Tracking tab (`js/tracking.js`, math in `js/trackmath.js`): the modes of the Modes tab followed over many records
    by SSI-COV with the SSI-COV tab's settings. Records: whole segments of the channels' full data (length, step), or
    a series of record files (Windows app: folder and pattern; browser and Mac: chosen files) read one at a time:
    each file's signals take the place of the source windows of the channels (matched by title without the file
    name, else by position), the analyses between recompute, and the windows get their own data back at the end;
    dialogs of the openers (CSV settings, sample rate) are asked for the first file only (`UI.fileSeries`). Pairing:
    |f − f_ref| / f_ref ≤ 10 % and MAC ≥ 0.8 on the record's channels, highest MAC first, each record mode once.
    Optional environment channel (its mean per record, matched by clock time; with files, in the files too or a
    separate log with clock time). Summary per mode (found, mean, SD,
    range, damping, least-squares slope against the environment with r), a strip plot per mode over time or against
    the environment, signal windows of the tracks (clock time), Copy and Excel; kept in the geometry's `track`
    parameter. On the bridge deck at five temperatures every mode is found within 1 % and the slope within 20 %
    (`test/track.test.js`).
  - ▶ Run: checks the finished model (nodes, channels on nodes, open windows, one sample rate), finds its modes (FDD
    peaks) and animates the first in a full-size view with one button per mode; ✎ Edit model returns to the editor.
  - Layout: a new window nearly fills the work area; the editor is 420 px wide by default and resizable by dragging
    its border (kept with the window), with fixed DOF columns so channel, node and direction stay readable.
  - View: rotate / pan / zoom and seven standard views (Iso, Top, Bottom, Front, Back, Left, Right). Saved with
    workspaces (channel windows are remapped on load). A large Geometry button (56 px icon) sits at the right end of
    the toolbar, after Help, as tall as both rows (`UI.TOOLBAR_SIDE`).
  - Example (Help ▸ Examples ▸ Bridge deck): a 30 m × 8 m single-span deck with 10 vertical accelerometers (2
    references) and 5 min of simulated ambient vibration exciting 1st/2nd vertical bending and torsion (3.2, 4.7,
    12.1, 15.3 Hz); it opens on the FDD tab animating the first mode. The data come from `GEOMATH.bridgeDeck()`, and a
    test checks that FDD finds the four modes (MAC > 0.99).
  - `js/geomath.js` holds the math and UFF code; `test/dsp.test.js` checks FDD shapes (MAC), ODS, UFF parsing, the
    generators, renumbering, cylinder directions and auto-assignment.
  - Basis: standard modal-analysis practice, plus a feature inventory of ARTeMIS Modal made with REA without running
    the program – only the names of its views, commands and fields (WPF layout files and readable words in its
    compiled views). Its code, obfuscated strings and licensing were not examined, and none of its code, text or
    artwork is used.
- **Cable tension from vibration** (`js/cable.js`, `js/cablemath.js`; 3D tools ▸ Cable tension from vibration…, the
  large cable button right of Geometry): the tension of a stay cable, hanger or tie from an accelerometer on it. Input:
  the signal (its visible part) and the cable data – length, mass per metre, E, I, A, inclination, design tension –
  kept for the next cable. From a signal it puts the cable window under one of the signal's spectrum windows (chosen in
  the dialog, those with the peak detection on first) – no new window – or, when there is none or the user asks, under
  a new PSD window (Welch, Hann, half-overlapping segments, dB); the peak detection of the spectrum is switched on if it
  is off (Signal tools ▸ Peak detection…, prominence 8 dB, parabolic position). On a spectrum window it uses that
  spectrum and its peak detection. Every peak detection method works, and
  the cable window follows its settings (Peak detection… in its bar). The cable window numbers the detected peaks as
  the harmonic series: the first frequency whose first six harmonics fall on the detected peaks that stand out most
  (with the inharmonicity of bending stiffness), then mode by mode from a line of (f_n/n)² over n²; weak peaks and
  modes off a robust Theil–Sen line are left out, and a click on a mode (table or plot) overrides that. Five methods: taut string, beam with hinged ends,
  beam with clamped ends (the exact frequency equation, solved by bisection), a fit of several modes that also finds EI,
  and Zui, Shinke & Namita (1996) with the bending and sag parameters ξ and Γ; plus Irvine's λ², the sag ratio, the
  ratio to the design tension and notes when the methods disagree. **Calculation steps** (a button in the bar,
  `display.cabCalc`) shows the whole calculation with the cable's numbers instead of the results: SI data, the
  numbering of the peaks, per method the formula, a worked example for the first mode used (`CABLEMATH.fixedRoot` gives
  αL and βL for the clamped beam), a table of the modes used and the mean with its scatter, the parameters and the
  result – as MathML (texmath.js), and as plain text for Copy and the Calculation sheet of the Excel export (sheets
  Tension, Modes, Calculation).
  Two examples (Help ▸ Examples): a stay cable (80 m, 2950 kN) and a short arch hanger (12 m, 450 kN, ξ ≈ 22) with
  simulated ambient records; `test/cable.test.js` checks the formulas against the clamped-beam roots and asymptotes,
  Zui's formulas against the exact beam, and the whole chain on both simulated records (within 0.5 % and 1 %).
- **Files:** WAV (with a display-settings chunk), FLAC/MP3/OGG/AIFF/M4A, ASCII/CSV, raw binary (5 formats),
  MATLAB `.mat` (v5 incl. compressed and structs; v7.3 via HDF5), NumPy `.npy`/`.npz`, UFF/UNV dataset 58, GDF 1/2,
  EDF/BDF, HDF5/JLD2/NetCDF-4 (signal selection dialog), data-log `.sig` + `.txt`, clipboard, `.flt` filter
  curves and `.flb` filter banks, `.cal` calibration files.
- **Video windows** (`js/video.js`; File ▸ Open video…, a dropped video file, Attach a video… in a signal window's
  menu): the video in a window of its own and its sound as signal windows, the video linked to the first channel – or
  to any time signal with an offset (Sync with signal…). It plays along (muted) while the signal plays with sound,
  shows the frame at the end of the visible part while it plays without sound, else the frame at the signal's cursor
  or the start of its visible part; its own controls draw a playhead over the signal and set the cursor where they
  stop. Frame steps, the video's own sound on or off. The desktop app streams the file from disk in byte ranges (host
  call `mediaUrl`, served under `/__media/`), so videos of any size seek; workspaces keep the offset and, in the
  desktop app, the path. In the desktop app the video follows the sound within about one frame (measured).
- **Following a CSV file that keeps growing** (`js/follow.js`; File ▸ ASCII / CSV files and Data acquisition ▸ Follow
  updating CSV file…): the import settings plus the check interval, whether the writing program appends rows or writes
  the whole file again, and how many seconds to keep. New complete rows are appended to the column windows, and linked
  windows follow; a file that gets shorter is read again from the start. The desktop app reads parts of the file
  through the `readRange` host call, sharing it with the program that writes it; Chrome / Edge use the File System
  Access API. Not available in Safari or the Mac app.
- **Spectral analysis:** reference-checked FFT (see below): magnitude/power/PSD/phase/real/imag with 15 windows, zero
  padding, segment and complex averaging, average of last X spectra, smoothing, dB/dBFS, Siegel's test, A/C weighting,
  custom filter curves; the FFT presets; octave, 1/3–1/12 octave and custom filter
  bank plots; cepstrum; spectrogram, time FFT (mesh), Morlet CWT; cross-spectrum, coherence, FRF.
- **Signal tools:** FFT filters (incl. custom curves), Butterworth IIR, resample, moving average, detrend, DC, peak
  removal, scale, peak/min hold, averager, histogram, integral, derivative, sorted values, Hilbert envelope, local-max
  envelope, instantaneous frequency, zero crossings, wavelet denoising (Haar/Daubechies 2/4/6), tacho → RPM, signal
  alignment, SRS, instrument values over time, generator, signal calculator (incl. `cfft`, `ifft`,
  `toorder`/`fromorder` order analysis, `xcorr`, `conv`, `coherence`, `frfmag`, `align`).
- **Instruments:** 45+ measures (statistics, RMS, dB(A/C/Z), THD/THD+N/SNR, spectral centroid/flatness, damping
  factor, fractal dimension, Shannon entropy, harmonics 2×–10×, …) with markers, statistics modes, gauges, critical
  ranges and alarm actions; marker with harmonics; value logging.
- **Peak detection:** a setting of the signal window with peak markers, feeding the Peak count and Average peak
  distance instruments, with six methods: reference-checked threshold (see below); prominence with minimum height,
  distance and width (matches `scipy.signal.find_peaks`); N highest peaks; smoothed-derivative slope; adaptive moving
  z-score (lag, threshold, influence); wavelet ridge lines (matches `scipy.signal.find_peaks_cwt`). All can mark
  valleys and refine positions between samples (parabola or Gaussian). "Pick the detected peaks" (on unless `pick:
  false` in the settings) makes the peaks the window's first Value-picker points: `APP.peaksOf` calls `PICK.peaks(w,
  peaks)` whenever it recomputes, which replaces the points marked `auto: 'peak' | 'valley'` (with their refined X and
  Y, at most 200) and keeps the user's points after them; the dialog opens the Picked values table. Signal tools ▸ Copy detected peaks copies
  X/Y. `test/fixtures/make_peaks_scipy.py` writes the SciPy reference results checked by `test/dsp.test.js`.
- **3D tools:** spectrogram/mesh views (the mesh a smoothly shaded, z-buffered surface in a 3D box, linear or dB, turned and
  tilted by dragging, zoomed by the wheel, the point under the pointer read out; time FFT with zero padding, averaging of
  consecutive spectra and a frequency band), 13 palettes, 3D cursor (Tab, click, arrow keys) with its two cross sections
  drawn over the surface and cross-section windows that follow it, max slices, max tracking, 3D filter, time-FFT statistics,
  band level over time, contour plot.
- **Custom displays:** scatter 2D / 2D+colour / 3D (drag to rotate), orbit, polar, Bode, Bode + Nyquist, box, violin,
  box + violin, corner and correlation plots.
- **Scripts:** JavaScript script windows in five kinds (signal, custom display, signal source, instrument, instrument
  source) with editable parameters, and a console. They replace the original's Julia scripts with the same
  `process(input_windows, output)` structure.
- **Acquisition:** sound-card input (mono/stereo), continuous / last block / timed / triggered (level, slope,
  pre-trigger, re-arm), calibration profiles, file logging with size-based splitting.
- **AI signal report:** sends computed metrics (never raw samples) to Anthropic (default `claude-opus-5-5`) or an
  OpenAI-compatible endpoint; export metrics as JSON; copy the prompt; speech-to-text via an OpenAI-compatible
  transcription endpoint. API keys are stored only on this computer.
- **Cursors:** harmonic cursor (lines at 2×, 3×, … of the cursor position) and sideband cursor (cursor ± k·offset)
  from the window's context menu or Instruments; hold SPACE for the X/Y value of every line, SPACE + mouse wheel
  changes the sideband offset in 1 % steps; with a selection the sideband offset is its width. Enter pins the cursor
  at the mouse position (Shift+Enter: on the highest value near the mouse) so it stays as lines only – it adds no
  value boxes to the graph (hold SPACE to read the values, or switch on "Show values of the pinned cursor"); Enter
  again re-pins, Esc releases. The pin is saved with the workspace.
- **Custom tools:** Signal tools ▸ Use custom tool (also under File) lists the built-in tools in groups
  (FFT variants, Network, Plots, Serial, Wavelets) and your saved tools, plus "From file…" (.ost, or an FFT settings
  .swt). File ▸ Save window as custom tool ▸ Window only / Window and its subtree / Subtree only saves to
  `Documents\OpenSig\Tools` (desktop app; any .ost put there is listed) or to the browser, with an optional menu
  group; saved tools can go on the toolbar buttons T1–T5.
- **Workspace:** save/load with or without data, descriptions, batch processing, auto-save and restore, number formats,
  playback device selection. Every workspace has its tab above the desktop (`js/tabs.js`) with its own windows,
  numbered from 1: a loaded `.osw` opens in a new tab named after the file, + adds an empty one, double-click
  renames, × or a middle click closes, Ctrl+Tab / Ctrl+Shift+Tab step through them. Windows of hidden tabs are not
  drawn; their work is caught up when the tab is shown. Restore at the next start brings back all tabs.
- **Value picker** (Instruments ▸ Value picker, Ctrl+Shift+P, toolbar): in pick mode a click – or Shift+click at any
  time – drops a numbered point on a graph, snapped to the nearest sample, the highest or lowest value near the mouse,
  an interpolated position or the free mouse position; Add pick at X… places one at a typed position. Points show
  "P1  x | y", can be dragged (re-snapped), moved by a sample with ←/→ (Shift: 10) and removed with Delete. The Picked
  values table lists X, Y, ΔX, ΔY and 1/ΔX to the previous point, live, and copies them (tab-separated) or saves CSV.
  Points follow live data and are saved with the workspace. In the Control Window the points of a window are one
  "Picked values (n)" node linked to it, listing "P1 x | y" per point (up to 12, then "+N more" for the table): click a
  line to select that point in its window and Del to remove it; click the node and Del to remove all its points (after
  asking); double-click it for the table; right-click for show / copy / delete. The empty-space menu copies or clears
  the points of the selected windows.
- **Graph style** (Edit ▸ Graph style…, Ctrl+Shift+G, window context menu, palette button): trace style (line, steps,
  bars, area, points), width, points, colour; background, grid colour / solid / dashed / dotted / minor grid; axis and
  text colour, axis width, font size, tick density, number format (automatic, fixed decimals, scientific,
  engineering), frame, axis titles, log axes, fixed Y range; plot title and legend. Presets (theme default, classic
  white, oscilloscope, print, night, high contrast, blueprint, engineering paper), live preview with the dialog
  docked at the side (Cancel restores), apply to one window, all windows of the same kind or all signal windows, use
  as the default for new windows, copy / paste graph style. Saved with workspaces and custom tools.
- **User manual** (Help ▸ Contents / Index / Search, F1, the help button): a help viewer laid out like the Windows HTML
  Help viewer – Hide / Back / Forward / Home toolbar, a Contents tree of books and topics, a keyword Index, full-text
  Search with Title / Location / Rank and highlighted words, the book under each topic title and ◀ ▶ through the
  topics in order. F1 opens the topic of the active window's tool. The topics (`js/helpdata.js`) are written for
  OpenSig; their menu and toolbar pictures are drawn from OpenSig's own menus. Every spectral analysis has a "How it
  is calculated" part with its formulas – FFT result types, the 15 windows with their correction factors, averaging,
  padding, dB, smoothing, weighting, Siegel's test, cross-spectra, coherence, octave bands, spectrogram, CWT,
  cepstrum, Hilbert, SRS, the spectral instruments, FDD / EFDD and MAC – written in TeX and drawn as MathML by
  `js/texmath.js` (a small TeX subset, no library, works offline).
- **Look:** classic style in four window styles – Standard (light blue), Classic grey (1990s 3D bevels, teal desktop),
  Classic blue (2000s rounded blue captions, beige panels) and Glass (late-2000s frosted frames) – chosen in Window ▸
  Window style or Application settings (`data-skin`, light mode only); eight app icons (`js/logos.js`: Application
  settings ▸ App icon, shown on the welcome screen, in About, as the browser tab icon and as the desktop app's window
  and taskbar icon through the `setIcon` host call); with a dark mode – Window ▸ Dark mode (Ctrl+Shift+D), the
  moon button, or Application settings ▸ Dark mode: Off / On / Follow Windows. The desktop app darkens its Windows
  title bar too.
- **Audio analyzer** (`js/audio.js`, FLAC reader `js/flac.js`, measurements `js/audiomath.js`; Signal tools, big toolbar icon):
  operation `audio` (display, no parents; the results are in `op.params.files`, the spectrograms only in memory). FLAC after
  RFC 9639 with CRC-8, CRC-16 and MD5; WAV with exact 8 to 32-bit integers and float; other formats through
  `FORMATS.decodeAudio`. Loudness after ITU-R BS.1770-4 / EBU R 128 (checked with the signals of EBU Tech 3341 and 3342),
  true peak 4 × oversampled, DR, clipping, used bits. Lossy source: an edge of 18 dB or more from 9.5 kHz up in the 90th
  percentile spectrum of the loud passages, or moments empty above 16 kHz only (MP3 band 21). The analysis is a generator, run
  in slices of 40 ms on the page. Tests: `test/audio.test.js`, with a
  FLAC writer of their own, `test/loudness.test.js` and
  `test/loudnessrange.test.js`.
- **Room acoustics** (`js/room.js`, math in `js/roommath.js`; Signal tools, Control Window): operation `room` (display, many
  parents; with `how: 'sweep'` the first parent is the sweep that was played). Every bang of a recording (15 dB above the
  0.12 s before it) or the impulse response of a sweep, by deconvolution: EDT, T20, T30, C50, C80, D50 per octave or third,
  STI, the mean and spread of all. Butterworth band-pass of order 3 (class 1 of IEC 61260) run backwards in time, noise
  after Lundeby taken off, Schroeder integration with the missing end added; T20 needs 35 dB, T30 45 dB above the noise.
  `ROOM.measure` plays a sweep and records it. Tests: `test/room.test.js`, against decays with a known time.
- **Loudness meter** (`js/loudness.js`, `AUDIOMATH.meter`; Signal tools, Control Window): operation `loudness` (display, one
  or two parents): momentary, short-term and integrated loudness, range and true peak over time, also of a recording in
  progress, against a target; a copy at that target is a `scale` operation. Tests: `test/loudness.test.js`.
- **Vehicle crossings** (`js/crossing.js`, math in `js/crossmath.js`; Signal tools, Control Window): operation `crossing`
  (display, many parents), for strain or displacement of a bridge under single vehicles. The natural frequency comes from the
  free vibrations (12 dB over the median around it), the static response from a zero-phase Butterworth low-pass at 0.6 of it
  and at 5 / the base of the peak for slow vehicles, or from a slow crossing or a value; the allowance is (total − static) /
  static. Drift: the level of every 40 s, then the quiet samples within 10 s. Damping: band-pass run backwards in time, line
  through the logarithm of the peaks above 3 times the noise, given for 5 cycles or more with r² ≥ 0.9. Codes: SNI 1725:2016,
  AASHTO. `CROSSING.kit` has what the Fatigue window shares. Tests: `test/crossing.test.js`, against simulated crossings.
- **Fatigue** (`js/fatigue.js`, math in `js/fatiguemath.js`; Signal tools, Control Window): operation `fatigue` (display,
  many parents): strain × E or stress, rainflow counting (ASTM E1049-85, 5.4.4, swings under 2 % of the largest left out),
  Palmgren-Miner damage and life by EN 1993-1-9 (slopes 3 and 5, cut-off, γMf) or AASHTO LRFD (slope 3, threshold). Tests:
  `test/fatigue.test.js`, with the example of the ASTM standard and points of both codes. Both windows give a part of the
  report (`js/report.js`).
- **Noise analysis** (`js/noise.js`, math in `js/noisemath.js`; Signal tools, Control Window): operation `noise` (display,
  many parents) and `denoise` (a linked, cleaned signal). Spikes: distance from the moving median (2·L + 1 samples, L = 3)
  and from the line between the good samples beside the run, each over 6 robust σ (90th percentile / 1.645 and
  1.4826 × median, blocks of 1 s, the largest of three neighbouring blocks); runs longer than L are events. Clipping: 3
  samples or more at the extreme, spikes left out; flat: 0.5 s and 10 samples, zeros from 3 samples (the CSV reader
  gives 0 for an empty cell); both lengths grow with the ordinary runs of equal values (coarse steps). Drift: trend,
  and a moving average of 1 / 0.1 Hz run twice. Noise floor: Welch PSD, median from 60 to 80 % of Nyquist, SNR per
  octave band. Cleaning: median, straight lines, then none / offset / trend / zero-phase high-pass. No false spike in
  10 clean channels of 600 s or in 130 truck-like bursts; 20 of 20 put in are found (`test/noise.test.js`). An hour
  at 1 kHz takes about a second.
- **Report as Word or PDF** (`js/report.js`, the writers in `js/reportdoc.js`; File menu): `REPORT.parts()` lists what the
  open windows offer, `REPORT.build(details, parts)` makes a document of headings, paragraphs, tables and figures, and
  `REPORTDOC.docx` / `REPORTDOC.html` write it as Word (OOXML parts in a zip, no library) or as the page to print. The
  windows draw their own plots (`GEOMETRY.report`, `GEO_TRACK.drawTracks`, `CABLE.report`, `NOISE.report`) on a hidden
  stage in light colours, 3 pixels per CSS pixel. PDF: `@media print` in `css/app.css` shows only the report; the
  desktop app saves it with `PrintToPdfAsync` (host call `printPdf`), a browser opens its print dialog, the Mac app
  has Word only. The texts come from `js/lang/report.js` in the report's language (`I18N.as(code, fn)`). The project's
  details are saved in the workspace file (`report`), author, organisation, language and format in localStorage.
- **Languages:** the interface in English, Indonesian, Simplified Chinese or German (Application settings ▸ Language;
  Automatic, the default, takes the first of them in the language list of Windows or the browser). The code writes
  its interface in English and `js/i18n.js` translates what the page shows: text nodes and the `title`, `aria-label`
  and `placeholder` attributes, watched by a MutationObserver, by exact texts and by patterns with `{0}` for the parts
  that vary (a text of pieces joined by " · " is translated piece by piece). The tables are `js/lang/*.js`, one text
  per line: `English ¦ Indonesian ¦ Chinese ¦ German`. The labels the Geometry window draws on its canvases ask
  `I18N.t()`. Left in English: the user manual and the cable window's calculation steps (both prose around
  formulas, marked `data-notr`), window titles, channel and file names, the text drawn in the graphs
  (axis units such as "sec"), the Excel export, workspaces, the HTTP API and MCP server, and the desktop app's own
  start screen and messages. `node test/i18n-extract.js --missing` lists the interface texts of
  the code without a translation; `test/i18n.test.js` checks the tables against the code.

## Classic theme

The classic theme (default) draws windows in a classic Windows style: light-blue captions (gradient on the active window), FFT
windows named `FFT( 1#<parent>)` with a red trace, Y axis from exactly the minimum to the maximum of the visible data,
left and bottom axis lines with short tick marks, ticks at the smallest one-digit step that gives at most 10 intervals
(0.3, 3, 70, …), "sec" as the time unit, and the cursor value in a box at the top of the cursor line instead of a
status line under each signal window (the window's details are in the title tooltip).

## Reference-checked FFT

The FFT window (`DSP.svSpectrum`) reproduces the reference program's FFT window value for value. It was matched against
167 spectra exported from the reference program through its command-line automation (`-saveascii`), covering every
window, result type, dB/dBFS, zero-padding code, conditioning option, averaging mode, smoothing, Siegel's test and X
unit. `test/fft_reference.test.js` re-checks 165 of them (relative deviation ≤ 2·10⁻⁴; the reference WAVs were float32):

- Spectrum bins 1 … nfft/2 (the DC bin is not shown). Magnitude = 2|X|/N′·K, power = magnitude², PSD = 8|X|²/(N′·fs·G),
  real/imaginary = Re/N′, Im/N′; phase comes from the unwindowed spectrum. N′ is the length rounded down to even.
- The reference program's window definitions (e.g. Hann = sin²(π(i+1)/(N+1))) with fixed amplitude (K) and noise-bandwidth (G)
  constants per window.
- Zero padding: Never (even length), Optimal (smallest even 2·3·5-smooth length), next power of 2, 2×/4×/8×.
- Segment averaging: L = ⌊N/(k − (k−1)·overlap)⌋, hop = ⌊L·(1 − overlap)⌋, only segments ending before the last sample;
  values averaged linearly, or the complex spectra when "Average complex spectra" is on.
- Mean removed when "Subtract mean" or a window is on; dB/dBFS (full scale 0 = relative to the maximum); smoothing with a
  Hann-weighted moving average on the displayed values; X axis in Hz, CPM, kHz or MHz.
- Known deviations: Siegel's peak test matches the reference on noisy signals but not on a clean two-tone leakage
  skirt; window code 15 (not offered in the reference program's list) is not reproduced.

Signal tools ▸ Import FFT settings opens `.swt` tools (e.g. the FFT variant presets) and `.sws` workspaces;
"Save FFT settings as .swt tool" writes a `.swt` file.

## Reference-checked peak detection

Signal tools ▸ Peak detection… (also in the window's context menu) works like the reference program's peak detector: it is a
setting of the signal window, marks every peak in the visible part with its X position and value, and the Peak count and Average
peak distance instruments read it. `DSP.svPeaks` was matched against 188 signals measured in the reference program
through its automation interface (`-getvalue` on Peak count and Average peak distance instruments);
`test/peaks_reference.test.js` checks them:

- Positive peaks: the first maximum of each part above the positive threshold (strictly). Negative peaks: the first
  minimum of each part below the negative threshold, which is a level, not a magnitude (enter −0.5 for peaks below −0.5).
  Parts shorter than the minimal width (in samples) are skipped, for negative parts as well.
- "Allow multiple peaks inside one threshold crossing": every strict local maximum ≥ the positive threshold (minimum ≤
  the negative one) that is also the largest value within ±⌊width/2⌋ samples; flat tops do not count, nor do the first
  and the last visible sample.
- The last visible sample ends a part but does not count towards its peak or width; on its own it is a peak when the
  sample after it is not above the threshold.
- Defaults: positive threshold = minimum + 75 % of the signal range, negative threshold = minimum + 25 %, width 1.
- Average peak distance = (X of the last peak − X of the first) / (count − 1), 0 below two peaks.
- Known deviation: when the very last sample of a signal starts a peak, the reference program reads memory past the
  end of the signal and reports either result; OpenSig counts that peak. The 22 measurements this affects are skipped.

## Reverse-engineering basis

The feature inventory came from the reference program's installed executable (64-bit MFC) and its shipped data files, inspected
with REA without running the program: the PE resources (main menu, 65 dialog templates, 45 string tables), embedded
strings (window functions, generator types, automation switches), the INI-format workspace/tool files (window trees and
the parameters of the bundled tools), filter, filter-bank, palette and calibration files, and the automation examples.
The look follows the help file's screenshots; all icons and artwork were drawn for OpenSig.

**Not reproduced:** vendor DAQ hardware drivers (NI-DAQmx, LabJack, Measurement Computing, Data Translation, VibDaq,
Sequoia), which need each vendor's SDK and hardware. Also not reproduced: the Julia runtime itself (scripts use
JavaScript instead) and everything related to registration, licensing and online ordering.
