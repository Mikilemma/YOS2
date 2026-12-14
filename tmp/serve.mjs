import http from 'node:http';
import {readFileSync, existsSync} from 'node:fs';
import {join, extname} from 'node:path';
const root = process.argv[2] || 'tmp';
const types = {'.pdf': 'application/pdf', '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'};
http.createServer((req, res) => {
  const path = join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!existsSync(path)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, {'content-type': types[extname(path)] || 'application/octet-stream'});
  res.end(readFileSync(path));
}).listen(8099, '127.0.0.1', () => console.log('serving', root, 'on 8099'));
