import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { Marked } from 'marked';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DIST = path.join(ROOT, 'dist');
export const LANGS = ['tr', 'en'];

export const PAGE_URL = {
  tr: (slug) => `/tr/cozumler/cozumlerimiz/${slug}`,
  en: (slug) => `/en/solutions/our-solutions/${slug}`,
};

export const ICONS = {
  'kep-gonderim': 'mail-check',
  'kep-hesap': 'user-round-plus',
  delil: 'file-search',
  'e-imza': 'signature',
  onay: 'circle-check-big',
  dogrulama: 'scan-qr-code',
};

const REF = /!\[([^\]]*)\]\((img|icon):([a-z0-9-]+)\)/g;

export function loadPages() {
  const dir = path.join(ROOT, 'content/pages');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((file) => {
      const { data, content } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
      return { file, ...data, body: content };
    });
}

export function refs(body) {
  return [...body.matchAll(REF)].map((m) => ({ alt: m[1], kind: m[2], id: m[3] }));
}

export function folderOf(page) {
  return `${String(page.order).padStart(2, '0')}-${page.id}`;
}

export function imagePages(pages) {
  const map = new Map();
  for (const p of pages.filter((p) => p.lang === 'tr').sort((a, b) => a.order - b.order)) {
    for (const r of refs(p.body)) {
      const key = `${r.kind}:${r.id}`;
      if (!map.has(key)) map.set(key, p);
    }
  }
  return map;
}

export function imageFile(kind, id) {
  return kind === 'icon' ? `smod-ikon-${id}` : `smod-${id}`;
}

// Sitenin gövde alanında kullanılan etiketler; check.mjs bunların dışına çıkılmasına izin vermez.
export const ALLOWED_TAGS = ['h2', 'h3', 'p', 'ul', 'li', 'strong', 'a', 'img'];

// Görsel ve ikon dosyaları: önce CMS'e yüklenecek biçim, sonra yedek biçim.
export function imageInfo(kind, id, owner) {
  const folder = folderOf(owner);
  const base = imageFile(kind, id);
  const exts = kind === 'icon' ? ['svg', 'png'] : ['webp', 'png'];
  return { kind, id, folder, base, files: exts.map((ext) => `images/${folder}/${base}.${ext}`) };
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Markdown gövdesini sitenin gövde HTML'ine çevirir.
// img:/icon: önizleme dosyasına, page: aynı dildeki sayfa adresine bağlanır.
export function renderBody(page, pages) {
  const owners = imagePages(pages);
  const target = (id) => pages.find((p) => p.id === id && p.lang === page.lang);
  const marked = new Marked({
    gfm: true,
    renderer: {
      image({ href, text }) {
        const m = /^(img|icon):([a-z0-9-]+)$/.exec(href);
        if (!m) throw new Error(`${page.file}: tanınmayan görsel bağlantısı ${href}`);
        const owner = owners.get(`${m[1]}:${m[2]}`);
        const info = imageInfo(m[1], m[2], owner);
        return `<img src="${info.files[0]}" alt="${esc(text)}" data-ref="${m[1]}:${m[2]}">`;
      },
      link({ href, tokens }) {
        let url = href;
        const m = /^page:([a-z0-9-]+)$/.exec(href);
        if (m) {
          const t = target(m[1]);
          if (!t) throw new Error(`${page.file}: bilinmeyen sayfa ${m[1]}`);
          url = PAGE_URL[page.lang](t.slug);
        }
        return `<a href="${esc(url)}">${this.parser.parseInline(tokens)}</a>`;
      },
    },
  });
  // Sitedeki kayıtlarda görseller paragraf dışında, tek başına duruyor.
  return marked
    .parse(page.body)
    .replace(/<p>(<img [^>]+>)<\/p>/g, '$1')
    .replace(/&#39;/g, "'")
    .trim();
}
