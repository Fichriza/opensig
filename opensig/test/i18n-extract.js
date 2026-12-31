/* The interface texts of OpenSig's code, for the translations in js/lang/: every string and template literal of the
   page's scripts (and the text of index.html) that reads like something shown to a person. A template literal
   becomes a pattern with {0}, {1} … for its ${…} parts. Used by test/i18n.test.js (coverage) and from the command
   line: node test/i18n-extract.js [--missing] lists the texts (or those without a translation) as JSON. */
'use strict';
const fs = require('fs'), path = require('path');

// the string and template literals of a script, with a regular expression literal told apart from a division
function literals(src) {
  const out = [], n = src.length, kw = /^(return|typeof|case|do|else|in|of|new|delete|void|throw|yield|await)$/;
  let i = 0, prev = '';  // the last significant token, for regex-or-division
  const regexAllowed = () => !prev || /[(,=:[!&|?{};+\-*%<>~^]$/.test(prev) || kw.test(prev);
  function template() { // from after the opening backtick; returns {parts, exprs}
    const parts = [''], exprs = [];
    while (i < n) {
      const c = src[i];
      if (c === '\\') { const e = src[i + 1]; parts[parts.length - 1] += e === 'n' ? '\n' : e === 't' ? '\t' : e; i += 2; continue; }
      if (c === '`') { i++; return { parts, exprs }; }
      if (c === '$' && src[i + 1] === '{') {
        i += 2; const start = i; let depth = 1;
        while (i < n && depth) { // the expression: nested strings and templates skipped
          const d = src[i];
          if (d === "'" || d === '"') { quoted(d); continue; }
          if (d === '`') { i++; const t = template(); out.push(t); continue; }
          if (d === '{') depth++; else if (d === '}') depth--;
          i++;
        }
        exprs.push(src.slice(start, i - 1)); parts.push('');
        continue;
      }
      parts[parts.length - 1] += c; i++;
    }
    return { parts, exprs };
  }
  function quoted(q) { // from the opening quote; returns the text
    let s = ''; i++;
    while (i < n && src[i] !== q) {
      if (src[i] === '\\') { const e = src[i + 1]; s += e === 'n' ? '\n' : e === 't' ? '\t' : e === 'u' ? String.fromCharCode(parseInt(src.substr(i + 2, 4), 16)) : e; i += e === 'u' ? 6 : 2; continue; }
      s += src[i++];
    }
    i++; return s;
  }
  while (i < n) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i + 2); i = i < 0 ? n : i + 2; continue; }
    if (c === "'" || c === '"') { out.push({ parts: [quoted(c)], exprs: [] }); prev = 'str'; continue; }
    if (c === '`') { i++; out.push(template()); prev = 'str'; continue; }
    if (c === '/' && regexAllowed()) { // a regular expression literal
      i++; let cls = false;
      while (i < n) { const d = src[i]; if (d === '\\') { i += 2; continue; } if (d === '[') cls = true; else if (d === ']') cls = false; else if (d === '/' && !cls) break; else if (d === '\n') break; i++; }
      i++; while (/[a-z]/i.test(src[i] || '')) i++;
      prev = 're'; continue;
    }
    if (/\s/.test(c)) { i++; continue; }
    if (/[A-Za-z_$0-9]/.test(c)) { let j = i; while (j < n && /[A-Za-z_$0-9.]/.test(src[j])) j++; prev = src.slice(i, j); i = j; continue; }
    prev = c; i++;
  }
  return out;
}

// does a text read like something shown to a person (rather than code, CSS, a key or a file name)?
function isText(s) {
  const t = s.trim();
  if (t.length < 2 || !/[A-Za-z]{2}/.test(t)) return false;
  if (/^[a-z][A-Za-z0-9_$]*$/.test(t) || /^[a-z0-9]+(-[a-z0-9]+)+$/.test(t) || /^[A-Z0-9_]+$/.test(t)) return false; // identifiers, css classes, constants
  if (/^[.#[]|^<|=>|\bfunction\b|\bconst\b|\bvar\b|^\w+:\/\/|^data:|\d+px|rgba?\(|^#[0-9a-f]{3,8}$|^\*\.|^\.[a-z0-9]+$/i.test(t)) return false;
  if (!/\s/.test(t) && /[/\\:=;_]/.test(t)) return false;             // paths, mime types, keys
  if (/^[a-z]+(\s[a-z]+)?$/.test(t) && t.length < 5) return false;     // short lowercase words: units, keywords
  if (/^(sans-serif|serif|monospace|bold|italic|normal|middle|top|left|right|center|round|butt|square|evenodd|anonymous|use-credentials|use strict)$/.test(t)) return false;
  if (/^--|^\(prefers-|^[a-z0-9 .\-[\]=_#>:()]+$/.test(t) && /[-.[]/.test(t)) return false;                   // css variables, classes, selectors
  if (/^[A-Z][a-z]+[A-Z][A-Za-z]*$/.test(t) && !/\s/.test(t)) return false;                                  // key and event names (ArrowLeft, DOMContentLoaded)
  if (/^(Ctrl|Alt|Shift|Cmd)(\+\S+)*$|^F\d+$|^\d+ Hz$/.test(t)) return false;                              // keys, sample rates
  return true;
}
// a template literal as a pattern: its fixed parts with {0}, {1} … for the expressions (null when nothing is fixed)
function pattern(t) {
  if (!t.exprs.length) return t.parts[0];
  const fixed = t.parts.join('');
  if (!/[A-Za-z]{3}/.test(fixed)) return null;
  return t.parts.map((p, k) => p.replace(/[{}]/g, m => m + m) + (k < t.exprs.length ? `{${k}}` : '')).join('');
}
// the texts between the tags of an HTML text
const htmlTexts = s => s.split(/<[^>]*>/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean);

// files whose texts are not interface texts: math, file formats, the Help manual (stays English), the MCP tools
const SKIP = new Set(['helpdata.js', 'texmath.js', 'dsp.js', 'expr.js', 'formats.js', 'geomath.js', 'femodes.js', 'cablemath.js', 'ssi.js', 'trackmath.js', 'noisemath.js', 'flac.js', 'audiomath.js', 'roommath.js', 'crossmath.js', 'fatiguemath.js', 'mcpcore.js', 'reportdoc.js', 'io.js', 'version.js', 'logos.js', 'ops.js', 'ops2.js', 'i18n.js']);
function extract(root) {
  const js = path.join(root, 'js'), found = new Map(); // text → [files]
  const add = (s, f) => { if (!found.has(s)) found.set(s, []); if (!found.get(s).includes(f)) found.get(s).push(f); };
  for (const f of fs.readdirSync(js).filter(f => f.endsWith('.js') && !SKIP.has(f))) {
    for (const t of literals(fs.readFileSync(path.join(js, f), 'utf8'))) {
      const p = pattern(t); if (p == null) continue;
      const items = /<[a-z][^>]*>/i.test(p) ? htmlTexts(p) : [p];
      for (const s of items) { const x = s.replace(/\s+$/, '').replace(/^\s+/, ''); if (isText(x.replace(/\{\d+\}/g, ''))) add(x, f); }
    }
  }
  for (const s of htmlTexts(fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, ''))) if (isText(s)) add(s, 'index.html');
  return found;
}

module.exports = { literals, isText, pattern, extract };
if (require.main === module) {
  const root = path.join(__dirname, '..'), found = extract(root);
  let list = [...found.keys()];
  if (process.argv.includes('--missing')) {
    global.window = global; require(path.join(root, 'js', 'i18n.js'));
    fs.readdirSync(path.join(root, 'js', 'lang')).forEach(f => require(path.join(root, 'js', 'lang', f)));
    list = list.filter(s => !global.I18N.has(s));
  }
  process.stdout.write(JSON.stringify(process.argv.includes('--files') ? list.map(s => [s, found.get(s).join(' ')]) : list, null, 1) + '\n');
}
