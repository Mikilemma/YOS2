import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dataDir = join(root, 'data', 'uat');
if (!existsSync(join(dataDir, '.yos-uat-database'))) {
  throw Error('Persistent UAT database is missing. Run npm.cmd run test:uat first.');
}
process.env.YOS_DATA_DIR = dataDir;
process.env.PORT = process.env.YOS_UAT_PORT || '3338';
await import('../server.mjs');
