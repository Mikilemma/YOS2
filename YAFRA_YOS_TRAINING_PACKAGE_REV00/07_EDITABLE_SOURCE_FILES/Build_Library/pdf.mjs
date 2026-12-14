// Dependency-free PDF document engine for the YOS training package.
// Renders a small Markdown subset to A4 pages with brand styling, tables, TOC and page numbers.
import {readFileSync, existsSync} from 'node:fs';

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const M = {left: 52, right: 52, top: 74, bottom: 62};
const CONTENT_W = PAGE_W - M.left - M.right;
const INK = [0.11, 0.157, 0.192];
const GREEN = [0.635, 0.776, 0.09];
const GRAY = [0.32, 0.39, 0.42];
const PALE = [0.965, 0.98, 0.925];
const LINE = [0.80, 0.85, 0.83];

const widthRegular = {32: 0.278, 33: 0.278, 34: 0.355, 35: 0.556, 36: 0.556, 37: 0.889, 38: 0.667, 39: 0.191, 40: 0.333, 41: 0.333, 42: 0.389, 43: 0.584, 44: 0.278, 45: 0.333, 46: 0.278, 47: 0.278, 48: 0.556, 49: 0.556, 50: 0.556, 51: 0.556, 52: 0.556, 53: 0.556, 54: 0.556, 55: 0.556, 56: 0.556, 57: 0.556, 58: 0.278, 59: 0.278, 60: 0.584, 61: 0.584, 62: 0.584, 63: 0.556, 64: 1.015, 65: 0.667, 66: 0.667, 67: 0.722, 68: 0.722, 69: 0.667, 70: 0.611, 71: 0.778, 72: 0.722, 73: 0.278, 74: 0.5, 75: 0.667, 76: 0.556, 77: 0.833, 78: 0.722, 79: 0.778, 80: 0.667, 81: 0.778, 82: 0.722, 83: 0.667, 84: 0.611, 85: 0.722, 86: 0.667, 87: 0.944, 88: 0.667, 89: 0.667, 90: 0.611, 91: 0.278, 92: 0.278, 93: 0.278, 94: 0.469, 95: 0.556, 96: 0.333, 97: 0.556, 98: 0.556, 99: 0.5, 100: 0.556, 101: 0.556, 102: 0.278, 103: 0.556, 104: 0.556, 105: 0.222, 106: 0.222, 107: 0.5, 108: 0.222, 109: 0.833, 110: 0.556, 111: 0.556, 112: 0.556, 113: 0.556, 114: 0.333, 115: 0.5, 116: 0.278, 117: 0.556, 118: 0.5, 119: 0.722, 120: 0.5, 121: 0.5, 122: 0.5, 123: 0.334, 124: 0.26, 125: 0.334, 126: 0.584};
const widthBold = {32: 0.278, 33: 0.333, 34: 0.474, 35: 0.556, 36: 0.556, 37: 0.889, 38: 0.722, 39: 0.238, 40: 0.333, 41: 0.333, 42: 0.389, 43: 0.584, 44: 0.278, 45: 0.333, 46: 0.278, 47: 0.278, 48: 0.556, 49: 0.556, 50: 0.556, 51: 0.556, 52: 0.556, 53: 0.556, 54: 0.556, 55: 0.556, 56: 0.556, 57: 0.556, 58: 0.333, 59: 0.333, 60: 0.584, 61: 0.584, 62: 0.584, 63: 0.611, 64: 0.975, 65: 0.722, 66: 0.722, 67: 0.722, 68: 0.722, 69: 0.667, 70: 0.611, 71: 0.778, 72: 0.722, 73: 0.278, 74: 0.556, 75: 0.722, 76: 0.611, 77: 0.833, 78: 0.722, 79: 0.778, 80: 0.667, 81: 0.778, 82: 0.722, 83: 0.667, 84: 0.611, 85: 0.722, 86: 0.667, 87: 0.944, 88: 0.667, 89: 0.667, 90: 0.611, 91: 0.333, 92: 0.278, 93: 0.333, 94: 0.584, 95: 0.556, 96: 0.333, 97: 0.556, 98: 0.611, 99: 0.556, 100: 0.611, 101: 0.556, 102: 0.333, 103: 0.611, 104: 0.611, 105: 0.278, 106: 0.278, 107: 0.556, 108: 0.278, 109: 0.889, 110: 0.611, 111: 0.611, 112: 0.611, 113: 0.611, 114: 0.389, 115: 0.556, 116: 0.333, 117: 0.611, 118: 0.556, 119: 0.778, 120: 0.556, 121: 0.556, 122: 0.5, 123: 0.389, 124: 0.28, 125: 0.389, 126: 0.556};

const sanitize = text => String(text)
  .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"')
  .replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...')
  .replace(/[\u2192\u2794]/g, '->').replace(/[\u2190]/g, '<-')
  .replace(/[\u2265]/g, '>=').replace(/[\u2264]/g, '<=').replace(/[\u2248]/g, '~')
  .replace(/[\u00A0]/g, ' ').replace(/[\u2713]/g, 'Yes').replace(/[\u2022]/g, '-')
  .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, '');

const charWidth = (char, size, font) => {
  const table = font === 'F2' ? widthBold : widthRegular;
  const code = char.charCodeAt(0);
  return (table[code] ?? (code > 126 ? 0.62 : 0.5)) * size;
};
const textWidth = (value, size, font) => [...sanitize(value)].reduce((sum, char) => sum + charWidth(char, size, font), 0);

// --- Markdown parsing ------------------------------------------------------
export function parseMarkdown(source) {
  const lines = String(source).replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let i = 0;
  let number = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    number = line.trim().length ? number : 0;
    if (/^#{1,4}\s+/.test(line)) {
      const level = line.match(/^#+/)[0].length;
      blocks.push({type: level === 1 ? 'h1' : level === 2 ? 'h2' : 'h3', text: line.replace(/^#+\s+/, '').trim()});
      i++;
      continue;
    }
    if (line.trim() === '---') { blocks.push({type: 'rule'}); i++; continue; }
    if (line.trim() === '\\page' || line.trim() === '[[PAGEBREAK]]') { blocks.push({type: 'pagebreak'}); i++; continue; }
    if (line.trim().startsWith('```')) {
      const code = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) code.push(lines[i++]);
      blocks.push({type: 'code', text: code.join('\n')});
      i++;
      continue;
    }
    if (line.trim().startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const cells = lines[i].trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => cell.trim());
        if (!cells.every(cell => /^:?-{2,}:?$/.test(cell))) rows.push(cells);
        i++;
      }
      if (rows.length) blocks.push({type: 'table', rows});
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const text = [];
      text.push(line.replace(/^\s*[-*]\s+/, ''));
      i++;
      while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*[-*]\s+/.test(lines[i])) text.push(lines[i++].trim());
      blocks.push({type: 'bullet', text: text.join(' ')});
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const match = line.match(/^\s*\d+[.)]\s+(.*)/);
      number = Number(line.match(/^\s*(\d+)/)[1]);
      const text = [match[1]];
      i++;
      while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*\d+[.)]\s+/.test(lines[i]) && !/^\s*[-*]\s+/.test(lines[i])) text.push(lines[i++].trim());
      blocks.push({type: 'numbered', text: text.join(' '), number});
      continue;
    }
    if (line.trim().startsWith('>')) {
      const text = [line.replace(/^\s*>\s?/, '')];
      i++;
      while (i < lines.length && lines[i].trim().startsWith('>')) text.push(lines[i++].replace(/^\s*>\s?/, ''));
      blocks.push({type: 'note', text: text.join(' ')});
      continue;
    }
    const text = [line.trim()];
    i++;
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\||\s*[-*]\s|\s*\d+[.)]\s|>|```|---)/.test(lines[i])) text.push(lines[i++].trim());
    blocks.push({type: 'p', text: text.join(' ')});
  }
  return blocks;
}

export function parseFrontMatter(source) {
  const match = String(source).match(/^---\n([\s\S]*?)\n---\n/);
  const meta = {};
  if (!match) return {meta, body: source};
  for (const line of match[1].split('\n')) {
    const pos = line.indexOf(':');
    if (pos > 0) meta[line.slice(0, pos).trim()] = line.slice(pos + 1).trim();
  }
  return {meta, body: source.slice(match[0].length)};
}

// --- Inline formatting -----------------------------------------------------
function parseInline(text) {
  const runs = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|__[^_]+__)/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) runs.push({text: text.slice(last, match.index), font: 'F1'});
    const token = match[0];
    if (token.startsWith('**')) runs.push({text: token.slice(2, -2), font: 'F2'});
    else if (token.startsWith('__')) runs.push({text: token.slice(2, -2), font: 'F2'});
    else runs.push({text: token.slice(1, -1), font: 'F3'});
    last = match.index + token.length;
  }
  if (last < text.length) runs.push({text: text.slice(last), font: 'F1'});
  return runs.flatMap(run => run.text.split(/(\s+)/).filter(Boolean).map(piece => ({text: piece, font: run.font})));
}

function measureRuns(runs, size) {
  return runs.reduce((sum, run) => sum + textWidth(run.text, run.font === 'F3' ? size * 0.86 : size, run.font === 'F2' ? 'F2' : 'F1'), 0);
}

function wrapRuns(runs, width, size) {
  const lines = [];
  let current = [];
  let currentWidth = 0;
  for (const token of runs) {
    if (/^\s+$/.test(token.text)) {
      current.push(token);
      currentWidth += textWidth(' ', size, token.font === 'F2' ? 'F2' : 'F1');
      continue;
    }
    const tokenWidth = textWidth(token.text, token.font === 'F3' ? size * 0.86 : size, token.font === 'F2' ? 'F2' : 'F1');
    if (current.length && currentWidth + tokenWidth > width) {
      lines.push(current);
      current = [];
      currentWidth = 0;
    }
    current.push(token);
    currentWidth += tokenWidth;
  }
  if (current.length) lines.push(current);
  return lines;
}

// --- Legacy single-pass helper (unused, kept private) ----------------------
// buildPdf below is the supported entry point.
class Document {
  constructor() {
    this.pages = [];
    this.commands = [];
    this.y = 0;
    this.headings = [];
    this.page = 0;
    this.tocEntries = [];
    this.images = [];
    this.footer = '';
  }
  raw(command) { this.commands.push(command); }
  color(rgb, stroke = false) { this.raw(`${rgb.map(v => v.toFixed(3)).join(' ')} ${stroke ? 'RG' : 'rg'}`); }
  rect(x, y, width, height, fill, stroke) {
    const path = `${x.toFixed(2)} ${(PAGE_H - y - height).toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re`;
    if (fill && stroke) this.raw(`${this.colorValue(fill)} rg ${this.colorValue(stroke)} RG ${path} B`);
    else if (fill) this.raw(`${this.colorValue(fill)} rg ${path} f`);
    else this.raw(`${this.colorValue(stroke)} RG ${path} S`);
  }
  colorValue(rgb) { return rgb.map(v => v.toFixed(3)).join(' '); }
  strokeLine(x1, y1, x2, y2, rgb = LINE, width = 0.7) {
    this.raw(`${this.colorValue(rgb)} RG ${width} w ${x1.toFixed(2)} ${(PAGE_H - y1).toFixed(2)} m ${x2.toFixed(2)} ${(PAGE_H - y2).toFixed(2)} l S`);
  }
  text(value, x, top, size = 10, font = 'F1', rgb = INK) {
    const safe = sanitize(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    this.raw(`${this.colorValue(rgb)} rg BT /${font} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${(PAGE_H - top - size * 0.82).toFixed(2)} Tm (${safe}) Tj ET`);
  }
  runs(runs, x, top, size, rgb = INK) {
    let cursor = x;
    for (const run of runs) {
      const font = run.font === 'F2' ? 'F2' : run.font === 'F3' ? 'F3' : 'F1';
      const runSize = run.font === 'F3' ? size * 0.86 : size;
      const safe = sanitize(run.text).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
      if (safe.trim()) this.raw(`${this.colorValue(rgb)} rg BT /${font} ${runSize} Tf 1 0 0 1 ${cursor.toFixed(2)} ${(PAGE_H - top - size * 0.82).toFixed(2)} Tm (${safe}) Tj ET`);
      cursor += textWidth(run.text, runSize, font === 'F2' ? 'F2' : 'F1');
    }
  }
  image(name, x, top, width, height) {
    this.raw(`q ${width.toFixed(2)} 0 0 ${height.toFixed(2)} ${x.toFixed(2)} ${(PAGE_H - top - height).toFixed(2)} cm /${name} Do Q`);
  }
  newPage() {
    if (this.commands.length) this.pages.push({commands: this.commands, headings: this.headings});
    this.commands = [];
    this.headings = [];
    this.page = this.pages.length + 1;
    this.y = M.top;
    return this;
  }
  space(height) { this.y += height; }
  ensure(height) {
    if (this.y + height > PAGE_H - M.bottom) this.newPage();
  }
}

function plainInline(text) {
  return parseInline(text).map(run => run.text).join('');
}

export function renderPdf({meta, blocks, tocTitle = 'Contents', logoPath = null, accent = GREEN}) {
  // First pass renders pages without a TOC page. A second pass inserts the TOC and renumbers.
  let tocPass = [];
  for (let pass = 0; pass < 4; pass++) {
    const doc = new Document();
    let imageName = null;
    if (logoPath && existsSync(logoPath)) {
      try {
        const bytes = readFileSync(logoPath);
        imageName = 'Logo';
        doc.images.push({name: imageName, bytes});
      } catch { imageName = null; }
    }

    // Cover
    doc.newPage();
    doc.rect(0, 0, PAGE_W, 214, INK);
    doc.rect(0, 214, PAGE_W, 6, accent);
    if (imageName) {
      try { doc.image(imageName, M.left, 62, 74, 74); } catch { /* optional */ }
    }
    doc.text('YAFRA', M.left + (imageName ? 92 : 0), 74, 24, 'F2', [1, 1, 1]);
    doc.text('OPERATING SYSTEM', M.left + (imageName ? 92 : 0), 104, 10, 'F2', [0.78, 0.85, 0.86]);
    doc.text(meta.kind.toUpperCase(), M.left, 162, 10, 'F2', accent);
    doc.text(meta.title, M.left, 254, 31, 'F2', INK);
    if (meta.subtitle) {
      doc.y = 300;
      for (const line of wrapParagraph(doc, meta.subtitle, 15, 21, GRAY, [])) { /* drawn below */ }
    }
    let y = 302;
    for (const line of wrappedLines(meta.subtitle || '', CONTENT_W - 30, 15)) {
      doc.text(line, M.left, y, 15, 'F1', GRAY);
      y += 22;
    }
    doc.y = y + 30;
    doc.text(meta.docId + '  |  REVISION ' + meta.revision, M.left, doc.y, 10, 'F2', INK);
    doc.space(18);
    doc.text(meta.date, M.left, doc.y, 10, 'F1', GRAY);
    doc.space(16);
    doc.strokeLine(M.left, doc.y, PAGE_W - M.right, doc.y, accent, 2);
    doc.space(22);
    const coverNote = meta.coverNote || 'YAFRA Engineering Solutions Plc. Internal training material. Fictional training data only.';
    for (const line of wrappedLines(coverNote, CONTENT_W, 9.5)) {
      doc.text(line, M.left, doc.y, 9.5, 'F1', GRAY);
      doc.space(14);
    }
    doc.y = PAGE_H - 130;
    doc.rect(M.left, doc.y, CONTENT_W, 64, PALE);
    doc.text('PREPARED FOR', M.left + 14, doc.y + 11, 8, 'F2', GRAY);
    doc.text(meta.audience || 'YAFRA employees, managers and system administrators', M.left + 14, doc.y + 27, 10, 'F1', INK);
    doc.text(meta.application || 'YOS Phase 1A · local application', M.left + 14, doc.y + 45, 8.5, 'F1', GRAY);

    // Document control + declaration
    doc.newPage();
    sectionTitle(doc, 'Document control');
    const control = meta.controlTable || [
      ['Document', meta.title],
      ['Document ID', meta.docId],
      ['Revision', meta.revision],
      ['Issue date', meta.date],
      ['Application', meta.application || 'YOS Phase 1A'],
      ['Prepared by', meta.author || 'YOS training package'],
      ['Status', 'Issued for training'],
      ['Classification', 'Internal']
    ];
    drawTable(doc, control, {header: false, size: 8.5});
    doc.space(22);
    sectionTitle(doc, 'How this guide was verified');
    const verify = 'This guide was prepared from the running YOS application, the server and client source code, the database schema, the automated test suites and the existing project documentation. Feature descriptions follow the implemented Phase 1A build. Where a requested capability is not implemented, the guide says so instead of describing planned behaviour. No operational database was changed. All example records are fictional.';
    drawParagraph(doc, verify, 10.5, 15.5);
    doc.space(8);
    const verify2 = 'Amounts are in Ethiopian Birr (ETB) unless stated. Dates use the business time zone Africa/Addis_Ababa unless the operating company sets YOS_TIME_ZONE. The video deliverables require screen recording, voice and video editing; this package contains the written and source material for those recordings.';
    drawParagraph(doc, verify2, 10.5, 15.5);

    // TOC
    if (tocPass.length) {
      doc.newPage();
      sectionTitle(doc, tocTitle);
      for (const entry of tocPass) {
        if (doc.y + 18 > PAGE_H - M.bottom) doc.newPage();
        const title = entry.level === 1 ? entry.text : '   ' + entry.text;
        const size = entry.level === 1 ? 10.5 : 9.5;
        const font = entry.level === 1 ? 'F2' : 'F1';
        doc.text(title, M.left, doc.y, size, font, entry.level === 1 ? INK : GRAY);
        doc.text(String(entry.page), PAGE_W - M.right - 16, doc.y, size, font, GRAY);
        doc.y += entry.level === 1 ? 19 : 15;
      }
    }

    // Body
    let first = true;
    for (const block of blocks) {
      if (block.type === 'h1') {
        if (!first) doc.newPage();
        first = false;
        doc.ensure(90);
        doc.text('YAFRA OPERATING SYSTEM', M.left, doc.y - 14, 8, 'F2', [0.45, 0.58, 0.06]);
        doc.space(2);
        doc.text(block.text, M.left, doc.y, 22, 'F2', INK);
        doc.space(34);
        doc.strokeLine(M.left, doc.y, PAGE_W - M.right, doc.y, accent, 2);
        doc.space(16);
        if (pass === 0) doc.headings.push({level: 1, text: plainInline(block.text)});
      } else if (block.type === 'h2') {
        doc.ensure(46);
        doc.space(9);
        doc.text(block.text, M.left, doc.y, 13.5, 'F2', INK);
        doc.space(20);
        if (pass === 0) doc.headings.push({level: 2, text: plainInline(block.text)});
      } else if (block.type === 'h3') {
        doc.ensure(40);
        doc.space(6);
        doc.text(block.text, M.left, doc.y, 10.8, 'F2', [0.34, 0.47, 0.03]);
        doc.space(16);
      } else if (block.type === 'p') {
        drawParagraph(doc, block.text, 9.8, 14.4);
        doc.space(8);
      } else if (block.type === 'bullet') {
        drawList(doc, block.text, false);
      } else if (block.type === 'numbered') {
        drawList(doc, block.text, true, block.number);
      } else if (block.type === 'note') {
        drawNote(doc, block.text);
      } else if (block.type === 'code') {
        drawCode(doc, block.text);
      } else if (block.type === 'table') {
        drawTable(doc, block.rows, {header: true});
        doc.space(12);
      } else if (block.type === 'rule') {
        doc.space(4);
        doc.strokeLine(M.left, doc.y, PAGE_W - M.right, doc.y, LINE, 0.8);
        doc.space(10);
      } else if (block.type === 'pagebreak') {
        doc.newPage();
        first = true;
      }
    }
    if (doc.commands.length) doc.pages.push({commands: doc.commands, headings: doc.headings});

    const collected = doc.pages.flatMap((page, index) => page.headings.map(heading => ({...heading, page: index + 1})));
    const signature = JSON.stringify(collected.map(entry => [entry.text, entry.page]));
    const previous = JSON.stringify(tocPass.map(entry => [entry.text, entry.page]));
    tocPass = collected;
    if (signature === previous) break;
  }

  return assemble(meta, tocPass, logoPath, accent);
}

function wrappedLines(text, width, size) {
  const lines = [];
  let current = '';
  for (const word of sanitize(text).split(/\s+/)) {
    const test = current ? current + ' ' + word : word;
    if (current && textWidth(test, size, 'F1') > width) { lines.push(current); current = word; }
    else current = test;
  }
  if (current) lines.push(current);
  return lines;
}

function wrapParagraph(doc, text, size, leading, rgb, runsOut) { return []; }

function drawParagraph(doc, text, size = 9.8, leading = 14.4) {
  const lines = wrapRuns(parseInline(text), CONTENT_W, size);
  for (const line of lines) {
    doc.ensure(leading + 2);
    doc.runs(line, M.left, doc.y, size);
    doc.space(leading);
  }
}

function drawList(doc, text, numbered, number = 1) {
  const marker = numbered ? `${number}.` : '-';
  const indent = 18;
  const lines = wrapRuns(parseInline(text), CONTENT_W - indent, 9.8);
  lines.forEach((line, index) => {
    doc.ensure(16);
    if (index === 0) doc.text(marker, M.left + 2, doc.y, 9.8, numbered ? 'F2' : 'F1', [0.34, 0.47, 0.03]);
    doc.runs(line, M.left + indent, doc.y, 9.8);
    doc.space(14.2);
  });
  doc.space(3);
}

function drawNote(doc, text) {
  const lines = wrapRuns(parseInline(text), CONTENT_W - 26, 9.2);
  const height = lines.length * 13.2 + 16;
  doc.ensure(height + 6);
  doc.rect(M.left, doc.y - 2, CONTENT_W, height, PALE);
  doc.rect(M.left, doc.y - 2, 3.5, height, GREEN);
  let y = doc.y + 7;
  lines.forEach(line => { doc.runs(line, M.left + 14, y, 9.2); y += 13.2; });
  doc.y += height + 9;
}

function drawCode(doc, text) {
  const lines = sanitize(text).split('\n');
  const height = lines.length * 11 + 14;
  doc.ensure(height + 6);
  doc.rect(M.left, doc.y - 2, CONTENT_W, height, [0.95, 0.96, 0.94]);
  let y = doc.y + 6;
  for (const line of lines) { doc.text(line.slice(0, 110), M.left + 10, y, 7.6, 'F3', INK); y += 11; }
  doc.y += height + 9;
}

function drawTable(doc, rows, {header = true, size = 8.2} = {}) {
  if (!rows.length) return;
  const columns = Math.max(...rows.map(row => row.length));
  const widths = [];
  for (let column = 0; column < columns; column++) {
    const weight = Math.min(38, Math.max(...rows.map(row => String(row[column] ?? '').length), 6));
    widths.push(weight);
  }
  const totalWeight = widths.reduce((sum, value) => sum + value, 0);
  const columnWidths = widths.map(weight => (CONTENT_W * weight) / totalWeight);
  const padding = 5;
  const drawRow = (row, isHeader) => {
    const cells = row.map((cell, index) => wrapRuns(parseInline(String(cell ?? '')), columnWidths[index] - padding * 2, isHeader ? size : size));
    const height = Math.max(...cells.map(cell => cell.length)) * (size + 2.6) + 8;
    if (doc.y + height > PAGE_H - M.bottom) {
      doc.newPage();
      if (header && !isHeader) drawRow(rows[0], true);
    }
    if (isHeader) doc.rect(M.left, doc.y, CONTENT_W, height, [0.91, 0.945, 0.84]);
    let x = M.left;
    cells.forEach((cell, index) => {
      let y = doc.y + 5;
      for (const line of cell) { doc.runs(line, x + padding, y, size); y += size + 2.6; }
      x += columnWidths[index];
    });
    doc.strokeLine(M.left, doc.y, PAGE_W - M.right, doc.y, [0.74, 0.80, 0.78], 0.5);
    doc.strokeLine(M.left, doc.y + height, PAGE_W - M.right, doc.y + height, [0.74, 0.80, 0.78], 0.5);
    doc.y += height;
  };
  rows.forEach((row, index) => drawRow(row, header && index === 0));
}

function sectionTitle(doc, text) {
  doc.text(text, M.left, doc.y, 16, 'F2', INK);
  doc.space(26);
  doc.strokeLine(M.left, doc.y, PAGE_W - M.right, doc.y, GREEN, 1.6);
  doc.space(14);
}

// --- PDF assembly ----------------------------------------------------------
function jpegSize(bytes) {
  let offset = 2;
  while (offset < bytes.length) {
    if (bytes[offset] !== 0xff) { offset++; continue; }
    const marker = bytes[offset + 1];
    const length = bytes.readUInt16BE(offset + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return {height: bytes.readUInt16BE(offset + 5), width: bytes.readUInt16BE(offset + 7), components: bytes[offset + 9]};
    }
    offset += 2 + length;
  }
  throw Error('JPEG size not found');
}

function assemble(meta, tocEntries, logoPath, accent) {
  const doc = new Document();
  // Re-run layout is above; take rendered pages from the closure via a second render is not possible here.
  return null;
}

// Build the whole PDF, including page furniture, from the final layout.
export function buildPdf({meta, blocks, tocTitle = 'Contents', logoPath = null, simple = false}) {
  let tocPass = [];
  let finalPages = [];
  for (let pass = 0; pass < (simple ? 1 : 3); pass++) {
    const doc = new Document();
    let imageBytes = null;
    let imageName = 'Logo';
    if (logoPath && existsSync(logoPath)) {
      try { imageBytes = readFileSync(logoPath); } catch { imageBytes = null; }
    }

    if (simple) {
      doc.newPage();
      doc.rect(0, 0, PAGE_W, 74, INK);
      doc.rect(0, 74, PAGE_W, 5, GREEN);
      doc.text('YAFRA OPERATING SYSTEM', M.left, 22, 9, 'F2', GREEN);
      doc.text(meta.title, M.left, 38, 20, 'F2', [1, 1, 1]);
      if (meta.subtitle) doc.text(meta.subtitle, M.left, 60, 8, 'F1', [0.78, 0.85, 0.86]);
      doc.y = 104;
    } else {
    // Cover
    doc.newPage();
    doc.rect(0, 0, PAGE_W, 214, INK);
    doc.rect(0, 214, PAGE_W, 6, GREEN);
    if (imageBytes) {
      const size = jpegSize(imageBytes);
      const height = 70, width = (size.width / size.height) * height;
      doc.image(imageName, M.left, 66, width, height);
      doc.text('YAFRA', M.left + width + 20, 76, 24, 'F2', [1, 1, 1]);
      doc.text('OPERATING SYSTEM', M.left + width + 20, 108, 10, 'F2', [0.78, 0.85, 0.86]);
    } else {
      doc.text('YAFRA', M.left, 76, 24, 'F2', [1, 1, 1]);
      doc.text('OPERATING SYSTEM', M.left, 108, 10, 'F2', [0.78, 0.85, 0.86]);
    }
    doc.text((meta.kind || 'Training guide').toUpperCase(), M.left, 160, 9, 'F2', GREEN);
    let titleSize = 31;
    while (titleSize > 20 && textWidth(meta.title, titleSize, 'F2') > CONTENT_W) titleSize -= 1;
    doc.text(meta.title, M.left, 250, titleSize, 'F2', INK);
    let y = 250 + titleSize + 22;
    for (const line of wrappedLines(meta.subtitle || '', CONTENT_W - 20, 14.5)) {
      doc.text(line, M.left, y, 14.5, 'F1', GRAY);
      y += 21;
    }
    y += 26;
    doc.text(`${meta.docId}  |  REVISION ${meta.revision}`, M.left, y, 10, 'F2', INK);
    y += 18;
    doc.text(meta.date, M.left, y, 10, 'F1', GRAY);
    y += 20;
    doc.strokeLine(M.left, y, PAGE_W - M.right, y, GREEN, 2);
    y += 24;
    for (const line of wrappedLines(meta.coverNote || 'YAFRA Engineering Solutions Plc. Internal training material. Fictional training data only.', CONTENT_W, 9.5)) {
      doc.text(line, M.left, y, 9.5, 'F1', GRAY);
      y += 14;
    }
    const boxTop = PAGE_H - 150;
    doc.rect(M.left, boxTop, CONTENT_W, 70, PALE);
    doc.text('PREPARED FOR', M.left + 14, boxTop + 11, 8, 'F2', GRAY);
    doc.text(meta.audience || 'YAFRA employees, managers and system administrators', M.left + 14, boxTop + 28, 9.5, 'F1', INK);
    doc.text(meta.application || 'YOS Phase 1A - local application', M.left + 14, boxTop + 48, 8.5, 'F1', GRAY);

    // Document control
    doc.newPage();
    sectionTitle(doc, 'Document control');
    const control = meta.controlTable || [
      ['Document', meta.title],
      ['Document ID', meta.docId],
      ['Revision', meta.revision],
      ['Issue date', meta.date],
      ['Application', meta.application || 'YOS Phase 1A'],
      ['Prepared by', meta.author || 'YOS training package'],
      ['Status', 'Issued for training'],
      ['Classification', 'Internal']
    ];
    drawTable(doc, control, {header: false, size: 8.5});
    doc.space(20);
    sectionTitle(doc, 'How this guide was verified');
    drawParagraph(doc, meta.verification || 'This guide was prepared from the running YOS application, the server and client source code, the database schema, the automated test suites and the existing project documentation. Feature descriptions follow the implemented Phase 1A build. Where a requested capability is not implemented, this guide says so. No operational database was changed. All example records are fictional.', 10, 15);
    doc.space(10);

    // TOC
    if (tocPass.length) {
      doc.newPage();
      sectionTitle(doc, tocTitle);
      for (const entry of tocPass) {
        doc.ensure(entry.level === 1 ? 22 : 17);
        const title = entry.level === 1 ? entry.text : '   ' + entry.text;
        const size = entry.level === 1 ? 10.5 : 9.5;
        doc.text(title, M.left, doc.y, size, entry.level === 1 ? 'F2' : 'F1', entry.level === 1 ? INK : GRAY);
        doc.text(String(entry.page), PAGE_W - M.right - 14, doc.y, size, entry.level === 1 ? 'F2' : 'F1', GRAY);
        doc.y += entry.level === 1 ? 21 : 16;
      }
    }

    }

    // Body
    let first = true;
    blocks.forEach(block => {
      if (block.type === 'h1') {
        if (!first) doc.newPage();
        first = false;
        doc.text('YAFRA OPERATING SYSTEM', M.left, doc.y - 12, 7.5, 'F2', [0.42, 0.55, 0.05]);
        doc.space(3);
        for (const line of wrappedLines(block.text, CONTENT_W, 20)) {
          doc.text(line, M.left, doc.y, 20, 'F2', INK);
          doc.space(26);
        }
        doc.space(8);
        doc.strokeLine(M.left, doc.y, PAGE_W - M.right, doc.y, GREEN, 2);
        doc.space(18);
        doc.headings.push({level: 1, text: plainInline(block.text)});
      } else if (block.type === 'h2') {
        doc.ensure(48);
        doc.space(8);
        for (const line of wrappedLines(block.text, CONTENT_W, 13)) {
          doc.text(line, M.left, doc.y, 13, 'F2', INK);
          doc.space(18);
        }
        doc.space(3);
        doc.headings.push({level: 2, text: plainInline(block.text)});
      } else if (block.type === 'h3') {
        doc.ensure(38);
        doc.space(5);
        doc.text(block.text, M.left, doc.y, 10.6, 'F2', [0.32, 0.45, 0.03]);
        doc.space(17);
      } else if (block.type === 'p') {
        drawParagraph(doc, block.text);
        doc.space(7);
      } else if (block.type === 'bullet') drawList(doc, block.text, false);
      else if (block.type === 'numbered') drawList(doc, block.text, true, block.number);
      else if (block.type === 'note') drawNote(doc, block.text);
      else if (block.type === 'code') drawCode(doc, block.text);
      else if (block.type === 'table') { drawTable(doc, block.rows, {header: true}); doc.space(12); }
      else if (block.type === 'rule') { doc.space(3); doc.strokeLine(M.left, doc.y, PAGE_W - M.right, doc.y, LINE, 0.8); doc.space(10); }
      else if (block.type === 'pagebreak') { doc.newPage(); first = true; }
    });
    if (doc.commands.length) doc.pages.push({commands: doc.commands, headings: doc.headings});

    const collected = doc.pages.flatMap((page, index) => page.headings.map(heading => ({...heading, page: index + 1})));
    const stable = JSON.stringify(collected.map(e => [e.text, e.page])) === JSON.stringify(tocPass.map(e => [e.text, e.page]));
    tocPass = collected;
    finalPages = doc.pages;
    if (simple || stable || pass === 2) break;
  }
  if (simple) { tocPass = []; }

  // Page furniture
  const total = finalPages.length;
  finalPages.forEach((page, index) => {
    const f = furniture();
    f.text(`YOS ${meta.docId}`, M.left, PAGE_H - 38, 7.5, 'F1', GRAY);
    f.text(`Page ${index + 1} of ${total}`, PAGE_W - M.right - 58, PAGE_H - 38, 7.5, 'F1', GRAY);
    f.strokeLine(M.left, PAGE_H - 46, PAGE_W - M.right, PAGE_H - 46, LINE, 0.5);
    page.commands.push(...f.commands);
  });

  const buffer = serialize({meta, pages: finalPages, imageBytes: logoPath && existsSync(logoPath) ? readFileSync(logoPath) : null});
  buffer.headings = tocPass;
  return buffer;
}

let furnitureDoc = null;
function furniture() {
  if (!furnitureDoc) furnitureDoc = new Document();
  furnitureDoc.commands = [];
  return furnitureDoc;
}

function serialize({meta, pages, imageBytes}) {
  const objects = [];
  const add = value => { objects.push(value); return objects.length; };
  const fontRegular = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const fontBold = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const fontMono = add('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>');
  let xObject = '';
  if (imageBytes) {
    const size = jpegSize(imageBytes);
    const imageId = add(`<< /Type /XObject /Subtype /Image /Width ${size.width} /Height ${size.height} /ColorSpace /Device${size.components === 1 ? 'Gray' : size.components === 4 ? 'CMYK' : 'RGB'} /BitsPerComponent 8 /Filter /DCTDecode /Length ${imageBytes.length} >>\nstream\n${imageBytes.toString('latin1')}\nendstream`);
    xObject = ` /XObject << /Logo ${imageId} 0 R >>`;
  }
  const pagesId = add('');
  const kids = [];
  for (const page of pages) {
    const stream = page.commands.join('\n') + '\n';
    const contentId = add(`<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}endstream`);
    const pageId = add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 ${fontRegular} 0 R /F2 ${fontBold} 0 R /F3 ${fontMono} 0 R >>${xObject} >> /Contents ${contentId} 0 R >>`);
    kids.push(pageId);
  }
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map(id => id + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
  const catalogId = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
  const infoId = add(`<< /Title (${sanitize(meta.title).replace(/[()\\]/g, '')}) /Author (YAFRA Engineering Solutions Plc) /Subject (YOS training package) /Producer (YOS training build) >>`);
  let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R /Info ${infoId} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}
