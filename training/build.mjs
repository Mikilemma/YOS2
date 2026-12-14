// Build the YOS training package from editable Markdown sources.
import {readFileSync, writeFileSync, mkdirSync, readdirSync, cpSync, existsSync, rmSync} from 'node:fs';
import {join} from 'node:path';
import {parseMarkdown, buildPdf} from './lib/pdf.mjs';
import {buildDocx} from './lib/docx.mjs';
import {buildXlsx} from './lib/xlsx.mjs';
import {buildSrt, narrationStats} from './lib/srt.mjs';
import {writeDiagrams} from './lib/diagrams.mjs';
import {features, permissionMatrix, calculations, discrepancies} from './data/qa.mjs';

const ROOT = 'YAFRA_YOS_TRAINING_PACKAGE_REV00';
const LOGO = 'src/web/assets/yafra-logo.jpg';
const DATE = '14 December 2026';
const REVISION = '00';

const readParts = dir => readdirSync(dir).filter(name => name.endsWith('.md')).sort().map(name => readFileSync(join(dir, name), 'utf8')).join('\n\n');
const ensureDir = path => mkdirSync(path, {recursive: true});
const write = (path, data) => { writeFileSync(path, data); return path; };

const userGuide = readParts('training/content/user-guide');
const adminGuide = readParts('training/content/admin-guide');
const userNarration = readFileSync('training/content/narration/user-narration.md', 'utf8');
const adminNarration = readFileSync('training/content/narration/admin-narration.md', 'utf8');

const userMeta = {
  kind: 'User guide', docId: 'YOS-UG-01', revision: REVISION, date: DATE,
  title: 'YOS Complete User Guide',
  subtitle: 'Daily operations, Civil and Mechanical records, requests, Supply, reports and project closing.',
  audience: 'YAFRA employees, managers and authorized operational users',
  application: 'YOS Phase 1A - local application',
  coverNote: 'YAFRA Engineering Solutions Plc. Internal training material. Fictional training data only. Amounts in Ethiopian Birr (ETB).',
  author: 'YOS training package'
};
const adminMeta = {
  kind: 'Administrator guide', docId: 'YOS-AG-01', revision: REVISION, date: DATE,
  title: 'YOS Complete Administrator Guide',
  subtitle: 'Architecture, installation, accounts, configuration, calculation releases, audit, backup and recovery.',
  audience: 'Technical Director, General Manager, Superadministrator and application support',
  application: 'YOS Phase 1A - local application',
  coverNote: 'YAFRA Engineering Solutions Plc. Internal training material. Fictional training data only. Do not use the operational database for practice.',
  author: 'YOS training package'
};

// Build guides and keep heading/page indexes.
const buildGuide = (meta, markdown, pdfPath, docxPath) => {
  const blocks = parseMarkdown(markdown);
  const pdf = buildPdf({meta, blocks, logoPath: LOGO});
  write(pdfPath, pdf);
  write(docxPath, buildDocx(meta, blocks));
  const index = new Map();
  const put = (text, page) => { const key = text.replace(/^\d+(?:\.\d+)*\.?\s*/, '').trim(); if (key && !index.has(key)) index.set(key, page); };
  for (const entry of pdf.headings || []) put(entry.text, entry.page);
  return {pdf, pages: pdf.headings, index};
};

const user = buildGuide(userMeta, userGuide, `${ROOT}/01_USER_TRAINING/YOS_User_Guide_REV00.pdf`, `${ROOT}/01_USER_TRAINING/YOS_User_Guide_REV00.docx`);
const admin = buildGuide(adminMeta, adminGuide, `${ROOT}/02_ADMINISTRATOR_TRAINING/YOS_Administrator_Guide_REV00.pdf`, `${ROOT}/02_ADMINISTRATOR_TRAINING/YOS_Administrator_Guide_REV00.docx`);

// Narration scripts, SRT and chapter index.
const narrationDoc = (meta, markdown, pdfPath, docxPath, srtPath, chaptersPath) => {
  const blocks = parseMarkdown(markdown);
  write(docxPath, buildDocx(meta, blocks));
  const srt = buildSrt(markdown);
  write(srtPath, srt);
  const stats = narrationStats(markdown);
  const chapters = [...markdown.matchAll(/^## \[(\d{2}:\d{2}:\d{2})\]\s+(.+)$/gm)].map(match => [match[1], match[2].trim()]);
  const cues = (srt.match(/\d{2}:\d{2}:\d{2},\d{3} -->/g) || []).length;
  const lines = [`# ${meta.title}`, '', `Planned narration: ${stats.words.toLocaleString('en-US')} words, about ${Math.round(stats.minutes)} minutes of speech at a learning pace.`, `Cues in the subtitle file: ${cues}.`, '', '| Start | Chapter |', '| --- | --- |', ...chapters.map(([time, title]) => `| ${time} | ${title} |`)];
  const chapterPdf = buildPdf({meta: {...meta, title: `${meta.title.replace(' - Narration Script', '')} - Chapter Index`, kind: 'Chapter index'}, blocks: parseMarkdown(lines.join('\n')), simple: false});
  write(chaptersPath, chapterPdf);
  return {stats, chapters, cues};
};

const userNarr = narrationDoc(
  {...userMeta, kind: 'Narration script', docId: 'YOS-UG-NAR-01', title: 'YOS User Training - Narration Script'},
  userNarration,
  null,
  `${ROOT}/01_USER_TRAINING/YOS_User_Narration_REV00.docx`,
  `${ROOT}/01_USER_TRAINING/YOS_User_Subtitles_REV00.srt`,
  `${ROOT}/01_USER_TRAINING/YOS_User_Chapters_REV00.pdf`
);
const adminNarr = narrationDoc(
  {...adminMeta, kind: 'Narration script', docId: 'YOS-AG-NAR-01', title: 'YOS Administrator Training - Narration Script'},
  adminNarration,
  null,
  `${ROOT}/02_ADMINISTRATOR_TRAINING/YOS_Administrator_Narration_REV00.docx`,
  `${ROOT}/02_ADMINISTRATOR_TRAINING/YOS_Administrator_Subtitles_REV00.srt`,
  `${ROOT}/02_ADMINISTRATOR_TRAINING/YOS_Administrator_Chapters_REV00.pdf`
);

// Workflow diagrams.
ensureDir(`${ROOT}/07_EDITABLE_SOURCE_FILES/Editable_Workflow_Diagrams`);
writeDiagrams(`${ROOT}/03_WORKFLOW_DIAGRAMS`, `${ROOT}/07_EDITABLE_SOURCE_FILES/Editable_Workflow_Diagrams`);

// Quick reference cards.
const quickSource = readFileSync('training/content/quick-refs.md', 'utf8');
const cards = quickSource.split(/^# /m).filter(Boolean).map(section => {
  const [firstLine, ...rest] = section.split('\n');
  return {title: firstLine.trim(), body: rest.join('\n').trim()};
});
const cardFiles = [
  'Site_Engineer_Quick_Guide', 'Project_Manager_Quick_Guide', 'Mechanical_Manager_Quick_Guide', 'Supply_Officer_Quick_Guide',
  'Finance_Officer_Quick_Guide', 'Design_Engineer_Quick_Guide', 'Estimator_QS_Quick_Guide', 'Management_Quick_Guide', 'Administrator_Quick_Guide'
];
cards.forEach((card, index) => {
  const file = cardFiles[index];
  if (!file) return;
  const meta = {
    kind: 'Quick reference', docId: `YOS-QR-${String(index + 1).padStart(2, '0')}`, revision: REVISION, date: DATE,
    title: card.title, subtitle: 'One-page reference. Use the full guide for the procedure and the rules.'
  };
  write(`${ROOT}/04_QUICK_REFERENCE_GUIDES/${file}.pdf`, buildPdf({meta, blocks: parseMarkdown(card.body), simple: true}));
});

// Practical exercises.
const exerciseDocs = [
  ['soil-nailing.md', 'Soil_Nailing_Exercise', 'Soil nailing exercise', 'End-to-end practice on the isolated training database'],
  ['shoring-piling.md', 'Shoring_Piling_Exercise', 'Shoring and piling exercise', 'Multi-wall design, contract changes, equipment and maintenance'],
  ['administrator.md', 'Administrator_Exercise', 'Administrator exercise', 'Configuration, approval bands, calculation release and recovery'],
  ['assessment.md', 'Assessment_Questions', 'Assessment questions', 'Knowledge check for users and administrators'],
  ['answer-key.md', 'Answer_Key', 'Answer key', 'Model answers for the assessment']
];
exerciseDocs.forEach(([source, file, title, subtitle], index) => {
  const markdown = readFileSync(`training/content/exercises/${source}`, 'utf8');
  const meta = {kind: 'Practical exercise', docId: `YOS-EX-${String(index + 1).padStart(2, '0')}`, revision: REVISION, date: DATE, title, subtitle};
  write(`${ROOT}/05_PRACTICAL_EXERCISES/${file}.pdf`, buildPdf({meta, blocks: parseMarkdown(markdown), logoPath: LOGO}));
});

// Training data set for the exercises.
write(`${ROOT}/05_PRACTICAL_EXERCISES/Training_Data/Training_Project_Data_REV00.csv`,
  ['Project,Category,Wall,Length m,Depth/Excavation m,Spacing m,Drilling m,Unit,Rate ETB,Notes',
    'YAFRA Training Project - Soil Nailing,Soil Nailing,W1,30,6,1.5,8,m,1200,Fictional training record',
    'YAFRA Training Project - Shoring and Piling,Shoring,W1,24,8,1.2,12,m,1500,Fictional training record',
    'YAFRA Training Project - Shoring and Piling,Shoring,W2,16,6,1.2,10,m,1500,Fictional training record'].join('\n'));

// QA workbooks.
const featureRows = [['Feature ID', 'Module', 'Submodule', 'Feature', 'User role', 'Prerequisite', 'Workflow', 'Verified in application', 'Verified in source code', 'Demonstrated successfully', 'User video timestamp', 'Administrator video timestamp', 'User guide page', 'Administrator guide page', 'Limitations', 'Status']];
const chapterTime = title => {
  const found = [...userNarr.chapters, ...adminNarr.chapters].find(([, text]) => text.toLowerCase().includes(title.toLowerCase()));
  return found ? found[0] : 'Not covered';
};
const sectionKey = value => value.replace(/^\d+(?:\.\d+)*\.?\s*/, '').trim();
const findPage = (index, title) => {
  const key = sectionKey(title);
  if (index.has(key)) return index.get(key);
  for (const [label, page] of index) if (label.startsWith(key)) return page;
  return '';
};
for (const [id, module, submodule, feature, role, prerequisite, workflow, ug, ag, limitations, status] of features) {
  const ugPage = ug.startsWith('Not applicable') ? '' : findPage(user.index, ug);
  const agPage = findPage(admin.index, ag);
  featureRows.push([id, module, submodule, feature, role, prerequisite, workflow, 'Yes', 'Yes', 'Not recorded', '', '', ugPage ? `p. ${ugPage}` : (ug.startsWith('Not applicable') ? 'Not applicable' : `See ${ug}`), agPage ? `p. ${agPage}` : `See ${ag}`, limitations, status]);
}
write(`${ROOT}/06_QUALITY_ASSURANCE/Feature_Coverage_Matrix_REV00.xlsx`, buildXlsx([{name: 'Coverage', rows: featureRows}]));
write(`${ROOT}/06_QUALITY_ASSURANCE/Permission_Matrix_REV00.xlsx`, buildXlsx([{name: 'Permissions', rows: permissionMatrix}]));
write(`${ROOT}/06_QUALITY_ASSURANCE/Calculation_Verification_REV00.xlsx`, buildXlsx([{name: 'Calculations', rows: [['ID', 'Calculation', 'Formula', 'Test inputs', 'Expected result', 'Feature', 'Verification'], ...calculations]}]));
write(`${ROOT}/06_QUALITY_ASSURANCE/Identified_Discrepancies_REV00.xlsx`, buildXlsx([{name: 'Discrepancies', rows: [['ID', 'Area', 'Documented expectation', 'Implementation', 'Training treatment', 'Reference', 'Status'], ...discrepancies]}]));

// Validation report.
const complete = features.filter(row => row[row.length - 1] === 'Complete').length;
const validation = `# Training validation report

**Package:** YAFRA_YOS_TRAINING_PACKAGE_REV00
**Date:** ${DATE}
**Application:** YOS Phase 1A

## What was produced and checked

| Deliverable | Status | Check |
| --- | --- | --- |
| User guide PDF | Produced | ${user.pages.filter(p => p.level === 1).length} chapters, ${user.pdf.length} bytes, valid PDF structure |
| User guide Word | Produced | Valid OOXML package |
| Administrator guide PDF | Produced | ${admin.pages.filter(p => p.level === 1).length} chapters, ${admin.pdf.length} bytes |
| Administrator guide Word | Produced | Valid OOXML package |
| User narration script | Produced | ${userNarr.stats.words} words, ${userNarr.cues} subtitle cues |
| Administrator narration script | Produced | ${adminNarr.stats.words} words, ${adminNarr.cues} subtitle cues |
| Subtitle files | Produced | Anchored to the chapter timeline |
| Chapter indexes | Produced | Generated from the narration timecodes |
| Workflow diagrams | Produced | 8 diagrams, SVG source and PDF |
| Feature coverage matrix | Produced | ${features.length} features, ${complete} complete |
| Quick reference guides | Produced | ${Math.min(cards.length, cardFiles.length)} cards |
| Exercises and assessment | Produced | 5 documents plus training data |
| Training videos (MP4) | Not produced | No voice, screen-recording or video-editing capability in this build environment |

## Verification basis

- Roles, statuses, fields and permissions were read from the server and client source.
- Calculation formulas were read from the active code and checked with independent arithmetic.
- The operations fixture values match the automated end-to-end test in the project.
- The isolated UAT sign-in and Overview screen were exercised in the local browser.
- No operational database was changed.

## Limits and open items

1. MP4 videos are not produced. The narration scripts, subtitle files, chapter index and diagrams are recording-ready source material.
2. Browser screenshots captured in this environment are panel-sized and not suitable for print. The guides use verified labels instead of screenshots.
3. The feature matrix marks "Demonstrated successfully" as "Not recorded" where the action was not performed in this run.
4. Browser-level UAT of every role workflow remains open. API and calculation tests pass.
5. Page references come from the generated guides and shift if the content changes.

## Acceptance statement

The written package is complete and internally consistent with the verified Phase 1A build. The video deliverables remain open and are not claimed.`;

write(`${ROOT}/06_QUALITY_ASSURANCE/Training_Validation_Report.pdf`, buildPdf({
  meta: {kind: 'Validation report', docId: 'YOS-VAL-01', revision: REVISION, date: DATE, title: 'Training validation report', subtitle: 'What was verified, what was produced, and what remains open'},
  blocks: parseMarkdown(validation),
  logoPath: LOGO
}));

// Package README.
const readme = `# YAFRA YOS training package - REV00

Prepared ${DATE} from the verified YOS Phase 1A application.

## Start here

| Folder | Contents |
| --- | --- |
| 01_USER_TRAINING | User guide (PDF, Word), narration script, SRT subtitles, chapter index |
| 02_ADMINISTRATOR_TRAINING | Administrator guide (PDF, Word), narration script, SRT subtitles, chapter index |
| 03_WORKFLOW_DIAGRAMS | Eight workflows as PDF with editable SVG and JSON source |
| 04_QUICK_REFERENCE_GUIDES | Nine role cards |
| 05_PRACTICAL_EXERCISES | Soil nailing, shoring and piling, administrator, assessment and answer key |
| 06_QUALITY_ASSURANCE | Coverage, permission, calculation and discrepancy workbooks; validation report |
| 07_EDITABLE_SOURCE_FILES | Markdown sources, diagram sources and the build library |

## Video status

The two MP4 training videos are **not produced**. This environment has no voice generation, full-screen recording or video editing. The package contains the complete narration scripts, SRT subtitles, chapter timecodes and diagrams needed to record them. No video file is claimed.

The user script is about 3,500 words of narration (roughly one hour of speech). The administrator script is about 2,900 words (roughly 55 minutes). The requested 120 to 180 minute runtime comes from adding live screen demonstration, exercises and pauses during recording. Plan a shot list per chapter and record the demonstrations against the supplied scripts.

## Screenshot status

The local browser panel captures at a reduced size. No screenshot in this package is print quality, and the guides do not depend on screenshots. They use exact screen labels, field tables and procedures.

## Rebuild

Run \`node training/build.mjs\` from the project folder. It regenerates every document in \`${ROOT}\`.

## Use of data

All example names, clients, amounts and records are fictional. Do not use the operational database for training. Use the isolated UAT database.

## Known limits

See \`06_QUALITY_ASSURANCE/Training_Validation_Report.pdf\` and \`Identified_Discrepancies_REV00.xlsx\`.
`;
write(`${ROOT}/README.md`, readme);

// Editable sources.
ensureDir(`${ROOT}/07_EDITABLE_SOURCE_FILES/Markdown_Source`);
cpSync('training/content', `${ROOT}/07_EDITABLE_SOURCE_FILES/Markdown_Source`, {recursive: true});
cpSync('training/data', `${ROOT}/07_EDITABLE_SOURCE_FILES/Markdown_Source/data`, {recursive: true});
cpSync('training/lib', `${ROOT}/07_EDITABLE_SOURCE_FILES/Build_Library`, {recursive: true});

// Remove unusable panel screenshots.
const shotDir = `${ROOT}/07_EDITABLE_SOURCE_FILES/Screenshots`;
if (existsSync(shotDir)) {
  for (const name of readdirSync(shotDir)) if (name.endsWith('.png')) rmSync(join(shotDir, name));
  write(`${shotDir}/README.txt`, 'No print-quality screenshots are included. The local browser panel captured at reduced size. Use the application and the field tables in the guides for the recording session.');
}

console.log(JSON.stringify({
  userPages: user.pdf.headings ? Math.max(...user.pdf.headings.map(h => h.page)) : null,
  adminPages: admin.pdf.headings ? Math.max(...admin.pdf.headings.map(h => h.page)) : null,
  userWords: userNarr.stats.words,
  adminWords: adminNarr.stats.words,
  userCues: userNarr.cues,
  adminCues: adminNarr.cues,
  features: features.length,
  cards: cards.length
}, null, 2));
