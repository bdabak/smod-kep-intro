// İçerikten önizleme uygulamasını üretir: dist/index.html, dist/data.js ve önizleme dosyaları.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, DIST, PAGE_URL, loadPages, refs, imagePages, imageInfo, renderBody } from './lib.mjs';

const pages = loadPages().sort((a, b) => a.order - b.order || a.lang.localeCompare(b.lang));
const owners = imagePages(pages);

const data = pages.map((p) => {
  const seen = new Set();
  const images = [];
  for (const r of refs(p.body)) {
    const key = `${r.kind}:${r.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    images.push({ ...imageInfo(r.kind, r.id, owners.get(key)), alt: r.alt });
  }
  const related = p.related.map((id) => {
    const t = pages.find((x) => x.id === id && x.lang === p.lang);
    return { id, title: t.title, summary: t.summary, url: PAGE_URL[p.lang](t.slug) };
  });
  return {
    id: p.id,
    order: p.order,
    lang: p.lang,
    title: p.title,
    slug: p.slug,
    url: PAGE_URL[p.lang](p.slug),
    summary: p.summary,
    seo: p.seo,
    tags: p.tags,
    related,
    cmsNote: p.cmsNote,
    html: renderBody(p, pages),
    images,
  };
});

fs.mkdirSync(path.join(DIST, 'assets'), { recursive: true });
fs.writeFileSync(path.join(DIST, 'data.js'), `window.SMOD_PAGES = ${JSON.stringify(data, null, 1)};\n`);
for (const f of ['index.html', 'preview.css', 'app.js']) {
  fs.copyFileSync(path.join(ROOT, 'preview', f), path.join(DIST, f));
}
for (const f of ['smod-logo.svg', 'smod-logo-white.svg']) {
  fs.copyFileSync(path.join(ROOT, 'images/src/assets', f), path.join(DIST, 'assets', f));
}
if (!fs.existsSync(path.join(DIST, 'images'))) console.log('uyarı  dist/images yok: önce "npm run images" çalıştırın');
console.log(`Önizleme hazır: ${data.length} sayfa (dist/index.html). Açmak için: npm start`);
