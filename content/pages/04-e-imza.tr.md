---
id: e-imza
order: 4
lang: tr
title: "E-İmza ve Mobil İmza"
slug: e-imza-ve-mobil-imza
summary: "Belgeleri SAP GUI, SAP Fiori, SAP BTP ve web portallarınızdan nitelikli e-imza ya da mobil imza ile imzalayın; ödeme talimatlarını bankaya güvenle iletin."
seo: "SAP içinde nitelikli e-imza ve mobil imza: toplu imzalama, ödeme talimatı imzalama, SFTP ile bankaya iletim ve imza doğrulama."
tags: [E-İmza, Mobil İmza, SAP Fiori, SAP BTP]
related: [belge-dogrulama, onay-ret-mutabakat, kep-ve-e-imza]
cmsNote: "Yeni kayıt"
---

## Belgeleriniz SAP'den Çıkmadan İmzalanır

Nitelikli elektronik imza, 5070 sayılı Elektronik İmza Kanunu'na göre ıslak imzayla aynı hukuki sonucu doğurur. Çözümümüz imzalamayı SAP süreçlerinizin içine taşır: belge SAP'de oluşur, kullanıcı imzalar, imzalı belge kaydedilir ve gerekiyorsa KEP ile ya da güvenli dosya aktarımıyla gönderilir.

![SAP GUI, SAP Fiori, SAP BTP ve web portallarından e-imza ve mobil imza akışı](img:eimza-kanallar)

## İmza Yöntemleri

- **E-imza kartı:** Bilgisayara takılı nitelikli elektronik sertifika ile imza. Toplu işlemlerde PIN kodu bir kez girilir, kalan belgeler kendiliğinden imzalanır.
- **Mobil imza:** Telefon numarası ve operatör seçilir, imza onayı kullanıcının telefonundan verilir.
- **Harici e-imza:** Başka bir imza aracıyla imzalanan belgeler yüklenir, imzası doğrulanarak kaydedilir.

![E-imza PIN penceresi](img:eimza-pin)

![Mobil imza ile imzalama](img:mobil-imza)

## Her Ortamda Aynı İmza Altyapısı

- **SAP GUI:** Mevcut raporlarınız ve çıktılarınız imzalanır, kullanıcı alışkın olduğu ekrandan ayrılmaz.
- **SAP Fiori:** Toplu imza, ilerleme takibi ve hata yönetimi tek uygulamada.
- **SAP BTP:** Bulut uygulamalarınız ve entegrasyon senaryolarınız aynı imza hizmetlerini kullanır.
- **Web portalları:** JavaScript tabanlı portallarınıza e-imza, mobil imza ve imza doğrulama eklenir; tedarikçi, bayi ya da çalışan portalınızda belge imzalatabilirsiniz.

## Ödeme Talimatlarının İmzalanması ve Bankaya İletilmesi

Toplu ödeme dosyaları ve talimat yazıları SAP içinde e-imza ile imzalanır, ardından SFTP üzerinden bankanın sunucusuna iletilir. Dosya kullanıcının bilgisayarına inmez, elle taşınmaz; kimin ne zaman imzaladığı ve gönderdiği kayıt altındadır. Bu yapı otomotiv sektöründe ödeme süreçlerinde kullanılmaktadır.

![Ödeme talimatının SAP'de imzalanıp SFTP ile bankaya iletilmesi](img:odeme-talimati-sftp)

## İmza Doğrulama

İmzalı belgeler aynı altyapıyla doğrulanır: imzanın geçerliliği, imzalayan kişi ve sertifika bilgileri kontrol edilir. Doğrulama, belgeye basılan karekodla herkese de açılabilir. [Belge Doğrulama](page:belge-dogrulama)

## Kullanım Alanları

- Sözleşmeler ve ekleri
- Ödeme dosyaları ve banka talimatları
- Bordro ve İK belgeleri
- Mutabakat formları
- Resmi yazılar ve dilekçeler
