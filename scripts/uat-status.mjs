import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';

const root = fileURLToPath(new URL('..', import.meta.url));
const path = join(root, 'data', 'uat', 'yos.sqlite');
if (!existsSync(path)) throw Error('No persistent UAT database. Run npm.cmd run test:uat first.');
const db = new DatabaseSync(path, {readOnly: true});
try {
  const state = JSON.parse(db.prepare('SELECT json FROM app_state WHERE id=1').get().json);
  const runs = db.prepare('SELECT run_id, started_at, project_id, status FROM uat_runs ORDER BY started_at').all();
  const projects = new Set(runs.map(run => run.project_id).filter(Boolean));
  console.log(JSON.stringify({database: path, runs, savedTestRecords: {
    projects: state.projects.filter(row => projects.has(row.id)).length,
    civilLogs: state.civilLogs.filter(row => projects.has(row.projectId)).length,
    mechanicalLogs: state.mechanicalLogs.filter(row => projects.has(row.projectId)).length,
    equipment: state.equipment.filter(row => projects.has(row.projectId)).length
  }}, null, 2));
} finally { db.close(); }
