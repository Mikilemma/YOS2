// Workflow diagrams: one data model, rendered to SVG (editable) and PDF.
import {writeFileSync} from 'node:fs';

export const DIAGRAMS = [
  {
    file: 'Complete_System_Workflow',
    title: 'Complete system workflow',
    subtitle: 'One record chain from design to project closing',
    stages: [
      ['Engineering design', 'Design Engineer / Estimator enters walls, piles and anchors'],
      ['Quantity calculation', 'Active calculation release produces quantities'],
      ['Quotation preparation', 'BOQ activities, supply matrix and pricing'],
      ['Quotation approval', 'Technical, Commercial and Management review'],
      ['Client acceptance', 'Selected option and client decision recorded'],
      ['Contract reconciliation', 'Signed quantities, rates, VAT and adjustments'],
      ['Project registration', 'BOQ, team, matrices and contract dates'],
      ['Civil and Mechanical work', 'Daily logs for production, hours, fuel and cost'],
      ['Requests and procurement', 'Project review, Supply pricing, approval bands'],
      ['Management checks', 'Coordinator or manager checks daily records'],
      ['Reporting and analysis', 'Period, cost, equipment and constraint reports'],
      ['Project closing', 'Linked records consolidated and gaps flagged']
    ]
  },
  {
    file: 'Engineering_Quotation_Workflow',
    title: 'Engineering and quotation workflow',
    subtitle: 'From a draft option to a converted project',
    stages: [
      ['Approved release', 'Management approves effective calculation rules'],
      ['New quotation', 'Project and client create the draft'],
      ['Design inputs', 'One row per wall or layer; anchor layers for shoring'],
      ['Calculate', 'Formulas produce quantities with units'],
      ['BOQ and pricing', 'Include lines, quantities, rates or resource cost'],
      ['Supply matrix', 'YAFRA, client or main contractor responsibility'],
      ['Submit for review', 'Technical stage starts'],
      ['Commercial review', 'Estimator / QS stage'],
      ['Management review', 'General Manager stage'],
      ['Issued', 'Administrator marks the offer issued'],
      ['Client decision', 'Accepted or rejected with a reference'],
      ['Convert to project', 'One conversion with signed reconciliation']
    ]
  },
  {
    file: 'Project_Management_Workflow',
    title: 'Project management workflow',
    subtitle: 'Contract control and change history',
    stages: [
      ['Project registered', 'Identity, team, contract and BOQ'],
      ['Matrices assigned', 'Responsibility, supply and material ownership'],
      ['Daily execution', 'Civil and Mechanical records linked to BOQ'],
      ['Progress and time status', 'Executed quantity and elapsed time compared'],
      ['Approved addendum', 'Contract value change with a reference'],
      ['Extension of time', 'Approved days and revised completion'],
      ['Matrix amendment', 'Linked to an approved addendum'],
      ['BOQ amendment', 'Effective-dated line and rate changes'],
      ['Correction flow', 'Reasoned project detail changes'],
      ['Project closing', 'Contract, cost, stock and constraints reviewed']
    ]
  },
  {
    file: 'Civil_Operations_Workflow',
    title: 'Civil operations workflow',
    subtitle: 'Daily source records feed every report',
    stages: [
      ['Select project and date', 'Active assigned project'],
      ['Header', 'Weather, shift, site status and working hours'],
      ['Production line', 'BOQ activity, planned and executed quantity'],
      ['Manpower lines', 'Trade, persons, hours and saved rate'],
      ['Material movements', 'Receipt, issue, wastage, shortage and balance'],
      ['Expense lines', 'Subcontract, transport, hire and other costs'],
      ['Constraints and HSE', 'Lost time, action owner, safety and quality'],
      ['Record entry', 'Server validates project, quantity and stock'],
      ['Management check', 'Coordinator or manager checks the log'],
      ['Reports', 'Daily, weekly, financial, constraints and closing']
    ]
  },
  {
    file: 'Mechanical_Operations_Workflow',
    title: 'Mechanical operations workflow',
    subtitle: 'Equipment, hours, fuel and maintenance',
    stages: [
      ['Register asset', 'Type, ownership, meter and rental terms'],
      ['Equipment request', 'Civil request reviewed and allocated'],
      ['Mobilization', 'Asset confirmed at the work location'],
      ['Daily report', 'Meter start and end with four hour buckets'],
      ['Meter balance', 'Operating + idle + downtime + standby'],
      ['Production', 'Quantity against the effective standard'],
      ['Fuel split', 'Litres per BOQ activity equals the total'],
      ['Operating costs', 'Parts, repairs, labour and consumables'],
      ['Maintenance', 'Work order, parts link and close-out'],
      ['Reports', 'Equipment performance, cost, fuel and closing']
    ]
  },
  {
    file: 'Procurement_Workflow',
    title: 'Procurement workflow',
    subtitle: 'Request, pricing and purchase authorization',
    stages: [
      ['Site need', 'Requester creates item lines and estimate'],
      ['Project review', 'Coordinator or manager approves, returns or rejects'],
      ['Mechanical review', 'Allocation and mobilization for equipment'],
      ['Supply pricing', 'Every line priced with source and reference'],
      ['Band selection', 'Wing, category and amount or significance'],
      ['Approval steps', 'Ordered role or named approver'],
      ['Processing', 'Supply or wing fulfils the request'],
      ['Completed', 'Result recorded in the linked ledger'],
      ['Returned', 'Requester corrects and resubmits'],
      ['Rejected', 'Closed with a reason']
    ]
  },
  {
    file: 'Financial_Workflow',
    title: 'Financial workflow',
    subtitle: 'Source records to gross profit',
    stages: [
      ['BOQ execution', 'Quantity x rate effective on the log date'],
      ['Turnover', 'Earned Civil value'],
      ['Manpower', 'Hours x saved rate, Project allocation only'],
      ['Equipment', 'Operating and idle charge from saved snapshots'],
      ['Materials and fuel', 'YAFRA FIFO issue cost'],
      ['Site expenses', 'Subcontract and other Civil costs'],
      ['Direct cost', 'Sum of linked cost components'],
      ['Overhead', 'Percentage of direct cost or actual indirect cost'],
      ['Total expense', 'Direct cost plus overhead'],
      ['Gross profit', 'Turnover minus total expense'],
      ['Incomplete flags', 'Missing rates and unpriced lines shown, not hidden']
    ]
  },
  {
    file: 'Administration_Workflow',
    title: 'Administration workflow',
    subtitle: 'Configure, control and recover YOS',
    stages: [
      ['Install and start', 'Node 22.13+, loopback port 3000'],
      ['Create accounts', 'Role, temporary password and first change'],
      ['Assign access', 'Project Manager, Site Engineer or explicit grant'],
      ['Set authority', 'Project creation, contract change, income status'],
      ['Set cost rules', 'Idle rate, handling, overhead and tolerances'],
      ['Configure approvals', 'Bands and ordered approver steps'],
      ['Maintain catalogs', 'Items and effective-dated rates'],
      ['Approve calculation rules', 'Propose, review and release'],
      ['Set targets', 'Weekly, monthly or annual revenue'],
      ['Audit and backup', 'Investigate history and protect the data'],
      ['Test and recover', 'Isolated tests, validated restore and reset']
    ]
  }
];

const W = 595.28, H = 841.89, LEFT = 52, RIGHT = 52;
const INK = [0.11, 0.157, 0.192], GREEN = [0.635, 0.776, 0.09], GRAY = [0.32, 0.39, 0.42], PALE = [0.965, 0.98, 0.925];

const esc = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function diagramSvg(diagram) {
  const stages = diagram.stages;
  const top = 128;
  const height = 40;
  const gap = 12;
  const width = W - LEFT - RIGHT;
  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
  parts.push(`<rect width="${W}" height="${H}" fill="#ffffff"/>`);
  parts.push(`<rect width="${W}" height="70" fill="#1c2831"/><rect y="70" width="${W}" height="5" fill="#a2c617"/>`);
  parts.push(`<text x="${LEFT}" y="30" font-family="Avenir, Helvetica, Arial" font-size="10" font-weight="bold" fill="#a2c617">YAFRA OPERATING SYSTEM</text>`);
  parts.push(`<text x="${LEFT}" y="54" font-family="Avenir, Helvetica, Arial" font-size="20" font-weight="bold" fill="#ffffff">${esc(diagram.title)}</text>`);
  parts.push(`<text x="${LEFT}" y="100" font-family="Avenir, Helvetica, Arial" font-size="10" fill="#526065">${esc(diagram.subtitle)}</text>`);
  stages.forEach(([title, detail], index) => {
    const y = top + index * (height + gap);
    parts.push(`<rect x="${LEFT}" y="${y}" width="${width}" height="${height}" rx="3" fill="#f6f9ec" stroke="#cdd6c4"/>`);
    parts.push(`<rect x="${LEFT}" y="${y}" width="4" height="${height}" fill="#a2c617"/>`);
    parts.push(`<circle cx="${LEFT + 24}" cy="${y + height / 2}" r="10" fill="#1c2831"/>`);
    parts.push(`<text x="${LEFT + 24}" y="${y + height / 2 + 3.5}" text-anchor="middle" font-family="Avenir, Helvetica, Arial" font-size="8" font-weight="bold" fill="#ffffff">${index + 1}</text>`);
    parts.push(`<text x="${LEFT + 44}" y="${y + 17}" font-family="Avenir, Helvetica, Arial" font-size="9.5" font-weight="bold" fill="#1c2831">${esc(title)}</text>`);
    parts.push(`<text x="${LEFT + 44}" y="${y + 31}" font-family="Avenir, Helvetica, Arial" font-size="7.8" fill="#526065">${esc(detail)}</text>`);
    if (index < stages.length - 1) {
      const ay = y + height;
      parts.push(`<line x1="${LEFT + 24}" y1="${ay}" x2="${LEFT + 24}" y2="${ay + gap - 3}" stroke="#a2c617" stroke-width="1.5"/>`);
      parts.push(`<path d="M ${LEFT + 24} ${ay + gap} l -3 -5 l 6 0 z" fill="#a2c617"/>`);
    }
  });
  parts.push(`<text x="${LEFT}" y="${H - 30}" font-family="Avenir, Helvetica, Arial" font-size="7.5" fill="#526065">YOS Phase 1A · workflow reference · Source: verified application behaviour</text>`);
  parts.push('</svg>');
  return parts.join('\n');
}

const pdfSafe = value => String(value).normalize('NFKD').replace(/[^\x20-\x7e]/g, '-').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
const rgb = value => value.map(v => v.toFixed(3)).join(' ');

export function diagramPdf(diagram) {
  const ops = [];
  const text = (value, x, top, size, bold = false, color = INK) => ops.push(`${rgb(color)} rg BT /${bold ? 'F2' : 'F1'} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${(H - top - size * 0.82).toFixed(2)} Tm (${pdfSafe(value)}) Tj ET`);
  const rect = (x, top, width, height, fill, stroke = null) => ops.push(`${rgb(fill)} rg${stroke ? ` ${rgb(stroke)} RG` : ''} ${x.toFixed(2)} ${(H - top - height).toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re ${stroke ? 'B' : 'f'}`);
  const line = (x1, y1, x2, y2, width = 1.2) => ops.push(`${rgb(GREEN)} RG ${width} w ${x1.toFixed(2)} ${(H - y1).toFixed(2)} m ${x2.toFixed(2)} ${(H - y2).toFixed(2)} l S`);
  rect(0, 0, W, 70, INK);
  rect(0, 70, W, 5, GREEN);
  text('YAFRA OPERATING SYSTEM', LEFT, 20, 9, true, GREEN);
  text(diagram.title, LEFT, 38, 18, true, [1, 1, 1]);
  text(diagram.subtitle, LEFT, 88, 9.5, false, GRAY);
  const top = 118, height = 40, gap = 12, width = W - LEFT - RIGHT;
  diagram.stages.forEach(([title, detail], index) => {
    const y = top + index * (height + gap);
    rect(LEFT, y, width, height, PALE, [0.80, 0.84, 0.77]);
    rect(LEFT, y, 4, height, GREEN);
    rect(LEFT + 14, y + 10, 20, 20, INK);
    text(String(index + 1), LEFT + 20, y + 15, 8, true, [1, 1, 1]);
    text(title, LEFT + 44, y + 8, 9.2, true, INK);
    text(detail, LEFT + 44, y + 24, 7.4, false, GRAY);
    if (index < diagram.stages.length - 1) {
      line(LEFT + 24, y + height, LEFT + 24, y + height + gap);
      ops.push(`${rgb(GREEN)} rg ${(LEFT + 20).toFixed(2)} ${(H - y - height - gap).toFixed(2)} m ${(LEFT + 28).toFixed(2)} ${(H - y - height - gap).toFixed(2)} l ${(LEFT + 24).toFixed(2)} ${(H - y - height - gap + 5).toFixed(2)} l f`);
    }
  });
  text('YOS Phase 1A - workflow reference - Source: verified application behaviour', LEFT, H - 32, 7.4, false, GRAY);
  const stream = ops.join('\n') + '\n';
  const objects = [];
  const add = value => { objects.push(value); return objects.length; };
  const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const pagesId = add('');
  const contentId = add(`<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}endstream`);
  const pageId = add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${contentId} 0 R >>`);
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageId} 0 R] /Count 1 >>`;
  const catalogId = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
  let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets.slice(1)) pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}

export function writeDiagrams(dir, sourceDir) {
  for (const diagram of DIAGRAMS) {
    writeFileSync(`${dir}/${diagram.file}.svg`, diagramSvg(diagram));
    writeFileSync(`${dir}/${diagram.file}.pdf`, diagramPdf(diagram));
  }
  writeFileSync(`${sourceDir}/diagrams.json`, JSON.stringify(DIAGRAMS, null, 2));
}
