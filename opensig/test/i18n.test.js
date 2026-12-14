'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..'), langDir = path.join(root, 'js', 'lang');
require('../js/i18n.js');
const I18N = globalThis.I18N;
const files = fs.readdirSync(langDir).filter(f => f.endsWith('.js'));
files.forEach(f => require(path.join(langDir, f)));
const { extract } = require('./i18n-extract.js');

// every line of every table: [file, key, id, zh, de]; composed: the keys under a note "# put together at run time …"
const composed = new Set();
const rows = files.flatMap(f => {
  const body = fs.readFileSync(path.join(langDir, f), 'utf8').match(/String\.raw`([\s\S]*?)`\);/g) || [];
  let joined = false;
  // one pass, so that a note applies to the rows under it up to the next note
  return body.flatMap(b => b.split(/\r?\n/).slice(1, -1).flatMap(l => {
    if (l.startsWith('#')) { joined = /^# put together at run time/.test(l); return []; }
    if (l.trim() === '') return [];
    const r = [f, ...l.split('¦').map(s => s.trim())]; if (joined) composed.add(r[1]); return [r];
  }));
});
const holes = s => (s.match(/\{\d+\}/g) || []).sort();

test('the language tables: four columns, every language filled, placeholders of the English only', () => {
  assert.ok(rows.length > 2000, `${rows.length} rows`);
  for (const [f, key, ...tr] of rows) {
    assert.equal(tr.length, 3, `${f}: "${key}" has ${tr.length + 1} columns`);
    tr.forEach((t, k) => {
      assert.ok(t.length > 0, `${f}: "${key}" has no ${['Indonesian', 'Chinese', 'German'][k]}`);
      for (const p of holes(t)) assert.ok(holes(key).includes(p), `${f}: "${key}" → "${t}" uses ${p}`);
      assert.doesNotMatch(t, /—/, `${f}: em dash in "${t}"`);
    });
  }
});

test('a text written twice in the tables has the same translations both times', () => {
  const seen = new Map(), clash = [];
  for (const [f, key, ...tr] of rows) {
    const o = seen.get(key);
    if (o && o.tr !== tr.join('¦')) clash.push(`${key} (${o.f}, ${f})`); else if (!o) seen.set(key, { f, tr: tr.join('¦') });
  }
  assert.deepEqual(clash, []);
});

test('every English text of the tables is in the code (no typing errors in the keys)', () => {
  const src = fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(root, 'js', f), 'utf8')).join('\n')
    + fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const generic = new Set(['{0} ({1})', ...composed]);
  assert.ok(composed.size >= 8, `${composed.size} texts put together at run time`);
  // a part as the code writes it: with \n, \' and \\ escaped, or joined to the next piece of code by " – "
  const inCode = part => [part, part.replace(/\n/g, '\\n'), part.replace(/'/g, "\\'"), part.replace(/\\/g, '\\\\')].some(p => src.includes(p))
    || (part.includes(' – ') && part.split(' – ').every(p => p.trim().length < 3 || inCode(p.trim())));
  const missing = rows.filter(([, key]) => !generic.has(key)).filter(([, key]) => key.split(/\{\d+\}/).map(s => s.replace(/\\n/g, '\n').trim()).filter(s => s.length >= 3)
    .some(part => !inCode(part))).map(([f, key]) => `${f}: ${key}`);
  assert.deepEqual(missing, []);
});

// the rest are texts that are never shown in the page: HTTP API and MCP answers, batch-file lines, formulas, CSV headers
test('most interface texts of the code have a translation', () => {
  const found = [...extract(root).keys()].filter(s => s.length <= 400);
  const done = found.filter(s => I18N.has(s) || ['id', 'zh', 'de'].every(l => I18N.translate(s.replace(/\{\d+\}/g, '7'), l) !== s.replace(/\{\d+\}/g, '7')));
  const share = done.length / found.length;
  assert.ok(share > 0.8, `${done.length} of ${found.length} (${(share * 100).toFixed(1)} %)`);
});

test('translating: exact texts, patterns, parts, spaces kept, English and unknown texts as they are', () => {
  assert.equal(I18N.translate('Open signal…', 'de'), 'Signal öffnen…');
  assert.equal(I18N.translate('Open signal…', 'zh'), '打开信号…');
  assert.equal(I18N.translate('Open signal…', 'id'), 'Buka sinyal…');
  assert.equal(I18N.translate('Open signal…', 'en'), 'Open signal…');
  assert.equal(I18N.translate('  File ', 'de'), '  Datei ');
  assert.equal(I18N.translate('Imported 4 column(s), 11048931 rows at 1000 Hz', 'id'), '4 kolom diimpor, 11048931 baris pada 1000 Hz');
  // the generic "{0} ({1})" only when a part is known: a file name stays as it is
  assert.equal(I18N.translate('Spectrogram (Ctrl+G)', 'de'), 'Spektrogramm (Ctrl+G)');
  assert.equal(I18N.translate('Mode shape (FDD)', 'zh'), '振型（FDD）');
  assert.equal(I18N.translate('run 1 (copy 2).csv', 'zh'), 'run 1 (copy 2).csv');
  // pieces joined by " · ", each by itself; an unknown piece stays as it is, and a text of unknown pieces too
  assert.equal(I18N.translate('Mode 2 of 4 · damping 1.53 % · Mode shape at 3.17383 Hz · phase 30°', 'de'), 'Mode 2 von 4 · Dämpfung 1.53 % · Eigenform bei 3.17383 Hz · Phase 30°');
  assert.equal(I18N.translate('Mode shape at 3 Hz · deck west.csv', 'id'), 'Bentuk mode pada 3 Hz · deck west.csv');
  assert.equal(I18N.translate('deck west · run 2', 'zh'), 'deck west · run 2');
  // a part translated by a pattern of its own, and the most specific pattern first
  assert.equal(I18N.translate('● Recording… Mode shape at 3 Hz · sweeping', 'zh'), '● 正在录制… 3 Hz 处的振型 · 频率扫描中');
  assert.equal(I18N.translate('Model mode 3 at 4.5 Hz', 'de'), 'Modellmode 3 bei 4.5 Hz');
  assert.equal(I18N.translate('Model mode 3', 'de'), 'Modellmode 3');
  // a translated text inside a pattern of its own: the summary of the Modes tab after the channels have changed
  assert.equal(I18N.translate('EFDD: 2 setups, 12 channels · 300 s at 100 Hz · Δf 0.0244 Hz (13 segments of 4096) · from 14/12/2026, 10:31:00 – press Identify modes to update', 'de'),
    'EFDD: 2 Setups, 12 Kanäle · 300 s bei 100 Hz · Δf 0.0244 Hz (13 Segmente zu 4096) · vom 14/12/2026, 10:31:00; zum Aktualisieren Moden bestimmen');
  assert.equal(I18N.translate('EFDD: 12 channels · 300 s at 100 Hz · Δf 0.0244 Hz (13 segments of 4096)', 'id'), 'EFDD: 12 kanal · 300 s pada 100 Hz · Δf 0.0244 Hz (13 segmen dari 4096)');
  // a text of lines, line by line (a tooltip)
  assert.equal(I18N.translate('Setup 1: 3.201 Hz, 1.30 %\nSetup 2: 3.204 Hz, 1.38 %\nspread: ±0.04 %', 'id'), 'Setup 1: 3.201 Hz, 1.30 %\nSetup 2: 3.204 Hz, 1.38 %\nsebaran: ±0.04 %');
  assert.equal(I18N.translate('Something OpenSig never says', 'de'), 'Something OpenSig never says');
  assert.equal(I18N.translate('12.5', 'de'), '12.5');
});

test('the language follows Windows or the browser when it is automatic', () => {
  const nav = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const as = langs => { Object.defineProperty(globalThis, 'navigator', { value: { languages: langs, language: langs[0] }, configurable: true }); return I18N.resolve('auto'); };
  try {
    assert.equal(as(['de-DE', 'en-US']), 'de');
    assert.equal(as(['id-ID']), 'id');
    assert.equal(as(['in']), 'id');
    assert.equal(as(['zh-TW']), 'zh');
    assert.equal(as(['fr-FR', 'de-CH']), 'de');
    assert.equal(as(['fr-FR']), 'en');
    assert.equal(I18N.resolve('zh'), 'zh');
  } finally { if (nav) Object.defineProperty(globalThis, 'navigator', nav); else delete globalThis.navigator; }
});
