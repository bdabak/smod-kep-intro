// İçerik denetimi: yayına çıkmadan önce metin, görsel ve bağlantı kurallarını kontrol eder.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, DIST, LANGS, ALLOWED_TAGS, loadPages, refs, imagePages, imageInfo, renderBody } from './lib.mjs';

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);

// Müşteri adları, iç sistem terimleri, fiyatlandırma ve yanlış KEP alan adı.
const BANNED = [
  [/\bhayat\b/iu, 'müşteri adı (Hayat)'],
  [/uluda[gğ]/iu, 'müşteri adı (Uludağ)'],
  [/borusan/iu, 'müşteri adı (Borusan)'],
  [/kordsa/iu, 'müşteri adı (Kordsa)'],
  [/zhrkep|zfi00|zsmd/iu, 'işlem kodu ya da program adı'],
  [/\bodata\b|\babap\b|\bbapi\b|\brfc\b/iu, 'teknik terim'],
  [/ücret(?!\s*(bordro|hesap|artış))/iu, 'fiyatlandırma (ücret)'],
  [/fiyat|lisans|satın al|\bprice|\bpricing|\blicen[cs]e|\bfee\b|\bfees\b/iu, 'fiyatlandırma'],
  [/\bmock/iu, 'MOCK'],
  [/hs01/iu, 'yanlış KEP alan adı (hs01)'],
];
const REQUIRED = ['id', 'order', 'lang', 'title', 'slug', 'summary', 'seo', 'tags', 'related', 'cmsNote'];

function scanText(where, text) {
  for (const [re, label] of BANNED) {
    const m = re.exec(text);
    if (m) err(`${where}: yasaklı ifade "${m[0]}" (${label})`);
  }
  for (const m of text.matchAll(/@([a-z0-9-]+)\.kep\.tr/giu)) {
    if (m[1].toLowerCase() !== 'hs03') err(`${where}: örnek KEP adresi @hs03.kep.tr olmalı (${m[0]})`);
  }
}

const pages = loadPages();
const ids = [...new Set(pages.map((p) => p.id))];

// Ön bilgi alanları
for (const p of pages) {
  for (const k of REQUIRED) {
    const v = p[k];
    if (v === undefined || v === null || v === '' || (Array.isArray(v) && k === 'tags' && !v.length)) err(`${p.file}: "${k}" alanı boş`);
  }
  if (!LANGS.includes(p.lang)) err(`${p.file}: dil ${p.lang} tanımsız`);
  if (!/^[a-z0-9-]+$/.test(p.slug || '')) err(`${p.file}: bağlantı (slug) yalnız küçük harf, rakam ve tire içermeli`);
  if ((p.seo || '').length > 160) err(`${p.file}: SEO açıklaması ${p.seo.length} karakter (en çok 160)`);
  if ((p.summary || '').length > 200) err(`${p.file}: kısa açıklama ${p.summary.length} karakter (en çok 200)`);
  if ((p.title || '').length > 60) err(`${p.file}: başlık ${p.title.length} karakter (en çok 60)`);
  for (const r of p.related || []) {
    if (!ids.includes(r)) err(`${p.file}: ilgili çözüm "${r}" yok`);
    if (r === p.id) err(`${p.file}: sayfa kendisini ilgili çözüm olarak gösteriyor`);
  }
  for (const m of p.body.matchAll(/\]\(page:([a-z0-9-]+)\)/g)) {
    if (!ids.includes(m[1])) err(`${p.file}: bağlantı verilen sayfa "${m[1]}" yok`);
  }
  for (const m of p.body.matchAll(/\]\((?!img:|icon:|page:|https?:\/\/|\/)([^)]*)\)/g)) {
    err(`${p.file}: tanınmayan bağlantı "${m[1]}"`);
  }
  const { body, file, ...front } = p;
  scanText(file, JSON.stringify(front) + '\n' + body);
}

// Dil çiftleri: aynı sayfa iki dilde de var ve aynı görselleri aynı sırayla kullanıyor.
for (const id of ids) {
  const byLang = Object.fromEntries(LANGS.map((l) => [l, pages.filter((p) => p.id === id && p.lang === l)]));
  for (const l of LANGS) {
    if (byLang[l].length !== 1) err(`${id}: ${l.toUpperCase()} sayfası ${byLang[l].length} adet (1 olmalı)`);
  }
  const [tr, en] = [byLang.tr[0], byLang.en[0]];
  if (!tr || !en) continue;
  if (tr.order !== en.order) err(`${id}: TR ve EN sırası farklı`);
  if (JSON.stringify(tr.related) !== JSON.stringify(en.related)) err(`${id}: TR ve EN ilgili çözümleri farklı`);
  const key = (p) => refs(p.body).map((r) => `${r.kind}:${r.id}`).join(',');
  if (key(tr) !== key(en)) err(`${id}: TR ve EN görselleri farklı (${key(tr)} / ${key(en)})`);
}
for (const l of LANGS) {
  const slugs = pages.filter((p) => p.lang === l).map((p) => p.slug);
  for (const s of slugs.filter((s, i) => slugs.indexOf(s) !== i)) err(`${l.toUpperCase()}: "${s}" bağlantısı birden fazla sayfada`);
}

// Görseller: alt metin ve dosyalar
const owners = imagePages(pages);
if (!fs.existsSync(path.join(DIST, 'images'))) {
  err('dist/images yok: önce "npm run images" çalıştırın');
} else {
  for (const p of pages) {
    for (const r of refs(p.body)) {
      if (r.kind === 'img' && !r.alt.trim()) err(`${p.file}: ${r.id} görselinin alt metni boş`);
      const owner = owners.get(`${r.kind}:${r.id}`);
      for (const f of imageInfo(r.kind, r.id, owner).files) {
        if (!fs.existsSync(path.join(DIST, f))) err(`${p.file}: ${f} üretilmemiş`);
      }
    }
  }
}
const srcDir = path.join(ROOT, 'images/src');
for (const f of fs.readdirSync(srcDir).filter((f) => f.endsWith('.html') && !f.startsWith('_'))) {
  const id = f.replace(/\.html$/, '');
  if (!owners.has(`img:${id}`)) warnings.push(`images/src/${f}: hiçbir sayfada kullanılmıyor`);
  const text = fs.readFileSync(path.join(srcDir, f), 'utf8').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');
  scanText(`images/src/${f}`, text);
}

// Gövde HTML'i yalnız sitenin desteklediği etiketleri içerir.
for (const p of pages) {
  try {
    const html = renderBody(p, pages);
    const tags = new Set([...html.matchAll(/<\/?([a-z0-9]+)/gi)].map((m) => m[1].toLowerCase()));
    for (const t of tags) if (!ALLOWED_TAGS.includes(t)) err(`${p.file}: gövdede izin verilmeyen <${t}> etiketi`);
  } catch (e) {
    err(e.message);
  }
}

for (const w of warnings) console.log('uyarı ', w);
if (errors.length) {
  for (const e of errors) console.log('HATA  ', e);
  console.log(`\n${errors.length} hata bulundu.`);
  process.exit(1);
}
console.log(`Denetim tamam: ${ids.length} sayfa × ${LANGS.length} dil, ${owners.size} görsel ve ikon.`);
