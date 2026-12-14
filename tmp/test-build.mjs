import {writeFileSync} from 'node:fs';
import {buildPdf, parseMarkdown} from '../training/lib/pdf.mjs';
import {buildDocx} from '../training/lib/docx.mjs';
import {buildXlsx} from '../training/lib/xlsx.mjs';

const blocks = parseMarkdown(`# 1. Test chapter
YOS is a **local** Phase 1A application with \`npm start\`.

## 1.1 A table
| Field | Meaning |
| --- | --- |
| Project | Links work to a registered project |
| BOQ | Bill of Quantities |

- First bullet with a long sentence that should wrap across more than one line to prove the layout engine works.
- Second bullet.
1. First step in a process.
2. Second step.

> Note: this is a callout box.

## 1.2 Calculation
The number of nails is ROUNDUP(wall length / spacing).

# 2. Second chapter
More text on a new page. `.repeat(3));
const meta = {kind: 'User guide', title: 'YOS Test Guide', subtitle: 'A short test of the PDF and Word engines.', docId: 'YOS-QA-00', revision: '00', date: '14 December 2026'};
const pdf = buildPdf({meta, blocks, logoPath: 'src/web/assets/yafra-logo.jpg'});
writeFileSync('tmp/test.pdf', pdf);
const docx = buildDocx(meta, blocks);
writeFileSync('tmp/test.docx', docx);
const xlsx = buildXlsx([{name: 'Coverage', rows: [['ID', 'Feature', 'Status'], ['F-001', 'Login', 'Complete'], ['F-002', 'Reports', 'Complete']]}]);
writeFileSync('tmp/test.xlsx', xlsx);
console.log('pdf bytes', pdf.length, 'docx', docx.length, 'xlsx', xlsx.length);
