# antislop audit 001: follow-up

Date: 2026-12-02. You approved findings 2, 3, 4, 5 and 6 of `audit-001-2026-12-01.md`. Findings 1, 7 and 8 are unchanged, as you asked.

I made every edit directly in the source files with the editor, with no patch scripts (R-33).

## What changed

| # | Finding | Change | Files |
|---|---|---|---|
| 2 | The Python example in Help showed output Python does not print | The comment now shows what `print()` gives: `{'W3': {'title': 'RMS', 'value': 0.7071067811865476, 'unit': ''}}` | `opensig/js/helpdata.js` |
| 3 | Raw samples of the wrong length answered 500 | See below | `opensig/js/api.js`, `opensig/js/helpdata.js` |
| 4 | Help listed 4 error codes and no limits | See below | `opensig/js/helpdata.js`, `opensig/README.md` |
| 5 | The security sentence left out that there is no password | See below | Help, the HTTP API dialog (`api.js`), both READMEs |
| 6 | Named clients without an example, and lists that differed | See below | Help, the dialog, `README.md` |

### 3. Raw samples and WAV bodies

- **Raw samples:** a raw-samples body that is not a whole number of 32-bit floats now gets **400**: *"Raw samples are 32-bit floats: the body has 3 bytes, not a multiple of 4"*.
- **WAV bodies:** a body sent as WAV that is not one answered 500 the same way. It now gets **400**: *"The body is not a WAV file: …"*. This applies to both `POST /api/signals` and `PUT /api/windows/W1/data`.
- **Help:** the live-window row now gives the format: *"raw 32-bit little-endian floats with `Content-Type: application/octet-stream`"*.

### 4. Error codes and limits

Help ▸ HTTP API now has:

- A table of all 12 codes: 400, 403, 404, 405, 409, 411, 413, 422, 431, 500, 503 and 504.
- The limits: a `Content-Length` is required (chunked encoding is refused), bodies go up to 512 MB, and an answer that takes over 5 minutes becomes a 504 while OpenSig still finishes the work.
- Where failed requests are logged: `%LOCALAPPDATA%\OpenSig\host.log`.

`opensig/README.md` names the same limits.

### 5. No-password note

Help now states that there is no password: while the API is on, any program on this PC can use it. That includes the commands that write files (`-saveascii`, `-saveswsd`) and `-closeapp`, so switch it off when you do not need it.

The HTTP API dialog, where the API is switched on, and both READMEs say the same in one sentence.

### 6. One client list

Help, the dialog and `README.md` now all say *"any program on this PC that can send HTTP requests, such as a Python script, PowerShell or curl"*. Those three are the clients that have examples.

- **Dropped:** MATLAB, LabVIEW and Excel, which were never tested. A tested example would let them come back.
- **Kept:** the Help search keywords `matlab` and `labview`, so a search still finds the topic.

## Verification

- **Tests and syntax:** `node --check` passes on both edited scripts. `node --test opensig/test/*.test.js` gives 397 pass, 0 fail, 22 skipped, the same as before.
- **API in the web build** (browser pane, through `API.handle`), 13 checks, all passing:
  - the Help example sequence, whose `GET /api/values` answer is now exactly the commented line
  - raw floats of 8 bytes accepted, and 3 bytes answered 400 with the new message
  - JSON samples still accepted
  - a bad WAV answered 400 on both `POST /api/signals` and `PUT /api/windows/W1/data`
  - a good WAV still accepted on both
  - CSV export unchanged
- **Help ▸ HTTP API** renders the new error table, the no-password item, the raw-floats Content-Type and the corrected Python comment. The topic now has 2 tables.
- **The HTTP API dialog** shows the new intro.
- **Console:** no errors in the browser console.
- **Copy check (R-02):** no em dashes in the new text. The README bullet keeps the spaced en dash after its bold label, to match the other bullets, because finding 1 was left as house style. The rewritten lines removed 4 spaced en dashes.

## Not verified

- **Not run in the exe.** These changes have not been run in `OpenSig.exe` over a real socket. Your own OpenSig.exe was running, and a second copy shares its automation pipe and profile.
- **Host-side codes taken from the code.** The codes the Windows host answers itself (403, 411, 413, 431, 503, 504) are documented from `desktop/Program.cs`, which this change does not touch.
- **Not committed.** Nothing is committed yet.
