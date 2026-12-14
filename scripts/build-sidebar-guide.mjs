import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const source = readFileSync(join(root, 'docs', 'YOS_SIDEBAR_GUIDE.html'), 'utf8');
const output = join(root, 'output', 'pdf', 'YOS_Sidebar_Guide.pdf');
const W = 595.28, H = 841.89, left = 45, right = 45, bottom = 58;
const ink = [0.11, 0.16, 0.19], green = [0.64, 0.78, 0.09], gray = [0.32, 0.39, 0.42], pale = [0.96, 0.98, 0.93];

function plain(html) {
  return html.replace(/<[^>]*>/g, '').replaceAll('&amp;', '&').replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>').replaceAll('&nbsp;', ' ').replace(/\s+/g, ' ').trim();
}
const groups = [...source.matchAll(/<section class="group">([\s\S]*?)<\/section>/g)].map(match => {
  const html = match[1];
  const name = plain(html.match(/<div class="eyebrow">(.*?)<\/div>/)?.[1] || '');
  const title = plain(html.match(/<h2>(.*?)<span class="group-count">/)?.[1] || '');
  const intro = plain(html.match(/<p class="group-intro">(.*?)<\/p>/)?.[1] || '');
  const cards = [...html.matchAll(/<article class="menu-card"><h3><span>(\d+)<\/span>\s*(.*?)<\/h3><p>(.*?)<\/p>([\s\S]*?)<\/article>/g)].map(card => ({
    number: card[1], title: plain(card[2]), purpose: plain(card[3]),
    details: [...card[4].matchAll(/<div class="details"><b>(.*?)<\/b><span>(.*?)<\/span><\/div>/g)].map(row => [plain(row[1]), plain(row[2])])
  }));
  const notes = [...html.matchAll(/<div class="note">([\s\S]*?)<\/div>/g)].map(note => plain(note[1]));
  return {name, title, intro, cards, notes};
});
if (groups.length !== 4 || groups.reduce((n, group) => n + group.cards.length, 0) !== 15) throw Error('Sidebar source must contain four groups and fifteen menu entries.');

const pages = [];
let commands = [], y = 0, currentGroup = null;
const color = rgb => rgb.map(value => value.toFixed(3)).join(' ');
function text(value, x, top, size = 9, bold = false, rgb = ink) {
  const safe = String(value).normalize('NFKD').replace(/[^\x20-\x7e]/g, '-')
    .replaceAll('\\', '\\\\').replaceAll('(', '\\(').replaceAll(')', '\\)');
  commands.push(`${color(rgb)} rg BT /${bold ? 'F2' : 'F1'} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${(H - top - size).toFixed(2)} Tm (${safe}) Tj ET`);
}
function line(x1, top1, x2, top2, rgb = green, width = 1) {
  commands.push(`${color(rgb)} RG ${width} w ${x1.toFixed(2)} ${(H - top1).toFixed(2)} m ${x2.toFixed(2)} ${(H - top2).toFixed(2)} l S`);
}
function box(x, top, width, height, fill = null, stroke = null) {
  const path = `${x.toFixed(2)} ${(H - top - height).toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re`;
  if (fill && stroke) commands.push(`${color(fill)} rg ${color(stroke)} RG ${path} B`);
  else if (fill) commands.push(`${color(fill)} rg ${path} f`);
  else if (stroke) commands.push(`${color(stroke)} RG ${path} S`);
}
function glyphWidth(char, size) {
  if (' il.,:;!|'.includes(char)) return size * .27;
  if ('MW@%'.includes(char)) return size * .82;
  if ('frtj'.includes(char)) return size * .39;
  if (/[A-Z]/.test(char)) return size * .65;
  return size * .52;
}
function wrap(value, width, size) {
  const words = String(value).split(/\s+/).filter(Boolean), lines = [];
  let current = '', currentWidth = 0;
  for (const word of words) {
    const wordWidth = [...word].reduce((sum, char) => sum + glyphWidth(char, size), 0);
    const spacer = current ? glyphWidth(' ', size) : 0;
    if (current && currentWidth + spacer + wordWidth > width) { lines.push(current); current = word; currentWidth = wordWidth; }
    else { current += `${current ? ' ' : ''}${word}`; currentWidth += spacer + wordWidth; }
  }
  if (current) lines.push(current);
  return lines;
}
function paragraph(value, x, top, width, size = 9, leading = 12, rgb = gray, bold = false) {
  const lines = wrap(value, width, size);
  lines.forEach((row, index) => text(row, x, top + index * leading, size, bold, rgb));
  return top + lines.length * leading;
}
function newPage() { if (commands.length) pages.push(commands); commands = []; }
function header(group, continued = false) {
  currentGroup = group;
  text('YAFRA', left, 27, 13, true, ink);
  text('OPERATING SYSTEM  /  SIDEBAR GUIDE', W - right - 181, 30, 7.5, false, gray);
  line(left, 49, W - right, 49, green, 2);
  text(group.name.toUpperCase(), left, 65, 8.5, true, [0.39, 0.53, 0.06]);
  text(group.title + (continued ? ' (continued)' : ''), left, 82, 18, true, ink);
  y = paragraph(group.intro, left, 111, W - left - right, 9.5, 13, gray) + 12;
}
function cardHeight(card) {
  let height = 34 + wrap(card.purpose, W - left - right - 24, 9.5).length * 12;
  for (const [, value] of card.details) height += Math.max(1, wrap(value, W - left - right - 123, 8.5).length) * 11 + 4;
  return height + 12;
}
function drawCard(card) {
  const height = cardHeight(card);
  if (y + height > H - bottom) { newPage(); header(currentGroup, true); }
  box(left, y, W - left - right, height, [1, 1, 1], [0.84, 0.88, 0.86]);
  box(left, y, 3, height, green);
  text(card.number, left + 12, y + 12, 9, true, [0.44, 0.58, 0.05]);
  text(card.title, left + 40, y + 10, 12, true, ink);
  let cursor = paragraph(card.purpose, left + 12, y + 31, W - left - right - 24, 9.5, 12, gray) + 4;
  for (const [label, value] of card.details) {
    text(label, left + 12, cursor, 8.5, true, ink);
    cursor = paragraph(value, left + 103, cursor, W - left - right - 115, 8.5, 11, gray) + 4;
  }
  y += height + 9;
}
function drawNote(note) {
  const lines = wrap(note, W - left - right - 24, 8.5), height = 17 + lines.length * 11;
  if (y + height > H - bottom) { newPage(); header(currentGroup, true); }
  box(left, y, W - left - right, height, pale);
  box(left, y, 3, height, [0.47, 0.57, 0.59]);
  paragraph(note, left + 12, y + 8, W - left - right - 24, 8.5, 11, gray);
  y += height + 8;
}

// Cover
newPage();
text('YAFRA', left, 45, 16, true, ink);
text('OPERATING SYSTEM / PHASE 1A', W - right - 190, 49, 8.5, false, gray);
line(left, 72, W - right, 72, green, 2);
text('NAVIGATION REFERENCE', left, 130, 10, true, [0.39, 0.53, 0.06]);
text('YOS', left, 169, 38, true, ink);
text('Sidebar Guide', left, 216, 36, true, ink);
box(left, 277, 95, 7, green);
paragraph('A practical guide to each left-side menu, the records it contains, and the actions available to different roles.', left, 318, 420, 15, 21, gray);
box(left, 419, W - left - right, 132, pale);
text('HOW TO USE THIS GUIDE', left + 18, 436, 10, true, ink);
paragraph('Start with the menu group, then use the item descriptions to find the right screen. Buttons and records depend on your account role and project assignments.', left + 18, 462, W - left - right - 36, 10, 15, gray);
paragraph('Configuration has its own four-part menu for authority and cost, purchase approvals, revenue targets, and catalogs and rates.', left + 18, 505, W - left - right - 36, 10, 15, gray);
text('WORKSPACE  /  OPERATIONS  /  INSIGHT  /  ADMINISTRATION', left, 617, 9, true, ink);
text('Edition: 12 December 2026  |  Local YOS application', left, 651, 9, false, gray);

for (const group of groups) {
  newPage(); header(group);
  group.cards.forEach(drawCard);
  group.notes.forEach(drawNote);
}
if (commands.length) pages.push(commands);
pages.forEach((page, index) => {
  const footer = [];
  const saved = commands; commands = footer;
  line(left, H - 43, W - right, H - 43, [0.83, 0.87, 0.86], .6);
  text('YOS Sidebar Guide', left, H - 35, 7.5, false, gray);
  text(`Page ${index + 1} of ${pages.length}`, W - right - 70, H - 35, 7.5, false, gray);
  page.push(...footer); commands = saved;
});

const objects = [];
const addObject = value => { objects.push(value); return objects.length; };
const fontRegular = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
const fontBold = addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
const pagesObject = addObject('');
const pageObjects = [];
for (const page of pages) {
  const stream = page.join('\n') + '\n';
  const contentObject = addObject(`<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}endstream`);
  const pageObject = addObject(`<< /Type /Page /Parent ${pagesObject} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${fontRegular} 0 R /F2 ${fontBold} 0 R >> >> /Contents ${contentObject} 0 R >>`);
  pageObjects.push(pageObject);
}
objects[pagesObject - 1] = `<< /Type /Pages /Kids [${pageObjects.map(id => `${id} 0 R`).join(' ')}] /Count ${pageObjects.length} >>`;
const catalogObject = addObject(`<< /Type /Catalog /Pages ${pagesObject} 0 R >>`);
let pdf = '%PDF-1.4\n%YOS!\n';
const offsets = [0];
objects.forEach((object, index) => { offsets.push(Buffer.byteLength(pdf, 'latin1')); pdf += `${index + 1} 0 obj\n${object}\nendobj\n`; });
const xref = Buffer.byteLength(pdf, 'latin1');
pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogObject} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
mkdirSync(join(root, 'output', 'pdf'), {recursive: true});
writeFileSync(output, pdf, 'latin1');
console.log(`Created ${output} (${pages.length} pages, ${groups.reduce((n, group) => n + group.cards.length, 0)} menus)`);
