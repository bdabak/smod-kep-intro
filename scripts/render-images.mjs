import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import QRCode from 'qrcode';
import { ROOT, DIST, ICONS, loadPages, imagePages, folderOf, imageFile } from './lib.mjs';

const SRC = path.join(ROOT, 'images/src');
const only = process.argv.slice(2);
const pages = loadPages();
const owners = imagePages(pages);

function outDir(kind, id) {
  const page = owners.get(`${kind}:${id}`);
  const dir = path.join(DIST, 'images', page ? folderOf(page) : '00-kullanilmayan');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const LUCIDE = path.join(ROOT, 'node_modules/lucide-static/icons');
function lucideSvg(name) {
  const file = path.join(LUCIDE, `${name}.svg`);
  if (!fs.existsSync(file)) throw new Error(`Lucide ikonu yok: ${name}`);
  return fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
}

async function renderIcons() {
  for (const [id, name] of Object.entries(ICONS)) {
    if (only.length && !only.includes(id)) continue;
    const raw = lucideSvg(name);
    const inner = raw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').trim();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56"><rect width="56" height="56" rx="14" fill="#eaf3ff"/><g transform="translate(14 14) scale(1.1667)" fill="none" stroke="#0a5fd0" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>\n`;
    const dir = outDir('icon', id);
    const base = path.join(dir, imageFile('icon', id));
    fs.writeFileSync(`${base}.svg`, svg);
    await sharp(Buffer.from(svg), { density: 288 }).resize(112, 112).png().toFile(`${base}.png`);
    console.log('ikon  ', path.relative(DIST, `${base}.svg`));
  }
}

async function renderMockups() {
  const files = fs
    .readdirSync(SRC)
    .filter((f) => f.endsWith('.html') && !f.startsWith('_'))
    .filter((f) => !only.length || only.includes(f.replace(/\.html$/, '')));
  if (!files.length) return;
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const file of files) {
      const id = file.replace(/\.html$/, '');
      const html = fs.readFileSync(path.join(SRC, file), 'utf8');
      const size = /<meta name="size" content="(\d+)x(\d+)"/.exec(html);
      const [width, height] = size ? [Number(size[1]), Number(size[2])] : [1200, 750];
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
      await page.goto(`file://${path.join(SRC, file)}`);
      const names = await page.$$eval('[data-icon]', (els) => [...new Set(els.map((e) => e.dataset.icon))]);
      const svgs = Object.fromEntries(names.map((n) => [n, lucideSvg(n)]));
      await page.$$eval('[data-icon]', (els, map) => els.forEach((e) => { e.innerHTML = map[e.dataset.icon] || ''; }), svgs);
      const qrs = await page.$$eval('[data-qr]', (els) => els.map((e) => e.dataset.qr));
      for (const [i, url] of qrs.entries()) {
        const svg = await QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#0b1f3a', light: '#ffffff' } });
        await page.$$eval('[data-qr]', (els, [idx, s]) => { els[idx].innerHTML = s; }, [i, svg]);
      }
      await page.evaluate(() => document.fonts.ready);
      const png = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width, height } });
      await page.close();
      const base = path.join(outDir('img', id), imageFile('img', id));
      fs.writeFileSync(`${base}.png`, png);
      await sharp(png).resize({ width: 1600 }).webp({ quality: 84 }).toFile(`${base}.webp`);
      console.log('görsel', path.relative(DIST, `${base}.webp`));
    }
  } finally {
    await browser.close();
  }
}

await renderIcons();
await renderMockups();
