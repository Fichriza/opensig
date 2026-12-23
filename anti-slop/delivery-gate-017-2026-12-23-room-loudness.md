# Delivery Gate: Room acoustics and Loudness meter (2026-12-23)

Asked for: "add more features". Chosen from the ideas suggested before the audio analyzer: number 4 (room acoustics) and
number 2 (loudness meter).

- `opensig/js/roommath.js` (new, pure): the bangs in a recording, the impulse response of a sweep, octave and third filters,
  EDT, T20, T30, C50, C80, D50, STI, the mean of several bangs, the example.
- `opensig/js/room.js` (new): Signal tools ▸ **Room acoustics (reverberation, speech)…**, its window, playing and recording a
  sweep, the Control Window entry, the example.
- `opensig/js/audiomath.js`: `meter`, the loudness over time. `opensig/js/loudness.js` (new): Signal tools ▸ **Loudness meter
  (LUFS, true peak)**, targets, a copy brought to the target.
- `js/noise.js`: its plot and table helpers can be used by both; its legend is right in dark mode after loading a workspace.
- Translations (`js/lang/room.js`), Help topics "Room acoustics" and "Loudness meter" (also F1), both READMEs.

Direction (R-37): both follow Noise analysis: the values first, then what to know about them, tables left, plots right, the
same type, lines and buttons. Dials ENERGY 1 / RHYTHM 1 / MOTION 1.

## Block 1: Hard Gate

- R-02 PASS: no em dash and no spaced en dash in the new files and in the lines added (checked by script).
- R-03 PASS: at 1400 × 900, in the desktop app and at 375 × 812; no window is wider than its page.
- R-17 / R-18 / R-28 / R-38 PASS: every value is measured; one that the noise hides is "–", with the reason under the table.
- R-23 PASS: no new icons or other assets.
- R-24 PASS: Help names the real menu entries, the real example and the limits.
- R-25 / R-34 PASS: calculated by formula (the contrast MCP server did not connect): curves 5.09:1 and 5.57:1 light, 7.25:1 and
  9.17:1 dark; the thin momentary curve 3.03:1 light, 5.82:1 dark (3:1 is asked for lines). T30, T20 and EDT differ by mark
  and dash, not by colour alone. Text and signs use the colours measured for the Audio analyzer.
- R-26 PASS: every button acts or says why it cannot.
- R-27 PASS: covered: analysing, silence, no bang, a sample rate that is too low, one bad recording among good ones, noise that
  hides T30 or everything, an overloaded recording, every bang left out, a recording in progress and stopped, a sweep closed
  before its end, a silent microphone (not tried), a workspace saved and loaded.
- R-32 PASS: rows are chosen with Enter or Space; plots, the target list and the boxes have names.
- R-33 PASS with a note: new files written whole; changes to existing files made by small Node scripts of exact replacements
  that stop when a text is not found exactly once.
- R-35 PASS: ran it. See the tests below.
- R-36 PASS: Help says that the values were not compared with another program or a laboratory, that STI leaves out noise, and
  that the targets are those published in December 2026 (looked up: Spotify, Apple Podcasts, EBU R 128, ATSC A/85).
- R-39 PASS: the first lines of each window are the result.
- R-40 PASS: three claps 0.2 s; 20 bangs in third octaves 3.4 s, one bang at a time with the page alive; 10 minutes of stereo
  loudness 1.6 s in one go; a recording in progress five times a second, 38 ms each at most.

## Tests

- `node --test`: 474 pass, 0 fail (22 skipped, as before), 8 of them new. Filters inside class 1 of IEC 61260; T30 of calculated
  decays from 0.3 to 1.5 s within 4 % in every octave from 63 to 8000 Hz (mean of 24); C50, C80, D50 and STI against their
  formulas; the meter against the file analyzer, which passes the signals of EBU Tech 3341 and 3342.
- Desktop test copy with a simulated microphone that hears a room of 1.33 s, muted: OpenSig played and recorded the sweep by
  itself and measured 1.35 s. The loudness meter on a live input.
- Browser: choosing bangs and bands, leaving one out, third octaves, volume, Excel (caught), Open as signal and measuring that
  signal again (same values), Bring to target (−15.50 LUFS and −1.00 dBTP, as announced), F1, dark mode, German, Indonesian.
- Not tested: a real room, loudspeaker and microphone; the Mac app, Firefox and Safari; Chinese only by the table tests.

## Problems found while testing, all fixed

- The first filters let 12 dB of the next octave through, where 17.5 dB are asked for: replaced by Butterworth band-passes.
- An overloaded recording was called "Clear decays": only equal samples in a row were looked for.
- The meter said "Live" after the recording had stopped.
- Legends had the light colours in dark mode after loading a workspace, in Noise analysis too.
- The table per band had to be scrolled sideways at the usual window size; the loudspeaker advice was shown for bangs too.

## Block 2: Purpose-Gate

- R-01, R-04, R-06 to R-10, R-12 to R-14, R-19, R-22 PASS: no decoration; each plot shows where a value comes from.

## Block 3: Quality Locks

- PASS: same buttons, tables and type as the windows beside it.
