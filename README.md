# smod.com.tr · KEP ve E-İmza Çözümleri sayfaları

smod.com.tr'deki **Çözümlerimiz** altında yayımlanacak 6 sayfanın içeriği, görselleri ve CMS'e aktarım önizlemesi.
Her sayfa Türkçe ve İngilizce hazırdır.

| # | Sayfa | TR bağlantı | EN bağlantı |
|---|-------|-------------|-------------|
| 1 | KEP ve E-İmza Çözümleri (ana sayfa) | `kep` | `kep-registered-email` |
| 2 | KEP ile İK Gönderimleri | `kep-ile-ik-gonderimleri` | `kep-hr-document-delivery` |
| 3 | KEP Delil Raporlama ve Takip | `kep-delil-raporlama` | `kep-evidence-reporting` |
| 4 | E-İmza ve Mobil İmza | `e-imza-ve-mobil-imza` | `e-signature-and-mobile-signature` |
| 5 | Onay/Ret ve Mutabakat Portalı | `onay-ret-ve-mutabakat-portali` | `approval-and-reconciliation-portal` |
| 6 | Belge Doğrulama | `belge-dogrulama` | `document-verification` |

Ana sayfa, sitedeki mevcut **KEP** kaydının yerine geçer: yeni kayıt açılmaz, mevcut kayıt güncellenir ve adresi aynı kalır.

## Çalıştırma

Gerekenler: Node.js 18 veya üzeri ve bilgisayarda kurulu Google Chrome (görseller Chrome ile çizilir, ayrıca tarayıcı indirilmez).

```bash
npm install
npm run all     # görselleri üretir, içeriği denetler, önizlemeyi oluşturur
npm start       # http://localhost:4310
```

Önizleme `http://localhost:4310` adresinde açılır. Kopyalama düğmeleri bu adreste çalışır; `dist/index.html` dosyasını doğrudan açmayın.

| Komut | Ne yapar |
|-------|----------|
| `npm run images` | Tüm görselleri ve ikonları `dist/images/` altına üretir. Tek görsel için: `node scripts/render-images.mjs onay-takip` |
| `npm run check` | İçerik denetimi (aşağıdaki kurallar) |
| `npm run build` | Önizlemeyi `dist/` altına oluşturur |
| `npm start` | Önizlemeyi açar |

## CMS'e aktarım

Önce alt sayfaları (2–6), en son ana sayfayı aktarın. Böylece ana sayfadaki "Ayrıntılı bilgi" bağlantıları ve ilgili çözümler, yayımlanmış sayfalara gider.

Her sayfa için:

1. **Görselleri yükleyin.** Sayfanın görselleri `dist/images/<sıra-sayfa>/` klasöründedir (ör. `dist/images/02-ik-gonderimleri/`).
   Ekran görsellerinin `.webp` dosyasını, ana sayfadaki ikonların `.svg` dosyasını yükleyin. `.png` dosyaları yedektir.
2. **Adresleri girin.** Önizlemede sağdaki **Görseller** bölümünde her görselin altındaki kutuya, CMS'e yüklenen dosyanın adresini yapıştırın.
   Adresler tarayıcıda saklanır; TR ve EN sayfalar aynı görselleri kullandığı için bir kez girmeniz yeterlidir.
3. **Alanları kopyalayın.** Başlık, Bağlantı, Kısa Açıklama, SEO Açıklaması, Etiketler ve İlgili Çözümler alanlarını **Kopyala** düğmeleriyle CMS'teki karşılıklarına yapıştırın.
4. **Gövdeyi kopyalayın.** **Biçimli kopyala** ile alıp CMS metin düzenleyicisine yapıştırın. Düzenleyicide HTML kaynak görünümü kullanıyorsanız **HTML kopyala**yı seçin.
   Biçimli kopyada site içi bağlantılar tam adresle (`https://smod.com.tr/...`) gelir; HTML kopyada `/tr/...` biçiminde kalır.
   Adresi girilmemiş görseller gövdede `[GÖRSEL: dosya-adı]` satırı olarak çıkar; bu satırların yerine görseli CMS'ten ekleyebilir ya da adresleri girip gövdeyi yeniden kopyalayabilirsiniz.
5. Görsellerin alt metinleri gövdeyle birlikte gelir; ayrıca gerekirse **Alt metni kopyala** düğmesini kullanın.

Panelin üstündeki not, kaydın yeni mi yoksa güncelleme mi olduğunu gösterir.

## İçeriği değiştirme

Metinler `content/pages/` altındaki Markdown dosyalarındadır (`01-kep-ve-e-imza.tr.md`, `01-kep-ve-e-imza.en.md` …). Değişiklikten sonra `npm run all` çalıştırın.

Dosyanın başındaki alanlar:

| Alan | Açıklama |
|------|----------|
| `id` | Sayfa kimliği; TR ve EN dosyada aynıdır |
| `order` | Sıra (görsel klasörünün numarası) |
| `lang` | `tr` ya da `en` |
| `title`, `slug` | CMS'teki başlık ve bağlantı |
| `summary` | Kısa açıklama (en çok 200 karakter) |
| `seo` | SEO açıklaması (en çok 160 karakter) |
| `tags` | Etiketler |
| `related` | İlgili çözümler (sayfa kimlikleri) |
| `cmsNote` | Panelde görünen aktarım notu |

Gövdede kullanılabilenler: `##` ve `###` başlıklar, paragraflar, `-` listeler, `**kalın**` ve bağlantılar. Ayrıca:

- Ekran görseli: `![Alt metin](img:onay-takip)`
- İkon: `![](icon:onay)`
- Başka bir sayfaya bağlantı: `[Ayrıntılı bilgi](page:belge-dogrulama)`; adres, sayfanın diline göre otomatik yazılır.

## Görselleri değiştirme

Her ekran görseli `images/src/` altında tek bir HTML dosyasıdır (`onay-takip.html` → `smod-onay-takip.webp`).
Ortak görünüm `images/src/_shared.css` dosyasındadır.

- Boyut: dosyanın başındaki `<meta name="size" content="1200x700">`. Görseller 2 kat çözünürlükte çizilir; WebP 1600 piksel genişliğe indirilir.
- İkon: `<span data-icon="mail-check"></span>` ([Lucide](https://lucide.dev/icons) ikon adı).
- Karekod: `<span data-qr="https://..."></span>`; gerçek, okunabilir karekod üretilir.
- Ana sayfadaki 6 özellik ikonunun eşleşmesi `scripts/lib.mjs` içindeki `ICONS` listesindedir.

Görsellerdeki kişi ve şirket adları örnektir. Ekranların arayüz metinleri her iki dilde de Türkçe kalır.

## Denetim kuralları

`npm run check` şunları denetler, hata varsa durur:

- Müşteri adları, işlem kodları ve teknik terimler geçmez; fiyat, ücret, lisans gibi ifadeler kullanılmaz ("ücret bordrosu" gibi kullanımlar hariç).
- Örnek KEP adresleri `@hs03.kep.tr` alan adını kullanır.
- Gövde yalnız sitenin desteklediği etiketleri içerir: `h2`, `h3`, `p`, `ul`, `li`, `strong`, `a`, `img`.
- SEO açıklaması en çok 160, kısa açıklama en çok 200 karakterdir.
- Her sayfanın TR ve EN dosyası vardır; ikisi aynı görselleri aynı sırayla kullanır.
- Her ekran görselinin alt metni vardır ve dosyası üretilmiştir.
- İlgili çözümler ve sayfa bağlantıları var olan sayfalara gider.

## Klasör yapısı

```
content/pages/     sayfa metinleri (TR ve EN)
images/src/        görsel kaynakları (HTML), _shared.css, assets/ (SMOD logosu)
preview/           önizleme uygulaması (index.html, preview.css, app.js)
scripts/           render-images, check, build, serve
dist/              üretilen çıktı: images/, önizleme
```
