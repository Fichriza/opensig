/* OpenSig report writers: one document as a Word file (.docx) and as a page to print or save as PDF. No page elements
   are used, so test/report.test.js runs them in Node. The report itself is put together by report.js.
   doc: { title, lang ('en', 'id', 'zh', 'de'), meta: [[name, value]…] (the table under the title), words: {table,
   figure, page, of} (in the report's language), blocks: […] }. Blocks:
   { h: 1 | 2, text }                                            a heading (numbered here: 1, 1.1 …)
   { p: text, note?: true }                                      a paragraph (note: smaller)
   { list: [text…] }                                             a bulleted list
   { table: { head: […], rows: [[…]…], align: 'lrr…', widths: [relative…] }, caption }
   { fig: [{ png: Uint8Array, w, h (CSS pixels), alt, label? }…], cols, caption }   pictures, `cols` beside each other
   Tables have their caption above, figures below; both are numbered through the document. */
(function (root) {
  'use strict';
  const PAGE_MM = 210, MARGIN_MM = 22, TWIP = 56.6929, WIDTH = Math.round((PAGE_MM - 2 * MARGIN_MM) * TWIP); // text width in twips
  const WIDTH_PX = Math.floor((PAGE_MM - 2 * MARGIN_MM) / 25.4 * 96);                                        // the same in CSS pixels (627)
  const INK = '1B2230', MUTED = '5B6577', RULE = 'AEB6C2';
  const clean = t => String(t ?? '').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '');
  const esc = t => clean(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LANG = { en: 'en-GB', id: 'id-ID', zh: 'zh-CN', de: 'de-DE' };

  // the blocks with their numbers: headings "1", "1.1"; tables and figures "Table 1", "Figure 1"
  function numbered(doc) {
    const w = Object.assign({ table: 'Table', figure: 'Figure' }, doc.words); let a = 0, b = 0, t = 0, f = 0;
    return doc.blocks.map(x => x.h ? Object.assign({}, x, { no: x.h === 1 ? (b = 0, String(++a)) : `${a}.${++b}` })
      : x.table ? Object.assign({}, x, { no: `${w.table} ${++t}` }) : x.fig ? Object.assign({}, x, { no: `${w.figure} ${++f}` }) : x);
  }
  const KEEP = 18; // tables up to this many rows are not split over pages
  const shares = (n, widths) => { const w = Array.from({ length: n }, (_, i) => (widths && widths[i]) || 1), s = w.reduce((p, q) => p + q, 0); return w.map(x => x / s); };

  /* ---------- Word ---------- */
  const NS = 'http://schemas.openxmlformats.org', XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const run = (t, pr = '') => clean(t).split('\n').map((s, i) => `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ''}${i ? '<w:br/>' : ''}<w:t xml:space="preserve">${esc(s)}</w:t></w:r>`).join('');
  const para = (style, inner, pr = '') => `<w:p><w:pPr>${style ? `<w:pStyle w:val="${style}"/>` : ''}${pr}</w:pPr>${inner}</w:p>`;
  // a caption: "Table " and a field that Word counts itself, with the number as its result until then
  const caption = (style, no, text) => { const k = no.lastIndexOf(' '), word = no.slice(0, k), n = no.slice(k + 1), id = style === 'TableCaption' ? 'Table' : 'Figure';
    return para(style, run(word + ' ', '<w:b/>') + `<w:fldSimple w:instr=" SEQ ${id} \\* ARABIC "><w:r><w:rPr><w:b/></w:rPr><w:t>${n}</w:t></w:r></w:fldSimple>` + run((text ? '. ' : '') + (text || ''))); };
  const cellXml = (inner, w, extra = '') => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${extra}</w:tcPr>${inner}</w:tc>`;
  const rule = (side, size, color = RULE) => `<w:${side} w:val="single" w:sz="${size}" w:space="0" w:color="${color}"/>`;
  function tableXml(t) {
    const n = t.head.length, w = shares(n, t.widths).map(s => Math.floor(s * WIDTH)), right = i => (t.align || '')[i] === 'r';
    const cell = (v, i, head, keep) => cellXml(para(head ? 'TableHead' : 'TableText', run(v), (keep ? '<w:keepNext/>' : '') + (right(i) ? '<w:jc w:val="right"/>' : '')), w[i], head ? `<w:tcBorders>${rule('bottom', 6, INK)}</w:tcBorders><w:vAlign w:val="bottom"/>` : '');
    return `<w:tbl><w:tblPr><w:tblW w:w="${WIDTH}" w:type="dxa"/><w:tblBorders>${rule('top', 6, INK)}${rule('bottom', 6, INK)}${rule('insideH', 4)}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="60" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="0020" w:firstRow="1"/></w:tblPr>` +
      `<w:tblGrid>${w.map(x => `<w:gridCol w:w="${x}"/>`).join('')}</w:tblGrid><w:tr><w:trPr><w:cantSplit/><w:tblHeader/></w:trPr>${t.head.map((v, i) => cell(v, i, true)).join('')}</w:tr>` +
      t.rows.map((r, k) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${t.head.map((_, i) => cell(r[i], i, false, k < (t.rows.length <= KEEP ? t.rows.length - 1 : 3))).join('')}</w:tr>`).join('') + '</w:tbl>' + para('AfterTable', '');
  }
  // a picture at its size, or as wide as its place
  function pictureXml(p, id, maxPx) {
    const k = Math.min(1, maxPx / p.w), cx = Math.round(p.w * k * 9525), cy = Math.round(p.h * k * 9525), alt = esc(p.alt || '');
    return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Picture ${id}" descr="${alt}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>` +
      `<a:graphic><a:graphicData uri="${NS}/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="image${id}.png" descr="${alt}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rImg${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
      `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  }
  // the files of the .docx: [{name, data}] for FORMATS.zip
  function docxFiles(doc) {
    const images = [], body = [], lang = LANG[doc.lang] || LANG.en, words = Object.assign({ page: 'Page', of: 'of' }, doc.words);
    const pic = (p, maxPx) => { images.push(p.png); return pictureXml(p, images.length, maxPx); };
    body.push(para('Title', run(doc.title)));
    if ((doc.meta || []).length) {
      const w = [Math.round(WIDTH * 0.24), 0]; w[1] = WIDTH - w[0];
      body.push(`<w:tbl><w:tblPr><w:tblW w:w="${WIDTH}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="0080" w:firstColumn="1"/></w:tblPr><w:tblGrid>${w.map(x => `<w:gridCol w:w="${x}"/>`).join('')}</w:tblGrid>` +
        doc.meta.map(([k, v]) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${cellXml(para('TableText', run(k, `<w:color w:val="${MUTED}"/>`)), w[0])}${cellXml(para('TableText', run(v)), w[1])}</w:tr>`).join('') + '</w:tbl>', para('AfterTable', ''));
    }
    for (const b of numbered(doc)) {
      if (b.h) body.push(para('Heading' + b.h, run(`${b.no}\u2002${b.text}`)));
      else if (b.p != null) body.push(para(b.note ? 'Note' : 'BodyText', run(b.p)));
      else if (b.list) for (const t of b.list) body.push(para('ListBullet', run(t)));
      else if (b.table) body.push(caption('TableCaption', b.no, b.caption), tableXml(b.table));
      else if (b.fig) {
        const cols = Math.max(1, b.cols || 1);
        if (cols === 1) for (const p of b.fig) body.push(para('Figure', pic(p, WIDTH_PX)));
        else {
          const w = Math.floor(WIDTH / cols), px = Math.floor(WIDTH_PX / cols) - 8, rows = [];
          for (let i = 0; i < b.fig.length; i += cols) rows.push(`<w:tr><w:trPr><w:cantSplit/></w:trPr>${Array.from({ length: cols }, (_, k) => { const p = b.fig[i + k]; return cellXml(p ? para('Figure', pic(p, px)) + (p.label ? para('FigureLabel', run(p.label)) : '') : para('Figure', ''), w); }).join('')}</w:tr>`);
          body.push(`<w:tbl><w:tblPr><w:tblW w:w="${w * cols}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${`<w:gridCol w:w="${w}"/>`.repeat(cols)}</w:tblGrid>${rows.join('')}</w:tbl>`);
        }
        body.push(caption('FigureCaption', b.no, b.caption));
      }
    }
    const ns = `xmlns:w="${NS}/wordprocessingml/2006/main" xmlns:r="${NS}/officeDocument/2006/relationships" xmlns:wp="${NS}/drawingml/2006/wordprocessingDrawing" xmlns:a="${NS}/drawingml/2006/main" xmlns:pic="${NS}/drawingml/2006/picture"`;
    const m = Math.round(MARGIN_MM * TWIP), field = f => `<w:fldSimple w:instr=" ${f} "><w:r><w:t>1</w:t></w:r></w:fldSimple>`;
    const document = `${XML}<w:document ${ns}><w:body>${body.join('')}<w:sectPr><w:footerReference w:type="default" r:id="rFooter"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="${m}" w:right="${m}" w:bottom="${m}" w:left="${m}" w:header="708" w:footer="600" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const footer = `${XML}<w:ftr ${ns}>${para('Footer', run(doc.title) + '<w:r><w:tab/></w:r>' + run(words.page + ' ') + field('PAGE') + run(` ${words.of} `) + field('NUMPAGES'))}</w:ftr>`;
    // styles: Word's own names, so the navigation pane, a table of contents and the user's own template work with them
    const fonts = '<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Microsoft YaHei" w:cs="Calibri"/>';
    const st = (id, name, base, p, r, more = '') => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/>${base ? `<w:basedOn w:val="${base}"/>` : ''}${more}<w:pPr>${p}</w:pPr><w:rPr>${r}</w:rPr></w:style>`;
    const sz = n => `<w:sz w:val="${n}"/><w:szCs w:val="${n}"/>`, col = c => `<w:color w:val="${c}"/>`, sp = (b, a, l = 259) => `<w:spacing w:before="${b}" w:after="${a}" w:line="${l}" w:lineRule="auto"/>`;
    const styles = `${XML}<w:styles xmlns:w="${NS}/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr>${fonts}${col(INK)}${sz(21)}<w:lang w:val="${lang}" w:eastAsia="${lang === 'zh-CN' ? 'zh-CN' : 'en-US'}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr>${sp(0, 0)}</w:pPr></w:pPrDefault></w:docDefaults>` +
      `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:uiPriority w:val="99"/><w:semiHidden/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>` +
      st('Title', 'Title', 'Normal', `<w:pBdr>${rule('bottom', 8, INK).replace('w:space="0"', 'w:space="6"')}</w:pBdr>${sp(0, 200, 240)}`, `<w:b/>${sz(40)}`, '<w:next w:val="BodyText"/><w:qFormat/>') +
      st('Heading1', 'heading 1', 'Normal', `<w:keepNext/><w:keepLines/>${sp(360, 100, 240)}<w:outlineLvl w:val="0"/>`, `<w:b/>${sz(30)}`, '<w:next w:val="BodyText"/><w:qFormat/>') +
      st('Heading2', 'heading 2', 'Normal', `<w:keepNext/><w:keepLines/>${sp(240, 80, 240)}<w:outlineLvl w:val="1"/>`, `<w:b/>${sz(24)}`, '<w:next w:val="BodyText"/><w:qFormat/>') +
      st('BodyText', 'Body Text', 'Normal', sp(0, 120), '', '<w:qFormat/>') + st('Note', 'Note', 'BodyText', sp(0, 120, 240), `${col(MUTED)}${sz(18)}`) +
      st('ListBullet', 'List Bullet', 'BodyText', `<w:numPr><w:numId w:val="1"/></w:numPr>${sp(0, 40)}`, '') +
      st('TableText', 'Table Text', 'Normal', sp(30, 30, 240), sz(18)) + st('TableHead', 'Table Head', 'TableText', '<w:keepNext/>', '<w:b/>') + st('AfterTable', 'After Table', 'Normal', sp(0, 0, 200), sz(12)) +
      st('Caption', 'caption', 'Normal', sp(120, 80, 240), sz(18), '<w:next w:val="BodyText"/><w:qFormat/>') + st('TableCaption', 'Table Caption', 'Caption', `<w:keepNext/>${sp(160, 60, 240)}`, '') + st('FigureCaption', 'Figure Caption', 'Caption', sp(60, 200, 240), '') +
      st('Figure', 'Figure', 'Normal', `<w:keepNext/>${sp(60, 0, 240)}`, '') + st('FigureLabel', 'Figure Label', 'Normal', `<w:keepNext/>${sp(0, 80, 240)}`, sz(18)) +
      st('Footer', 'footer', 'Normal', `<w:tabs><w:tab w:val="right" w:pos="${WIDTH}"/></w:tabs>`, `${col(MUTED)}${sz(17)}`) + '</w:styles>';
    const numbering = `${XML}<w:numbering xmlns:w="${NS}/wordprocessingml/2006/main"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="340" w:hanging="227"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`;
    const T = 'application/vnd.openxmlformats-officedocument.wordprocessingml.', REL = `${NS}/officeDocument/2006/relationships`, rel = (id, type, target) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${target}"/>`;
    const now = new Date(doc.date || Date.now()).toISOString().slice(0, 19) + 'Z';
    return [
      { name: '[Content_Types].xml', data: `${XML}<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>` +
        ['document.main', 'styles', 'numbering', 'footer', 'settings'].map((k, i) => `<Override PartName="/word/${['document', 'styles', 'numbering', 'footer1', 'settings'][i]}.xml" ContentType="${T}${k}+xml"/>`).join('') + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>' },
      { name: '_rels/.rels', data: `${XML}<Relationships xmlns="${NS}/package/2006/relationships">${rel('rId1', 'officeDocument', 'word/document.xml')}<Relationship Id="rId2" Type="${NS}/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>` },
      { name: 'docProps/core.xml', data: `${XML}<cp:coreProperties xmlns:cp="${NS}/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${esc(doc.title)}</dc:title><dc:creator>${esc(doc.author || '')}</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>` },
      { name: 'word/document.xml', data: document }, { name: 'word/styles.xml', data: styles }, { name: 'word/numbering.xml', data: numbering }, { name: 'word/footer1.xml', data: footer },
      { name: 'word/settings.xml', data: `${XML}<w:settings xmlns:w="${NS}/wordprocessingml/2006/main"><w:defaultTabStop w:val="720"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>` },
      { name: 'word/_rels/document.xml.rels', data: `${XML}<Relationships xmlns="${NS}/package/2006/relationships">${rel('rStyles', 'styles', 'styles.xml')}${rel('rNum', 'numbering', 'numbering.xml')}${rel('rFooter', 'footer', 'footer1.xml')}${rel('rSet', 'settings', 'settings.xml')}${images.map((_, i) => rel(`rImg${i + 1}`, 'image', `media/image${i + 1}.png`)).join('')}</Relationships>` },
      ...images.map((data, i) => ({ name: `word/media/image${i + 1}.png`, data }))];
  }
  const docx = (doc, zip) => new Blob([zip(docxFiles(doc))], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });

  /* ---------- the page to print ---------- */
  // src(picture) → an address for its <img>
  function html(doc, src) {
    const img = p => `<img src="${esc(src(p))}" alt="${esc(p.alt || '')}" style="width:${p.w}px">`, br = t => esc(t).replace(/\n/g, '<br>');
    const cap = (b, tag) => `<${tag}><b>${esc(b.no)}</b>${b.caption ? '. ' + esc(b.caption) : ''}</${tag}>`;
    return `<h1 class="rep-title">${esc(doc.title)}</h1>` + ((doc.meta || []).length ? `<table class="rep-meta">${doc.meta.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${br(v)}</td></tr>`).join('')}</table>` : '') +
      numbered(doc).map(b => {
        if (b.h) return `<h${b.h + 1}>${b.no}\u2002${esc(b.text)}</h${b.h + 1}>`;
        if (b.p != null) return `<p${b.note ? ' class="rep-note"' : ''}>${br(b.p)}</p>`;
        if (b.list) return `<ul>${b.list.map(t => `<li>${br(t)}</li>`).join('')}</ul>`;
        if (b.table) {
          const t = b.table, w = shares(t.head.length, t.widths), cls = i => (t.align || '')[i] === 'r' ? ' class="r"' : '';
          return `<table class="rep-table${t.rows.length <= KEEP ? ' rep-keep' : ''}">${cap(b, 'caption')}<colgroup>${w.map(x => `<col style="width:${(100 * x).toFixed(2)}%">`).join('')}</colgroup><thead><tr>${t.head.map((v, i) => `<th scope="col"${cls(i)}>${br(v)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${t.head.map((_, i) => `<td${cls(i)}>${br(r[i])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
        }
        if (b.fig) return `<figure><div class="rep-grid" style="grid-template-columns:repeat(${Math.max(1, b.cols || 1)},1fr)">${b.fig.map(p => `<div>${img(p)}${p.label ? `<p>${esc(p.label)}</p>` : ''}</div>`).join('')}</div>${cap(b, 'figcaption')}</figure>`;
        return '';
      }).join('\n');
  }

  const REPORTDOC = { docx, docxFiles, html, numbered, WIDTH_PX };
  if (typeof module !== 'undefined' && module.exports) module.exports = REPORTDOC; else root.REPORTDOC = REPORTDOC;
})(typeof window !== 'undefined' ? window : globalThis);
