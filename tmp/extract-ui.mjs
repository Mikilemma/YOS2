// Extract UI text from the YOS client source to build the training content inventory.
import {readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const root = 'src/web';
const files = [];
for (const dir of ['pages', 'workflows', 'components', 'services', '']) {
  const path = join(root, dir);
  for (const name of readdirSync(path)) {
    if (name.endsWith('.js')) files.push(join(path, name));
  }
}
const out = {};
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  const labels = [...text.matchAll(/<label[^>]*>([^<]{2,90})</g)].map(m => m[1].trim());
  const placeholders = [...text.matchAll(/placeholder="([^"]{2,90})"/g)].map(m => m[1]);
  const titles = [...text.matchAll(/pageHead\('([^']*)',\s*'([^']*)',\s*'([^']*)'/g)].map(m => `${m[1]} | ${m[2]} | ${m[3]}`);
  const headings = [...text.matchAll(/<h[23][^>]*>([^<]{2,120})</g)].map(m => m[1].trim());
  const buttons = [...text.matchAll(/<button[^>]*>([^<]{2,80})</g)].map(m => m[1].trim()).filter(x => x && !x.includes('${'));
  out[file] = {labels: [...new Set(labels)], placeholders: [...new Set(placeholders)], titles, headings: [...new Set(headings)], buttons: [...new Set(buttons)]};
}
writeFileSync('tmp/ui-inventory.json', JSON.stringify(out, null, 1));
console.log('wrote tmp/ui-inventory.json', Object.keys(out).length, 'files');
