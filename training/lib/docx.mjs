// Build a valid .docx from the shared block model (see pdf.mjs parse/markdown).
import {createZip, escapeXml} from './zip.mjs';

const w = (name, attrs = '', body = '') => `<w:${name}${attrs ? ' ' + attrs : ''}>${body}</w:${name}>`;

function runs(text) {
  const out = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) out.push(escapeXml(text.slice(last, match.index)));
    const token = match[0];
    if (token.startsWith('**')) out.push(w('r', '', w('rPr', '', w('b')) + w('t', ' xml:space="preserve"', escapeXml(token.slice(2, -2)))));
    else if (token.startsWith('`')) out.push(w('r', '', w('rPr', '', w('rFonts', ' w:ascii="Consolas" w:hAnsi="Consolas"')) + w('t', ' xml:space="preserve"', escapeXml(token.slice(1, -1)))));
    else out.push(w('r', '', w('rPr', '', w('i')) + w('t', ' xml:space="preserve"', escapeXml(token.slice(1, -1)))));
    last = match.index + token.length;
  }
  if (last < text.length) out.push(w('r', '', w('t', ' xml:space="preserve"', escapeXml(text.slice(last)))));
  return out.join('');
}

const para = (text, style = 'Normal', extra = '') => w('p', '', w('pPr', '', (style ? w('pStyle', ` w:val="${style}"`) : '') + extra) + runs(text));

function tableXml(rows) {
  const cols = Math.max(...rows.map(row => row.length));
  const width = Math.floor(9360 / cols);
  const border = ' w:val="single" w:sz="4" w:space="0" w:color="B9C3BE"';
  const cell = (content, header) => w('tc', '', w('tcPr', '', w('tcW', ` w:w="${width}" w:type="dxa"`) + w('tcBorders', '', w('top', border) + w('left', border) + w('bottom', border) + w('right', border))) +
    w('p', '', w('pPr', '', w('pStyle', ` w:val="${header ? 'TableHead' : 'TableText'}"`)) + runs(String(content ?? ''))));
  const row = (cells, header) => w('tr', '', cells.map(c => cell(c, header)).join(''));
  return w('tbl', '', w('tblPr', '', w('tblW', ' w:w="0" w:type="auto"')) + rows.map((cells, index) => row(cells, index === 0)).join(''));
}

const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Avenir" w:hAnsi="Avenir" w:cs="Avenir"/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr></w:rPrDefault>
<w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:spacing w:after="140"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:rPr><w:sz w:val="56"/><w:b/><w:color w:val="1C2831"/></w:rPr><w:pPr><w:spacing w:after="240"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:basedOn w:val="Normal"/><w:rPr><w:sz w:val="28"/><w:color w:val="5B6A70"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:rPr><w:sz w:val="36"/><w:b/><w:color w:val="1C2831"/></w:rPr><w:pPr><w:pageBreakBefore/><w:spacing w:before="240" w:after="200"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:rPr><w:sz w:val="28"/><w:b/><w:color w:val="1C2831"/></w:rPr><w:pPr><w:spacing w:before="260" w:after="100"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:rPr><w:sz w:val="22"/><w:b/><w:color w:val="5B7A0B"/></w:rPr><w:pPr><w:spacing w:before="180" w:after="80"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Bullet"><w:name w:val="List Bullet"/><w:basedOn w:val="Normal"/><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr><w:spacing w:after="60"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Numbered"><w:name w:val="List Number"/><w:basedOn w:val="Normal"/><w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="2"/></w:numPr><w:spacing w:after="60"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Code"><w:name w:val="Code"/><w:basedOn w:val="Normal"/><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="16"/></w:rPr><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="F2F5EC"/><w:spacing w:after="40"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Note"><w:name w:val="Note"/><w:basedOn w:val="Normal"/><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="F2F5EC"/><w:border w:left w:val="single" w:sz="18" w:space="6" w:color="A2C617"/><w:spacing w:before="80" w:after="160"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="TableHead"><w:name w:val="Table Head"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:sz w:val="17"/></w:rPr><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="E9F1D5"/><w:spacing w:after="20"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="TableText"><w:name w:val="Table Text"/><w:basedOn w:val="Normal"/><w:rPr><w:sz w:val="17"/></w:rPr><w:pPr><w:spacing w:after="20"/></w:pPr></w:style>
</w:styles>`;

export function buildDocx(meta, blocks) {
  const body = [];
  body.push(para(meta.title, 'Title'));
  if (meta.subtitle) body.push(para(meta.subtitle, 'Subtitle'));
  body.push(para(`Document ${meta.docId} · REV${meta.revision} · ${meta.date}`, 'Subtitle'));
  if (meta.controlTable) body.push(tableXml(meta.controlTable));
  for (const block of blocks) {
    if (block.type === 'h1') body.push(para(block.text, 'Heading1'));
    else if (block.type === 'h2') body.push(para(block.text, 'Heading2'));
    else if (block.type === 'h3') body.push(para(block.text, 'Heading3'));
    else if (block.type === 'p') body.push(para(block.text));
    else if (block.type === 'bullet') body.push(para(block.text, 'Bullet'));
    else if (block.type === 'numbered') body.push(para(block.text, 'Numbered'));
    else if (block.type === 'note') body.push(para(block.text, 'Note'));
    else if (block.type === 'code') for (const line of block.text.split('\n')) body.push(para(line || ' ', 'Code'));
    else if (block.type === 'table') body.push(tableXml(block.rows));
    else if (block.type === 'pagebreak') body.push(w('p', '', w('r', '', w('br', ' w:type="page"'))));
  }
  const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body.join('')}
<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1247" w:right="1134" w:bottom="1247" w:left="1134" w:header="709" w:footer="709"/></w:sectPr></w:body></w:document>`;

  const numbering = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:abstractNum w:abstractNumId="1"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="420" w:hanging="240"/></w:pPr></w:lvl></w:abstractNum>
<w:abstractNum w:abstractNumId="2"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="420" w:hanging="300"/></w:pPr></w:lvl></w:abstractNum>
<w:num w:numId="1"><w:abstractNumId w:val="1"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="2"/></w:num></w:numbering>`;

  const files = [
    {name: '[Content_Types].xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>
</Types>`},
    {name: '_rels/.rels', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`},
    {name: 'word/_rels/document.xml.rels', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>`},
    {name: 'word/styles.xml', data: styles},
    {name: 'word/numbering.xml', data: numbering},
    {name: 'word/document.xml', data: document}
  ];
  return createZip(files);
}
