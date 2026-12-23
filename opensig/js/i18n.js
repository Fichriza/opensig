/* OpenSig interface languages: English (the language of the code), Indonesian, Simplified Chinese and German.
   The code writes its interface in English. In another language this module translates what the page shows: text
   nodes and the title, aria-label and placeholder attributes, when they are added or changed (MutationObserver), by
   an exact match in the tables of js/lang/*.js, or by a pattern for a text with numbers or names in it ({0}, {1} …
   for the parts that vary). The page's data stays English: menu labels the code looks things up by, window titles,
   option values, settings, workspaces, the HTTP API and the MCP server. Not translated: the Help manual (English),
   window titles, and anything inside an element marked data-notr. Application settings ▸ Language; "Automatic"
   follows the language of Windows or the browser. */
(function (root) {
  'use strict';
  const LANGS = [['en', 'English'], ['id', 'Bahasa Indonesia'], ['zh', '简体中文'], ['de', 'Deutsch']];
  const COL = { id: 0, zh: 1, de: 2 };
  const exact = new Map();                 // English → [id, zh, de]
  const patterns = [], byPrefix = new Map(); // patterns: {re, order, out}; byPrefix: the first 3 letters → patterns
  let lang = 'en', observer = null;

  /* ---------- tables ---------- */
  // one text per line: English ¦ Indonesian ¦ Chinese ¦ German (spaces around ¦ do not count); \n is a line break,
  // an empty or missing column keeps the English; lines starting with # are notes
  const unesc = s => (s || '').trim().replace(/\\n/g, '\n');
  const quote = s => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  function compile(key) { // "Imported {0} rows" → /^Imported ([\s\S]*?) rows$/ with the placeholders' order
    const parts = key.split(/\{(\d+)\}/), order = [];
    let re = '^';
    parts.forEach((p, k) => { if (k % 2) { re += '([\\s\\S]*?)'; order.push(+p); } else re += quote(p.replace(/\{\{/g, '{').replace(/\}\}/g, '}')).replace(/[{}]/g, '\\$&'); });
    return { re: new RegExp(re + '$'), order, prefix: parts[0].replace(/\{\{/g, '{').slice(0, 3) };
  }
  function table(text) {
    for (const line of String(text).split(/\r?\n/)) {
      if (!line.trim() || line.startsWith('#')) continue;
      const c = line.split('¦'), key = unesc(c[0]), out = [unesc(c[1]), unesc(c[2]), unesc(c[3])];
      if (/\{\d+\}/.test(key)) {
        const p = Object.assign(compile(key), { key, out, fixed: key.replace(/\{\d+\}/g, '').length });
        patterns.push(p);
        const k = p.prefix.length === 3 ? p.prefix : '';
        if (!byPrefix.has(k)) byPrefix.set(k, []);
        byPrefix.get(k).push(p);
      } else exact.set(key.replace(/\{\{/g, '{').replace(/\}\}/g, '}'), out);
    }
    // the pattern with the most fixed text first: "Model mode {0} at {1} Hz" before "Model mode {0}"
    for (const list of byPrefix.values()) list.sort((a, b) => b.fixed - a.fixed);
  }

  /* ---------- one text ---------- */
  // the translation of a text without outer spaces, or null. A part of a pattern is translated as a text of its own
  // ("Line" in "Line copied"); a pattern of placeholders only, such as "{0} ({1})", counts only when one of its parts
  // was translated. A text of lines, or of pieces joined by " · ", that is not in the tables as a whole is translated
  // line by line and piece by piece.
  function find(core, col, depth) {
    const t = exact.get(core);
    if (t) return t[col] || null;
    if (depth > 3 || core.length < 2 || !/[A-Za-z]/.test(core)) return null;
    const cand = (byPrefix.get(core.slice(0, 3)) || []).concat(byPrefix.get('') || []);
    for (const p of cand) {
      const x = p.re.exec(core); if (!x || !p.out[col]) continue;
      let any = /[A-Za-zÀ-ɏ一-鿿]/.test(p.key.replace(/\{\d+\}/g, ''));
      const part = k => {
        const i = p.order.indexOf(+k), v = i < 0 ? '' : x[i + 1], m = /^(\s*)([\s\S]*?)(\s*)$/.exec(v), y = m[2] && find(m[2], col, depth + 1);
        if (y == null || y === false || y === '') return v;
        any = true; return m[1] + y + m[3];
      };
      const res = p.out[col].replace(/\{(\d+)\}/g, (_, k) => part(k));
      if (any) return res;
    }
    for (const sep of ['\n', ' · ']) {
      if (!core.includes(sep)) continue;
      let n = 0;
      const out = core.split(sep).map(piece => { const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(piece), y = m[2] && find(m[2], col, depth + 1); if (y) { n++; return m[1] + y + m[3]; } return piece; });
      if (n) return out.join(sep);
    }
    return null;
  }
  function translate(s, to = lang) {
    if (to === 'en' || typeof s !== 'string' || s.length < 2) return s;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), col = COL[to];
    if (col == null) return s;
    const y = find(m[2], col, 0);
    return y ? m[1] + y + m[3] : s;
  }
  const has = s => exact.has(s) || patterns.some(p => p.key === s);

  /* ---------- the page ---------- */
  const SKIP = 'script,style,textarea,code,pre,svg,math,[data-notr],.win-title,.hv-body,.hv-tree,.hv-title,.hv-crumb,.hv-list';
  const ATTRS = ['title', 'aria-label', 'placeholder'];
  const textSrc = new WeakMap(), attrSrc = new WeakMap(); // the English behind what is shown: [English, shown]
  function doText(n) {
    const p = n.parentElement; if (!p || p.closest(SKIP)) return;
    const cur = n.nodeValue, rec = textSrc.get(n), src = rec && rec[1] === cur ? rec[0] : cur, out = translate(src);
    if (out !== cur) n.nodeValue = out;
    if (rec || out !== src) textSrc.set(n, [src, out]);
  }
  function doAttr(el, a) {
    if (!el.hasAttribute(a) || el.closest(SKIP)) return;
    let recs = attrSrc.get(el); const cur = el.getAttribute(a), rec = recs && recs[a], src = rec && rec[1] === cur ? rec[0] : cur, out = translate(src);
    if (out !== cur) el.setAttribute(a, out);
    if (rec || out !== src) { if (!recs) attrSrc.set(el, recs = {}); recs[a] = [src, out]; }
  }
  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) { doText(node); return; }
    if (node.nodeType !== 1 || node.closest(SKIP)) return;
    const w = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
      { acceptNode: n => n.nodeType === 1 && n.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    for (let n = w.currentNode; n; n = w.nextNode()) { if (n.nodeType === 3) doText(n); else for (const a of ATTRS) if (n.hasAttribute(a)) doAttr(n, a); }
  }
  function watch() {
    if (observer || typeof MutationObserver === 'undefined') return;
    observer = new MutationObserver(list => {
      for (const m of list) {
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doAttr(m.target, m.attributeName);
        else m.addedNodes.forEach(walk);
      }
    });
    observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  /* ---------- the language ---------- */
  // "auto": the first language of Windows / the browser that OpenSig has (Chinese in any script: simplified)
  function resolve(code) {
    if (COL[code] != null || code === 'en') return code;
    for (const l of (typeof navigator !== 'undefined' && (navigator.languages || [navigator.language])) || []) {
      const b = String(l || '').toLowerCase().split('-')[0];
      if (b === 'en') return 'en';
      if (b === 'in' || b === 'id') return 'id';
      if (b === 'zh') return 'zh';
      if (b === 'de') return 'de';
    }
    return 'en';
  }
  function set(code) {
    lang = resolve(code);
    if (typeof document === 'undefined') return lang;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    if (lang !== 'en') watch();
    if (document.body) walk(document.body); // everything again from its English (back to English, too)
    const APP = root.APP; // the windows draw their canvas texts again (Geometry: Deflection, order)
    if (APP && APP.S && APP.S.wins) for (const w of APP.S.wins.values()) APP.requestRender(w);
    if (typeof window !== 'undefined' && typeof CustomEvent === 'function') window.dispatchEvent(new CustomEvent('opensig-language', { detail: lang }));
    return lang;
  }
  // fn() with the texts of t() in another language (the report's); the page itself stays as it is
  function as(code, fn) { const now = lang; lang = resolve(code); try { return fn(); } finally { lang = now; } }
  const saved = () => { try { return (JSON.parse(localStorage.getItem('opensig.settings') || 'null') || {}).language || 'auto'; } catch (e) { return 'auto'; } };

  root.I18N = { LANGS, table, t: s => translate(s), translate, as, has, set, lang: () => lang, resolve, saved, walk, count: () => ({ exact: exact.size, patterns: patterns.length }) };
  if (typeof document !== 'undefined') {
    const start = () => set(saved());
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  }
})(typeof window !== 'undefined' ? window : globalThis);
