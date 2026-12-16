// dist/ klasörünü http://localhost:4310 adresinde sunar (pano erişimi için güvenli bağlam).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { DIST } from './lib.mjs';

const PORT = Number(process.env.PORT) || 4310;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.log('dist/index.html yok: önce "npm run all" çalıştırın.');
  process.exit(1);
}

http
  .createServer((req, res) => {
    let rel;
    try {
      rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.join(DIST, path.normalize(rel));
    if (!file.startsWith(DIST + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    fs.readFile(file, (e, buf) => {
      if (e) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Bulunamadı');
        return;
      }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(buf);
    });
  })
  .listen(PORT, '127.0.0.1', () => console.log(`Önizleme: http://localhost:${PORT}  (durdurmak için Ctrl+C)`));
