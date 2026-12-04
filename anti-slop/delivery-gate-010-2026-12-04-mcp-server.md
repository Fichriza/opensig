# Delivery Gate: MCP server for AI assistants (2026-12-04)

Scope: AI assistants that speak the Model Context Protocol (Claude Desktop, Claude Code, Cursor and other MCP clients)
can use OpenSig through 11 tools: `list_windows`, `open_file`, `create_signal`, `read_signal`, `list_analyses`,
`add_analysis`, `calculate`, `update_window`, `close_window`, `window_image`, `run_command`.

- `opensig/js/mcp-tools.json`: the protocol versions (2025-11-25, 2025-06-18, 2025-03-26, 2024-11-05), the
  instructions for the assistant and the tools with their argument schemas. One file, read by the page and by the exe.
- `opensig/js/mcpcore.js`: JSON-RPC 2.0 (initialize with version negotiation, ping, tools/list, tools/call, batches),
  the argument check against the schemas, and `readValues` (statistics plus at most maxPoints values, min/max per part
  so peaks are kept).
- `opensig/js/mcp.js`: the tools, mostly the HTTP API's endpoints (`API.call`), the defaults of the menu's dialogs for
  filters, octave and moving average, `POST /mcp`, and System control ▸ MCP server… (desktop app only).
- `desktop/Program.cs`: `OpenSig.exe --mcp` (`McpBridge`) speaks MCP over stdin / stdout. It answers initialize, ping
  and tools/list from the tools file inside the exe, so OpenSig starts only when a tool is used; tool calls go over the
  automation pipe (`{"mcp": ...}`) to the running OpenSig, started if needed. The pipe handles each connection on its
  own thread (command-line commands stay one at a time). An OpenSig with `OPENSIG_DATA` gets a pipe of its own.
- CSV import takes settings from a program (`UI.openFile(file, mode, {csv})`), so `open_file` shows no dialog.
- Fixed on the way: the picture of a window (`GET /api/windows/W3/image`, `window_image`, `-savebitmap`) is drawn at
  once (`APP.renderNow`), so a zoom changed just before is in it. Before, it waited 60 ms for the next frame and could
  give the old view.

Direction (R-37): the app's classic look; the dialog is the app's own dialog with its text fields and buttons. Dials
ENERGY 1 / RHYTHM 1 / MOTION 1 (nothing new moves).

## Block 1: Hard Gate

- R-02 PASS: no em dash and no new spaced en dash in new text (checked on the diff and the new files; `mcp.test.js`
  also checks the tools file). Window titles keep the app's existing "file – column" and "FFT – Magnitude" forms.
- R-03 PASS: the dialog is the standard dialog; the settings field shows the JSON in 5 lines plus the wrapped path.
- R-17 / R-18 / R-28 / R-38 PASS: no invented content. Every number in Help and the tool descriptions comes from the
  code (10,000 values at most, 200 by default, 7 and 10 significant digits, 5 minutes).
- R-23 PASS: no assets.
- R-24 PASS: Help names real menu paths, files and commands; the dialog shows this exe's real path.
- R-25 / R-34 PASS: theme text and field colours; checked in light and dark mode in the test copy.
- R-26 PASS: every control acts: Copy settings, Copy Claude Code command, MCP reference… (opens Help ▸ MCP server),
  Close. All 11 tools ran in the desktop app.
- R-27 PASS: covered: OpenSig not running (starts it), running; errors the assistant reads (no such window, wrong
  analysis type, missing file, missing argument, unknown tool, unknown method); broken JSON lines; a message without
  `jsonrpc`; batches answered locally and forwarded; Unicode ids and titles; numbers like 1e-300 kept exactly; pings
  answered while a 500 MB file opens; the assistant closing (the bridge exits, OpenSig stays open).
- R-32 PASS: the dialog's fields have labels; the buttons are buttons.
- R-33 PASS: written in source with Edit and Write.
- R-35 PASS: ran it. Test client written to the MCP spec, against `OpenSig-mcp.exe --mcp` with its own data folder:
  initialize (2025-06-18 asked, 2025-06-18 given; 2030-01-01 asked, 2025-11-25 given) answered in about 0.1 s with
  OpenSig not running; the first tool call started it (about 2.7 to 3.0 s). Sine 50 Hz + 0.2 at 180 Hz, 1000 Hz:
  FFT peak at 50 Hz; RMS 0.72111 (expected 0.72111); FFT highpass 100 Hz leaves RMS 0.14140 (expected 0.14142); IIR
  lowpass with the dialog's defaults (100 Hz, order 4); `W1 * 2`; a CSV with semicolons, decimal commas and a header row
  read with `{"decimalComma": true}` (time column found, 200 Hz); the 500 MB CSV opened in 5.2 s (4 windows of
  11,048,931 values) with pings answered at once meanwhile; `read_signal` of 11 million values in 0.25 s;
  `window_image` and `-savebitmap` right after a zoom show the new range; `-saveascii` wrote the file. HTTP on port
  8797: initialize, tools/list, tools/call, a batch, 202 for a notification, 405 for GET and DELETE, 403 with an
  `Origin` header, 400 with a JSON-RPC parse error for broken JSON. The command line (`-list`, `-closeapp`) still works
  over the copy's own pipe (`OpenSig.Automation.564ef8c7e9a7`; the default pipe was not there, so the user's own
  OpenSig was not running and was never reached). The page loads without errors in a browser, without the MCP menu
  entry. `node --test`: 423 pass, 0 fail (22 skipped).
- R-36 PASS: Help states what the code does. Not tested with Claude Desktop, Claude Code or Cursor themselves: the
  settings follow their documented `mcpServers` / `claude mcp add` forms, and the protocol was tested with a client
  written to the MCP specification.
- R-39 PASS: the dialog says what the assistant can do, how it reaches OpenSig and that it can write files and close
  OpenSig.
- R-40 PASS: `read_signal` returns at most 10,000 values (200 by default), never a whole long signal.

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: one menu entry and one dialog, next to HTTP API…; one Help
  topic next to HTTP API.

## Block 3: Liveliness

- Dials declared (1 / 1 / 1) and kept; nothing new in style.

## Block 4: Craftsmanship and Quality Locks

- C-1 PASS: each choice has a reason. stdio through the exe: the way Claude Desktop and most MCP apps start a server,
  and no HTTP API needs to be on. initialize and tools/list answered by the exe: assistant apps start their MCP servers
  when they start, and OpenSig should not open each time. The tools file as JSON: the exe (C#) and the page (JS) read
  the same list. Tools built on the HTTP API's endpoints: one behaviour for both. Min/max per part in `read_signal`: an
  even stride misses peaks (the test plants two spikes a stride would miss). A pipe per data folder: a test copy must
  never reach the user's OpenSig.
- C-2 to C-5 PASS: works in the desktop app; the Mac app and a browser load it without the menu entry; errors reach the
  assistant as readable tool errors.
- R-05, R-11, R-15, R-16, R-20, R-21, R-29 to R-31 PASS: plain labels.

Result: PASS.
