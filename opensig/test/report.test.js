'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const zlib = require('node:zlib');
const RD = require('../js/reportdoc.js');

// a PNG of w × h grey pixels
function png(w, h) {
  const crc = b => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; } return ~c >>> 0; };
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(8 + d.length + 4); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), 8 + d.length); return o; };
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih[8] = 8;
  return new Uint8Array(Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(Buffer.alloc((w + 1) * h, 200))), chunk('IEND', Buffer.alloc(0))]));
}
// every tag closed in order, no bare & or <: well-formed
function wellFormed(xml, name) {
  const stack = []; let last = 0;
  for (const m of xml.matchAll(/<(\/?)([\w:]+)((?:\s+[\w:]+="[^"<]*")*)\s*(\/?)>|<\?xml[^>]*\?>/g)) {
    const text = xml.slice(last, m.index); assert.ok(!/[<>]|&(?!(?:amp|lt|gt|quot);)/.test(text), `${name}: "${text.slice(0, 60)}"`); last = m.index + m[0].length;
    if (!m[2]) continue;
    if (m[1]) assert.equal(stack.pop(), m[2], `${name}: </${m[2]}>`); else if (!m[4]) stack.push(m[2]);
  }
  assert.equal(xml.slice(last).trim(), '', `${name}: rest "${xml.slice(last, last + 60)}"`); assert.deepEqual(stack, [], name);
}
const doc = () => ({ title: 'Bridge <A> & "B"', lang: 'de', author: 'Me & you', date: 0, meta: [['Projekt', 'P & Q\nzweite Zeile'], ['Ort', '桥 √Hz σ²']], words: { table: 'Tabelle', figure: 'Abbildung', page: 'Seite', of: 'von' },
  blocks: [{ h: 1, text: 'Moden' }, { p: 'Text mit \u0007 Steuerzeichen, 1 < 2 & 3 > 2' }, { h: 2, text: 'Tabelle' }, { table: { head: ['Mode', 'f (Hz)'], rows: [[1, '3.199'], ['2', null]], align: 'lr', widths: [1, 3] }, caption: 'Moden & mehr' },
    { fig: [{ png: png(1200, 600), w: 600, h: 300, alt: 'a "plot"' }], cols: 1, caption: 'Eins' }, { h: 2, text: 'Formen' }, { h: 1, text: 'Seile' }, { list: ['a', 'b < c'] },
    { fig: [1, 2, 3].map(k => ({ png: png(300, 200), w: 300, h: 200, alt: 'm' + k, label: `Mode ${k}` })), cols: 2, caption: 'Formen' }, { p: 'Ende', note: true }] });

test('numbers: headings 1, 1.1, 1.2, 2; tables and figures through the document', () => {
  assert.deepEqual(RD.numbered(doc()).filter(b => b.no).map(b => b.no), ['1', '1.1', 'Tabelle 1', 'Abbildung 1', '1.2', '2', 'Abbildung 2']);
});

test('Word: well-formed parts, every relationship has its file, every picture its place and size', () => {
  const files = RD.docxFiles(doc()), get = n => files.find(f => f.name === n).data;
  for (const f of files) if (typeof f.data === 'string') wellFormed(f.data, f.name);
  const d = get('word/document.xml'), rels = get('word/_rels/document.xml.rels'), types = get('[Content_Types].xml');
  for (const [, t] of rels.matchAll(/Target="([^"]+)"/g)) assert.ok(files.some(f => f.name === 'word/' + t), t);
  for (const [, t] of types.matchAll(/PartName="\/([^"]+)"/g)) assert.ok(files.some(f => f.name === t), t);
  const used = [...d.matchAll(/r:embed="(\w+)"/g)].map(m => m[1]);
  assert.equal(used.length, 4); assert.equal(new Set(used).size, 4); used.forEach(id => assert.ok(rels.includes(`Id="${id}"`), id));
  assert.equal(new Set([...d.matchAll(/wp:docPr id="(\d+)"/g)].map(m => m[1])).size, 4);
  assert.ok(d.includes(`cx="${600 * 9525}" cy="${300 * 9525}"`)); // 600 px fit the page
  const small = +d.match(/<wp:extent cx="(\d+)" cy="(\d+)"\/><wp:docPr id="2"/)[1]; assert.ok(small <= RD.WIDTH_PX / 2 * 9525); // two beside each other: narrower
  const styles = get('word/styles.xml'); for (const [, s] of d.matchAll(/w:pStyle w:val="(\w+)"/g)) assert.ok(styles.includes(`w:styleId="${s}"`), s);
  assert.ok(d.includes('Bridge &lt;A&gt; &amp; &quot;B&quot;') && d.includes('Text mit  Steuerzeichen') && d.includes('<w:br/>'));
  // every row of a table has as many cells as its grid, and the widths add up to the page at most
  for (const [, t] of d.matchAll(/<w:tbl>([\s\S]*?)<\/w:tbl>/g)) { const n = (t.match(/<w:gridCol /g) || []).length, w = [...t.matchAll(/<w:gridCol w:w="(\d+)"/g)].reduce((s, m) => s + +m[1], 0); assert.ok(w <= 9412, String(w)); for (const [, r] of t.matchAll(/<w:tr>([\s\S]*?)<\/w:tr>/g)) assert.equal((r.match(/<w:tc>/g) || []).length, n); }
  assert.ok(styles.includes('w:val="de-DE"') && get('word/footer1.xml').includes('Seite'));
});

test('the page to print: the same numbers and texts, escaped', () => {
  const s = RD.html(doc(), p => 'blob:x' + p.w);
  assert.ok(s.includes('<b>Tabelle 1</b>. Moden &amp; mehr') && s.includes('<b>Abbildung 2</b>. Formen') && s.includes('1 &lt; 2 &amp; 3 &gt; 2') && !s.includes('<A>'));
  assert.equal((s.match(/<img /g) || []).length, 4); assert.ok(s.includes('alt="a &quot;plot&quot;"') && s.includes('zweite Zeile') && s.includes('<br>'));
  assert.ok(s.includes('<h2>1\u2002Moden</h2>') && s.includes('<h3>1.2\u2002Formen</h3>'));
});

// ---- the texts (js/report.js) ----
const fs = require('node:fs'), path = require('node:path'), js = path.join(__dirname, '..', 'js');
require('../js/i18n.js');
fs.readdirSync(path.join(js, 'lang')).filter(f => f.endsWith('.js')).forEach(f => require(path.join(js, 'lang', f)));
const I18N = globalThis.I18N;

test('every sentence of the report has its translations, with no hole left open', () => {
  const src = fs.readFileSync(path.join(js, 'report.js'), 'utf8'), texts = new Set();
  // T('…'), T(`… ${…} …`) and TN('… {0} …', name); the values become {0}, {1}, …
  for (const m of src.matchAll(/\bTN?\('((?:[^'\\]|\\.)*)'/g)) texts.add(m[1].replace(/\\'/g, "'"));
  for (const m of src.matchAll(/\bT\(`((?:[^`$]|\$\{(?:[^{}]|\{[^{}]*\})*\})*)`\)/g)) { let n = 0; texts.add(m[1].replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, () => `{${n++}}`)); }
  assert.ok(texts.size > 90, `${texts.size} texts`);
  const same = new Set(['Model (Hz)', 'Hz per {0}', 'Mode {0}: {1} Hz']), open = []; // same: the same words in Indonesian or German
  for (const t of texts) for (const lang of ['id', 'zh', 'de']) { // numbers in the holes, as in a report
    const s = t.replace(/\{(\d)\}/g, (_, k) => String(40 + +k)), r = I18N.translate(s, lang);
    if (/\{\d\}/.test(r) || lang === 'zh' && r === s || r === s && / .* .* /.test(s) && !same.has(t)) open.push(`${lang}: ${t}`);
  }
  assert.deepEqual(open, []);
});

test('I18N.as: a text in another language, and back again, also after an error', () => {
  const now = I18N.lang();
  assert.equal(I18N.as('de', () => I18N.t('Cable tension')), 'Seilkraft');
  assert.equal(I18N.as('id', () => I18N.t('Cable tension')), 'Gaya tarik kabel');
  assert.throws(() => I18N.as('zh', () => { throw new Error('x'); }));
  assert.equal(I18N.lang(), now); assert.equal(I18N.t('Cable tension'), 'Cable tension');
});
