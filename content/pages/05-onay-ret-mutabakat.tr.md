---
id: onay-ret-mutabakat
order: 5
lang: tr
title: "Onay/Ret ve Mutabakat Portalı"
slug: onay-ret-ve-mutabakat-portali
summary: "Çalışanlarınız ve tedarikçileriniz gönderdiğiniz belgeyi iletideki bağlantıdan onaylasın ya da gerekçesiyle reddetsin; yanıtları SAP'de izleyin."
seo: "KEP ve e-posta iletilerine Onayla/Reddet bağlantıları, tedarikçi mutabakat portalı, imzalı belgenin geri alınması ve SAP'de yanıt takibi."
tags: [KEP, E-İmza, Portal]
related: [ik-gonderimleri, e-imza, delil-raporlama]
cmsNote: "Yeni kayıt"
---

## Belgeye Yanıt, Tek Bağlantıyla

Bir belgeyi göndermek çoğu zaman yetmez; karşı tarafın belgeyi kabul edip etmediğini de bilmek gerekir. Onay/Ret çözümüyle KEP ya da e-posta iletisine güvenli bağlantılar eklenir. Alıcı bağlantıyı açar, iletideki doğrulama kodunu girer ve yanıtını verir. Kurulum, kullanıcı adı ya da şifre gerekmez.

## Çalışan Onayı

- Bordro gibi belgelerin iletisine Onayla ve Reddet bağlantıları eklenir.
- Çalışan iletideki 6 haneli kodla doğrulama yapar; onayda isterse yorum, retde gerekçesini yazar.
- Geri bildirim verildikten sonra değiştirilemez ve bağlantılar kapanır. Süresi dolan bağlantılar çalışanı İK birimine yönlendirir.
- Belge yeniden gönderilirse eski bağlantılar iptal edilir, yeni iletiyle yeniden geri bildirim istenir.

![Çalışanın telefondan belgeyi onaylaması](img:onay-ret-telefon)

Tüm yanıtlar takip raporunda toplanır: kim onayladı, kim reddetti, kim henüz yanıt vermedi. Ret gerekçeleri listede okunur, sonuçlar Excel'e aktarılır.

![Onay takip raporu](img:onay-takip)

## Tedarikçi Mutabakatı

Cari hesap mutabakatları SAP'de hazırlanır. Tedarikçinin vergi numarasına kayıtlı KEP adresi KEP rehberinden bulunur ve mutabakat KEP ile gönderilir; KEP adresi yoksa e-posta ile iletilir. İki kanal da aynı güvenli portala bağlanır. Tedarikçi portalda:

- mutabakat formunu görüntüler ve indirir,
- **Onay**, **Ret** ya da **İlgili Kişi Değilim** yanıtlarından birini verir,
- onayda belgeyi e-imza, mobil imza ya da ıslak imzayla imzalayıp portala yükler; birden fazla imza gereken belgeler de desteklenir,
- kendisine gönderilmiş önceki mutabakatları ve sonuçlarını görür.

![Mutabakat portalında yanıt ekranı](img:mutabakat-portali)

![Onay sonrası imza seçenekleri](img:mutabakat-imza-secenekleri)

SAP tarafındaki süreç takip raporu, her mutabakatın hangi kanaldan kime gönderildiğini, ne zaman yanıtlandığını ve güncel durumunu gösterir. Bu yapı içecek sektöründe tedarikçi mutabakatlarında kullanılmaktadır.

Onay/Ret ve mutabakat portalı, KEP çözümüne ek modül olarak devreye alınır.
