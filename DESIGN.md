---
name: TearApart
description: Dersleri gün gün küçük adımlara bölen, suçlamasız çalışma takvimi
colors:
  petrol: "#1e5460"
  petrol-derin: "#0e3642"
  petrol-sis: "#e5f0f2"
  petrol-pus: "#b9d6da"
  tilki-turuncu: "#fe7958"
  tilki-sis: "#ffe6dd"
  tilki-pus: "#ffcbb9"
  krem-zemin: "#f6f5f0"
  kagit-beyaz: "#ffffff"
  gece-lacivert: "#0e3642"
  sisli-gri: "#4f6a70"
  buz-cizgi: "#d5e2e4"
  kiremit: "#a8432f"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "40px"
    fontWeight: 600
    lineHeight: 1.25
  headline:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: 1.3
  title:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "26px"
    fontWeight: 600
    lineHeight: 1.375
  body:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  body-large:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
  timer:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "48px"
    fontWeight: 600
    lineHeight: 1
    fontFeature: "\"tnum\""
rounded:
  kart: "14px"
  hap: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "24px"
  xxl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.petrol}"
    textColor: "{colors.kagit-beyaz}"
    typography: "{typography.body-large}"
    rounded: "{rounded.kart}"
    padding: "16px"
    width: "100%"
  button-primary-active:
    backgroundColor: "{colors.petrol-derin}"
  button-secondary:
    backgroundColor: "{colors.kagit-beyaz}"
    textColor: "{colors.petrol}"
    rounded: "{rounded.kart}"
    padding: "16px"
  button-text:
    textColor: "{colors.sisli-gri}"
    padding: "8px 0"
  choice-chip:
    backgroundColor: "{colors.petrol-sis}"
    textColor: "{colors.petrol-derin}"
    rounded: "{rounded.kart}"
    padding: "12px 0"
  card:
    backgroundColor: "{colors.kagit-beyaz}"
    textColor: "{colors.gece-lacivert}"
    rounded: "{rounded.kart}"
    padding: "20px"
  note-calm:
    backgroundColor: "{colors.petrol-sis}"
    textColor: "{colors.gece-lacivert}"
    rounded: "{rounded.kart}"
    padding: "16px"
  input:
    backgroundColor: "{colors.kagit-beyaz}"
    textColor: "{colors.gece-lacivert}"
    typography: "{typography.body-large}"
    rounded: "{rounded.kart}"
    padding: "12px 16px"
  meter:
    backgroundColor: "{colors.petrol-sis}"
    rounded: "{rounded.hap}"
    height: "8px"
  nav-bar:
    backgroundColor: "{colors.kagit-beyaz}"
    textColor: "{colors.sisli-gri}"
    padding: "16px 0"
---

# Design System: TearApart

## Overview

**Creative North Star: "Tilkinin Rehberi" (The Fox's Field Guide)**

TearApart, logodaki tilkinin elinde tuttuğu küçük bir saha rehberi gibi davranır: sıcak bir krem kâğıt, gece laciverdi mürekkep, yolu gösteren derin bir petrol rengi ve yalnızca oyun anlarında yanan tilki turuncusu. Rehber öğrenciye bütün haritayı değil, bir sonraki adımı gösterir; sesi sakin, biraz muzip, asla azarlamaz.

Yoğunluk düşük, tek sütun ve telefon genişliğinde (en fazla 448px). Ekranın merkezinde hep tek bir kart ve tek bir dolu eylem durur; geri kalan her şey ince çizgili, gölgesiz beyaz kartlarda ikinci planda kalır. Başlıklar Fraunces'ın yumuşak serifleriyle kişilik taşır, metin Atkinson Hyperlegible Next ile okunabilirliğe adanmıştır.

Oyun katmanı (boss, piyon, toz olan kart, kupa barı) bu sakin masanın üstüne küçük bir sahne kurar. Bileşen yönü dokunsal ve oyunsu: dokunulan şey dokunulduğunu hissettirmeli. Bugünkü uygulama düzdür; yeni bileşenler basılma hissini (göçme, kalın kenar) bu sakin paletin içinde eklemelidir.

**Key Characteristics:**
- Krem zemin üstünde beyaz, ince çizgili, gölgesiz kartlar.
- Ekran başına tek dolu petrol buton; ikincil eylemler altı çizili soluk metin.
- Turuncu yalnızca oyun anlarında; üstüne yazı konmaz.
- Fraunces başlıklar, Atkinson metin; Türkçe karakterler için latin-ext.
- Animasyon anlam taşır (vuruş, toz olma, kayan plan) ve reduced-motion'da kapanır.

## Colors

Sıcak krem bir kâğıt, üstünde petrol ve gece laciverdi mürekkep; tilki turuncusu nadir bir kıvılcım.

### Primary
- **Rehber Petrolü** (#1e5460): ana eylem butonu, dolu ilerleme barları, aktif sekme, seçili durumlar. Beyaz yazıyla 8,4:1.
- **Derin Petrol** (#0e3642): basılı ana buton, seçili seçim kutucuğunun yazısı, bilgi kutusundaki bağlantılar.
- **Petrol Sisi** (#e5f0f2): sakin bilgi kutuları ("Dün olmadı, sorun değil…", düşük enerji), boş bar izleri, seçili kutucuk zemini.
- **Petrol Pusu** (#b9d6da): seçim kutucuklarının kenarı, seçili kartların çerçevesi.

### Secondary
- **Tilki Turuncusu** (#fe7958): bossun can çubuğu ve takvimdeki sınav etiketinin çerçevesi. Oyun ve sınav anı demektir.
- **Tilki Sisi** (#ffe6dd) ve **Tilki Pusu** (#ffcbb9): takvimde ikinci dersin blokları (zemin ve kenar), petrol tonlu birinci dersten ayırmak için.

### Neutral
- **Krem Zemin** (#f6f5f0): sayfa zemini ve tarayıcı tema rengi.
- **Kâğıt Beyazı** (#ffffff): kartlar, girişler, alt menü.
- **Gece Laciverdi** (#0e3642): bütün gövde metni ve başlıklar.
- **Sisli Gri** (#4f6a70): ikincil metin, açıklamalar, pasif sekme, metin butonları. Krem zemin üstünde 5,3:1.
- **Buz Çizgi** (#d5e2e4): kart kenarları, ayırıcılar, alt menü üst çizgisi, kesikli "henüz değil" kenarları.

### Feedback
- **Kiremit** (#a8432f): yalnızca form hatası (hatalı alanın kenarı ve altındaki not). Beyazda 6:1, krem zeminde 5,5:1. Turuncudan ayrı ve daha koyu; oyun rengi değildir. Hata mesajı her zaman ne yapılacağını söyler, suçlamaz.

### Named Rules
**The Tilki Kıvılcımı Rule.** Turuncu yalnızca oyun ve sınav anlarında görünür (boss canı, sınav etiketi) ve üstüne asla yazı konmaz. Bir ekranın %5'ini geçmez.

**The Tek Mürekkep Rule.** Metin her zaman Gece Laciverdi ya da Sisli Gri'dir; renkli zemin üstünde gri metin kullanılmaz. Petrol Sisi kutularında metin Gece Laciverdi kalır.

## Typography

**Display Font:** Fraunces (Georgia, serif yedeği)
**Body Font:** Atkinson Hyperlegible Next (system-ui yedeği)

**Character:** Fraunces'ın yumuşak, hafif eğlenceli serifleri rehberin kişiliğini taşır; Atkinson Hyperlegible Next ise okumakta zorlanan göz için harfleri birbirinden ayırır. İkisi de `latin-ext` ile Türkçe karakterleri doğru çizer.

### Hierarchy
- **Display** (600, 40px, 1.25): yalnızca kurulumdaki "TearApart" adı.
- **Headline** (600, 28-32px, 1.3): ekran başlıkları (İlerleme, Takvim, kurulum adımları 32px).
- **Title** (600, 26px, 1.375): Bugün kartındaki sıradaki adımın metni; ekrandaki en önemli cümle.
- **Timer** (600, 48px, 1, tabular rakamlar): çalışan zamanlayıcı.
- **Body Large** (400, 18px): giriş alanları, ana buton yazısı, açıklama paragrafları.
- **Body** (400, 16px, 1.5): gövde metni, kart içerikleri.
- **Label** (400-700, 14px): ikincil bilgi, meta satırları ("~15 dk · s. 1-12"), bölüm başlıkları kalın.
- **Caption** (12px, yalnızca takvim meta satırı ve kupa eşikleri 11px).

### Named Rules
**The Serif Konuşur Rule.** Fraunces yalnızca başlıklarda, adım metninde ve büyük sayılarda (odak puanı, zamanlayıcı) kullanılır; düğme, etiket ve gövde metni her zaman Atkinson'dır.

## Layout

Tek sütun, telefon öncelikli: içerik en fazla 448px genişliğinde ortalanır, yan boşluk 24px. Ekranlar üstte başlık, ortada dikey akan kartlar (aralarında 20-28px), altta yapışkan üç sekmeli menü düzenindedir. Kart içi boşluk 16-20px, öğeler arası 8-12px. İkili bilgi kartları (odak puanı + haftalık halka, tahmin isabeti + verimli saat) iki eşit sütunda yan yana durur. Takvim günleri 72px'lik tarih sütunu ve içerik sütunundan oluşan bir ızgaradır. Masaüstünde de aynı dar sütun korunur; ayrı bir masaüstü düzeni yoktur.

## Elevation & Depth

Sistem tamamen düzdür: gölge yoktur. Derinlik ton katmanlarıyla verilir: Krem Zemin → Kâğıt Beyazı kart (1px Buz Çizgi kenar) → Petrol Sisi vurgu kutusu. Seçili ya da kazanılmış öğeler zemin rengini Petrol Sisi'ne, kenarını Petrol Pusu'na çevirir; henüz kazanılmamış öğeler kesikli kenar ve soluk (gri tonlu) simgeyle gösterilir.

### Named Rules
**The Düz Kâğıt Rule.** Hiçbir yüzeye gölge verilmez. Öne çıkarmak için ton (Petrol Sisi) ve kenar kalınlığı (2px) kullanılır.

## Shapes

Tek bir köşe dili: her kart, buton, giriş, seçim kutucuğu ve takvim bloğu 14px yumuşak köşelidir. İlerleme barları, "Yeni" etiketi ve kupa barı tam yuvarlak (hap) uçludur. Kenarlar 1px (sakin kart) ya da 2px (giriş alanı, seçim kutucuğu, sınav etiketi, seçili piyon) olur. Karakter çizimleri (piyon, boss) yuvarlak, dolgun SVG silüetlerdir.

## Components

### Buttons
Tek dolu buton ekranın kararıdır; geri kalanı geri çekilir.
- **Shape:** yumuşak köşe (14px), tam genişlik.
- **Primary:** Rehber Petrolü zemin, beyaz kalın 18px yazı, 16px dikey boşluk. Basılıyken Derin Petrol.
- **Secondary:** beyaz zemin, 2px petrol kenar ve petrol yazı ("Devam et" molada).
- **Text:** Sisli Gri, altı çizili, 8px dikey boşluk ("Odağım dağıldı", "Bugün enerjim düşük", "Kayıt olmadan demoyu dene").
- **Direction:** dokunsal ve oyunsu; yeni butonlar basınca hafifçe göçmeli (ör. 1-2px aşağı, daha koyu ton), gölge eklemeden.

### Chips
- **Style:** seçim kutucukları (süre tahmini 5/10/15/20, gün, piyon). Petrol Sisi zemin, 2px Petrol Pusu kenar, Derin Petrol kalın yazı.
- **State:** seçili olan Petrol kenar ve `aria-pressed`; seçili piyon Petrol kenar + Petrol Sisi zemin.

### Cards / Containers
- **Corner Style:** 14px.
- **Background:** Kâğıt Beyazı; sakin mesajlar Petrol Sisi.
- **Shadow Strategy:** yok (bkz. Elevation & Depth).
- **Border:** 1px Buz Çizgi.
- **Internal Padding:** 16px (bilgi kartı), 20px (Bugün adım kartı).

### Inputs / Fields
- **Style:** Kâğıt Beyazı zemin, 2px Buz Çizgi kenar, 14px köşe, 18px metin, üstte kalın etiket, altta 14px Sisli Gri not.
- **Focus:** kenar Rehber Petrolü'ne döner.
- **Error / Disabled:** hatalı alanın kenarı ve altındaki not Kiremit; devre dışı onay kutusu %50 saydam ve `cursor-not-allowed`, altında ne yapılması gerektiğini söyleyen not ("Önce yukarıdaki metni aç.").

### Navigation
- **Style:** alt menüde yapışkan üç eşit sekme (Bugün · Takvim · İlerleme), beyaz zemin, üstte 1px Buz Çizgi. Pasif sekme Sisli Gri 16px, aktif sekme kalın Rehber Petrolü ve `aria-current="page"`. Bilerek üç sekme: az seçenek.

### Arena (signature)
Bugün ekranının üstündeki oyun sahnesi: beyaz kart içinde ders ve sınav adı, Tilki Turuncusu boss can çubuğu (8px hap), altta piyon (öğrencinin seçtiği renk) ve gri-yeşil boss. Boss boşta "nefes alır"; adım bitince piyon bossa atılır, boss sarsılır, adım kartı toz olup dağılır ve "+puan" yukarı süzülür.

### Kupa Barı (signature)
İlerleme ekranında son kazanılan kupadan sıradakine giden 16px kalınlığında hap bar; açılışta 1 saniyede boştan dolar. Altında altı kupa (bronz → efsane) emojiyle sıralanır; kazanılmayanlar %25 saydam ve gri tonlu. Bar asla geri gitmez.

## Do's and Don'ts

### Do:
- **Do** her ekranda tek dolu Rehber Petrolü buton kullan; diğer eylemleri Sisli Gri altı çizili metne çevir.
- **Do** sakin mesajları (kaçırılan gün, düşük enerji) Petrol Sisi kutusunda, 16px boşlukla ve suçlamasız dille göster.
- **Do** kazanılmamış ödülü kesikli Buz Çizgi kenar ve gri tonlu simgeyle göster, gizleme.
- **Do** her animasyonu `prefers-reduced-motion` altında kapat (globals.css bunu zaten yapıyor).
- **Do** ilerleme ve sayaçları `role="meter"` / `role="timer"` ve okunabilir etiketle işaretle; WCAG 2.2 AA kontrastını koru.

### Don't:
- **Don't** Tilki Turuncusu üstüne yazı koyma ya da onu oyun dışı (normal buton, uyarı) için kullanma.
- **Don't** gölge ekleme; derinliği ton ve kenarla ver.
- **Don't** kırmızı, ceza ya da kayıp hissi veren renk ve dil kullanma (puan kaybı, sıfırlanan seri, kızan uyarı yok).
- **Don't** Fraunces'ı düğme, etiket ya da uzun gövde metninde kullanma.
- **Don't** Bugün ekranında birden fazla adımı ya da bütün planı aynı anda gösterme.
