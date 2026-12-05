---
name: TearApart
description: Dersleri gün gün küçük adımlara bölen, suçlamasız çalışma takvimi
colors:
  kagit: "#fbfcff"
  izgara: "#e1eaf7"
  kenar-pembesi: "#ff6fb5"
  kagit-beyazi: "#ffffff"
  murekkep: "#1f3c9c"
  murekkep-derin: "#14213d"
  murekkep-sisi: "#eef3fc"
  murekkep-pusu: "#b8c8ea"
  cizgi: "#cddcf0"
  silik-murekkep: "#4a5878"
  fosfor-sari: "#fff04a"
  fosfor-pembe: "#ff6fb5"
  pembe-sis: "#ffe3f1"
  pembe-pus: "#ffb3d9"
  kiremit: "#a8432f"
typography:
  display:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "36px"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.01em"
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
  karalama:
    fontFamily: "Patrick Hand, cursive"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.2
rounded:
  kart: "12px"
  kutucuk: "6px"
  hap: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.murekkep}"
    textColor: "{colors.kagit-beyazi}"
    typography: "{typography.body-large}"
    rounded: "{rounded.kart}"
    padding: "16px"
    width: "100%"
  button-secondary:
    backgroundColor: "{colors.kagit-beyazi}"
    textColor: "{colors.murekkep}"
    rounded: "{rounded.kart}"
    padding: "16px"
  button-text:
    textColor: "{colors.silik-murekkep}"
    padding: "4px 0"
  choice-tile:
    backgroundColor: "{colors.kagit-beyazi}"
    textColor: "{colors.murekkep-derin}"
    rounded: "{rounded.kart}"
    padding: "12px 0"
  choice-tile-selected:
    backgroundColor: "{colors.fosfor-sari}"
    textColor: "{colors.murekkep-derin}"
  card:
    backgroundColor: "{colors.kagit-beyazi}"
    textColor: "{colors.murekkep-derin}"
    rounded: "{rounded.kart}"
    padding: "12px"
  note-calm:
    backgroundColor: "{colors.murekkep-sisi}"
    textColor: "{colors.murekkep-derin}"
    rounded: "{rounded.kart}"
    padding: "12px 16px"
  exam-divider:
    backgroundColor: "{colors.pembe-sis}"
    textColor: "{colors.murekkep-derin}"
    rounded: "{rounded.kart}"
    padding: "8px 12px"
  input:
    backgroundColor: "{colors.kagit-beyazi}"
    textColor: "{colors.murekkep-derin}"
    typography: "{typography.body-large}"
    rounded: "{rounded.kart}"
    padding: "12px 16px"
  meter-progress:
    backgroundColor: "{colors.kagit-beyazi}"
    height: "20px"
  meter-boss:
    backgroundColor: "{colors.kagit-beyazi}"
    height: "16px"
  nav-bar:
    backgroundColor: "{colors.kagit-beyazi}"
    textColor: "{colors.silik-murekkep}"
    padding: "16px 0"
---

# Design System: TearApart

## Overview

**Creative North Star: "Kareli Defter" (The Grid Notebook)**

TearApart, Türk üniversite öğrencisinin spiralli kareli defteridir. Plan o deftere mavi tükenmezle yazılmış gibi durur; biten iş fosforlu kalemle işaretlenir; sınav, kahramanın karşısındaki sinirli boğa bosstur. Rehber tilki (logo) sayfa kenarından yorum yapar. Ton sakin ve suçlamasızdır, ama sayfa canlıdır: çalışma bir oyuna, oyun da kendi defterine dönüşür.

Ekranlar tek sütun ve telefon genişliğindedir (en fazla 448px). Her sayfanın solunda defterin pembe kenar çizgisi akar, içerik çizginin sağında başlar. Sayfanın sahibi tek öğedir: Bugün'de boss ve tek adım, İlerleme'de kazanılan kupa. Hiyerarşi yalnızca ölçek ve ağırlıkla kurulur: tek yazı ailesi, başlıklar en kalın kesiminde.

Bu dünya bir önceki "Tilkinin Rehberi" görünümünün (krem zemin, Fraunces serif, petrol yeşili) yerini aldı; tilki logosu ve suçlamasız ses korunarak taşındı.

**Key Characteristics:**
- Beyaz kâğıt üstünde silik mavi kare ızgara ve solda pembe kenar çizgisi.
- Tek mürekkep: tükenmez mavisi metin vurgusu, kontür ve ana eylem.
- Fosforlu sarı ilerleme ve seçim; fosforlu pembe yalnızca boss ve sınav.
- Gölge yok; basılabilir öğeler kalın alt kenarla durur ve basınca göçer.
- Kupa ve rozet tükenmezle çizilmiş SVG; emoji yok. Kahramanlar dört maskot (aslan, kartal, panter, karga), boss bir boğa; birbirlerine bakarlar.
- El yazısı yalnızca karalama notlarında ("%58 hasar!", tilkinin yorumu).

## Colors

Beyaz kareli kâğıt, mavi tükenmez mürekkep ve iki fosforlu kalem.

### Primary
- **Tükenmez Mavisi** (#1f3c9c): ana buton, kontürler, bar ve kutucuk kenarları, aktif sekme, karalama notları. Beyazla 9,6:1.
- **Derin Mürekkep** (#14213d): bütün gövde metni ve başlıklar; basılabilir öğelerin alt kenarı.
- **Mürekkep Sisi** (#eef3fc): sakin bilgi kutuları (kaçırılan gün, düşük enerji), Bugün satırı vurgusu, sohbette tilkinin balonu.
- **Mürekkep Pusu** (#b8c8ea): kazanılmamış kupa ve rozetlerin kesikli kontürü, gelecek durakların kesikli çizgisi.

### Secondary
- **Fosfor Sarı** (#fff04a): ilerleme barları, işaretlenmiş hafta kutucukları, seçili seçim kutucuğu, geçilmiş kurulum durakları, rozet madalyası, metin seçimi. Üstüne yalnızca Derin Mürekkep yazılır (13,5:1).
- **Fosfor Pembe** (#ff6fb5): boss can şeridi, sınav ayracının kenarı, yeni rozet noktası. Defterin kenar çizgisi de bu renktir.
- **Pembe Sis** (#ffe3f1) / **Pembe Pus** (#ffb3d9): sınav ayracının zemini; takvimde ikinci dersin blokları.

### Neutral
- **Kâğıt** (#fbfcff): sayfa zemini.
- **Izgara** (#e1eaf7): 16px kare ızgara çizgileri; silik kalır, okunurluğa karışmaz.
- **Kâğıt Beyazı** (#ffffff): kartlar, girişler, alt menü.
- **Silik Mürekkep** (#4a5878): ikincil metin, meta satırları, metin butonları. Kâğıtta 6,9:1.
- **Çizgi** (#cddcf0): kart ve giriş kenarları, ayırıcılar.

### Feedback
- **Kiremit** (#a8432f): yalnızca form hatası (hatalı alan kenarı ve notu). Kâğıtta 5,8:1. Oyun rengi değildir; hata mesajı ne yapılacağını söyler, suçlamaz.

### Named Rules
**The İki Fosfor Rule.** Sarı ilerleme ve seçim demektir, pembe boss ve sınav demektir. İkisi asla rol değiştirmez ve fosfor üstüne yalnızca Derin Mürekkep yazılır.

**The Tek Mürekkep Rule.** Her kontür, kenar ve vurgu Tükenmez Mavisi'dir; ikinci bir vurgu rengi (yeşil, mor, turuncu) eklenmez.

## Typography

**Body Font:** Atkinson Hyperlegible Next (system-ui yedeği)
**Display Font:** aynı aile, 800 ağırlık
**Karalama Font:** Patrick Hand (latin-ext; Türkçe karakterli)

**Character:** Okumakta zorlanan göz için tasarlanmış tek bir yazı; başlıklarda en kalın kesimi defter başlığı gibi kararlı durur. El yazısı yalnızca deftere düşülmüş notlar için.

### Hierarchy
- **Display** (800, 36px): kurulumda "TearApart" ve "Planın hazır".
- **Headline** (800, 28-32px): ekran başlıkları.
- **Title** (800, 30px, 1.12): Bugün'deki sıradaki adım; ekrandaki en önemli cümle.
- **Section** (800, 20px): bölüm başlıkları ("Sınav bossları", "Bu hafta").
- **Body Large** (400, 18px): girişler, ana buton, açıklamalar.
- **Body** (400, 16px, 1.5): gövde metni.
- **Label** (400-700, 12-14px): meta satırları, takvim blok altları.
- **Karalama** (Patrick Hand, 18-24px): hasar notu, tilkinin yorumu, "boss savaşına 9 gün", "işte bu!".
- **Sayaç** (800, 60px, tabular): çalışan zamanlayıcı.

### Named Rules
**The Tek Aile Rule.** Bütün arayüz tek yazı ailesidir; hiyerarşi ölçek ve ağırlıktan gelir. El yazısı hiçbir zaman düğme, etiket ya da bilgi taşıyan metin olmaz; yalnızca karalamadır.

**The Etiketsiz Başlık Rule.** Başlığın üstüne küçük etiket (kicker) konmaz; bağlam bilgisi başlığın altındaki meta satırına gider.

## Layout

Tek sütun, telefon öncelikli, en fazla 448px ortalanmış. Sayfa iskeleti `DefterSayfasi`: üst 24px, sol 40px (kenar çizgisi 24px'te), sağ 20px; bölümler arası 24px. Alt menü yapışkan üç sekme. İkili bilgi kartları iki eşit sütun. Takvim günleri 72px tarih sütunu ve içerik sütunu; boş günler "N gün boş" satırına katlanır. Kurulumun üstünde 5 duraklı yol göstergesi. Masaüstünde ayrı düzen yok; aynı dar sütun.

## Elevation & Depth

Sistem düzdür: hiçbir yüzeye gölge verilmez. Derinlik üç katmanla gelir: Kâğıt (ızgaralı) → Kâğıt Beyazı kart (2px Çizgi kenar) → Mürekkep Sisi ya da fosfor vurgusu. Basılabilir öğeler (ana buton, seçili kutucuk, hızlı cevaplar) 4px Derin Mürekkep alt kenarla "kalkık" durur; basınca 3px aşağı göçer ve kenar 1px'e iner.

### Named Rules
**The Göçen Düğme Rule.** Dokunulabilir olanın altında kalın mürekkep kenarı vardır ve basınca göçer; gölgeyle yükseltme yoktur.

## Shapes

Kartlar, girişler, butonlar ve kutucuklar 12px köşeli; hafta kutucukları 6px; barlar köşesiz (cetvelle çizilmiş gibi) ve 2px mavi çerçeveli; duraklar ve hızlı cevaplar tam yuvarlak. Kenar kalınlığı 2px. Kazanılmamış ya da gelecek her şey kesikli kenarlıdır. Karakter çizimleri yuvarlak, dolgun silüetler; tükenmez çizgisi 3px.

## Components

### Buttons
- **Primary:** Tükenmez Mavisi zemin, beyaz kalın 18px, 16px boşluk, tam genişlik, 4px Derin Mürekkep alt kenar; basınca göçer. Ekran başına bir tane.
- **Secondary:** beyaz zemin, 2px mavi kenar ve mavi yazı ("Devam et", süre tahmini düğmeleri).
- **Text:** Silik Mürekkep, altı çizili (4px boşluklu): "Bugün enerjim düşük", "Odağım dağıldı", "Geri".

### Chips
- **Seçim kutucuğu:** beyaz zemin, 2px Çizgi kenar; seçiliyken Fosfor Sarı zemin, mavi kenar ve göçen alt kenar (`aria-pressed`).
- **Hızlı cevap (sohbet):** hap biçimi, 2px mavi kenar, mavi kalın yazı, göçen alt kenar.

### Cards / Containers
- **Kart:** Kâğıt Beyazı, 2px Çizgi kenar, 12px köşe, gölgesiz.
- **Sakin not:** Mürekkep Sisi zemin, kenarsız.
- **Sınav ayracı:** Pembe Sis zemin, 2px Fosfor Pembe kenar, küçük boss ve el yazısı "boss savaşına N gün".

### Inputs / Fields
- **Stil:** beyaz zemin, 2px Çizgi kenar, 12px köşe, 18px metin, üstte kalın etiket, altta 14px not.
- **Focus:** kenar Tükenmez Mavisi; klavye odağında 3px mavi dış çizgi.
- **Hata / Kapalı:** kenar ve not Kiremit; kapalı onay kutusu %50 saydam ve ne yapılacağını söyleyen not.

### Navigation
- **Alt menü:** üç eşit sekme (Bugün · Takvim · İlerleme), beyaz zemin, üstte çizgi; aktif sekme kalın Tükenmez Mavisi, `aria-current="page"`.
- **Yol göstergesi (kurulum):** 5 numaralı durak; geçilen fosfor, şimdiki dolu mavi, gelecek kesikli; sonda küçük boss.

### Boss Sahnesi (signature)
Bugün ekranının odağı: ders ve kalan gün, 16px pembe can şeridi (mavi çerçeve), altında taban çizgisi üstünde öğrencinin maskotu ve boğa boss (kahramana bakar), aralarında el yazısıyla "%58 hasar!". Boss boşta nefes alır; adım bitince maskot atılır, boss sarsılır, adım metni toz olup dağılır ve "+puan" karalama gibi süzülür.

### Seviye ve Kupalar (signature)
İlerleme'nin başı: kazanılan son kupa büyük (seviyenin renginde dolu SVG), büyük odak puanı, sıradaki kupaya giden 20px fosfor sarı bar (açılışta dolar, asla geri gitmez), altı kupa sırası (kazanılmayan kesikli), altında tilkinin el yazısıyla yorumu.

### Hafta Kutucukları
Hedef gün kadar 40px kutucuk; çalışılan günler Fosfor Sarı zemin ve mavi tik, kalanlar kesikli. Halka değil, işaretlenen defter kutucuğu.

## Do's and Don'ts

### Do:
- **Do** her sayfayı `DefterSayfasi` ile kur: kenar çizgisi ve sol boşluk her ekranda aynı.
- **Do** ekran başına tek dolu Tükenmez Mavisi buton kullan; diğer eylemleri altı çizili Silik Mürekkep metne çevir.
- **Do** ilerlemeyi Fosfor Sarı, boss ve sınavı Fosfor Pembe ile göster (İki Fosfor kuralı).
- **Do** kazanılmamış ödülü ve gelecek adımı kesikli kenarla göster, gizleme.
- **Do** her animasyonu `prefers-reduced-motion` altında kapat ve içeriği hiçbir zaman görünmez başlatma.
- **Do** sayaç ve ölçerleri `role="timer"` / `role="meter"` ve okunur etiketle işaretle; WCAG 2.2 AA kontrastını koru.

### Don't:
- **Don't** gölge ekleme; derinliği ton, kenar ve göçen alt kenarla ver.
- **Don't** emoji ya da unicode simgeyi ikon yerine kullanma; kupa ve rozet çizilmiş SVG'dir; maskotlar ve boss şeffaf arka planlı görsellerdir (frontend/public/maskot).
- **Don't** başlık üstüne küçük etiket koyma.
- **Don't** kırmızı, ceza ya da kayıp hissi veren renk ve dil kullanma (puan kaybı, sıfırlanan seri, kızan uyarı yok).
- **Don't** fosfor üstüne beyaz ya da gri yazı koyma.
- **Don't** Bugün ekranında birden fazla adımı ya da bütün planı aynı anda gösterme.
- **Don't** yapay zekâ kullanım notunu bir açılır bölümün içine saklama; kayıtta her zaman görünür.
