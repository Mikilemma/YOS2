# YAFRA YOS training package - REV00

Prepared 14 December 2026 from the verified YOS Phase 1A application.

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

Run `node training/build.mjs` from the project folder. It regenerates every document in `YAFRA_YOS_TRAINING_PACKAGE_REV00`.

## Use of data

All example names, clients, amounts and records are fictional. Do not use the operational database for training. Use the isolated UAT database.

## Known limits

See `06_QUALITY_ASSURANCE/Training_Validation_Report.pdf` and `Identified_Discrepancies_REV00.xlsx`.
