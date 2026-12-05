# DEHB'li üniversite öğrencileri için akademik asistan: uygulama akışı (v1)

Hazırlanma: 5 Aralık 2026. Takımın iş kanvasına ve sohbette alınan kararlara dayanıyor.
Kararlar: seviye sistemi şimdilik yok; oyunlaştırma dashboard'da ve günlük ekrandaki boss savaşında (5 Aralık, furkan). Takvim ayrı sekme. Teknik tasarım: [backend-tasarim.md](backend-tasarim.md).

**Problem cümlesi:** DEHB'li öğrenci konuyu bilmediği için değil, çalışmaya başlayamadığı, zamanı yanlış tahmin ettiği ve planı tutturamadığı için dersten kalıyor.

**Çözüm:** Dersleri gün gün, 10-15 dakikalık adımlara bölen, kaçırılan günde suçlamadan planı yeniden kuran ve çalışmayı oyunlaştıran kişisel akademik asistan.

---

## 1. Döngü

```
Kurulum: dersler + sınav tarihleri + ders PDF'leri + müsait saatler
        ↓
AI materyali konulara ve 10-15 dakikalık adımlara böler
        ↓
Sınav tarihinden geriye doğru gün gün plan (kod)
        ↓
Günlük ekran: "Bugün 3 adım, ~45 dk". Tek seferde tek adım gösterilir
        ↓
Adım: süre tahmini → zamanlayıcı → mini quiz (3 soru)
        ↓   ↘ "Odağım dağıldı" → adım küçülür ya da kısa mola
Kaçırılan gün → plan suçlamadan yeniden kurulur
        ↓
Dashboard (oyunlaştırma): puan, haftalık hedef, sınav yolları, rozetler
```

## 2. Kurulum (~5 dakika)

- Kayıt: **isim ve e-posta** (şifre yok, 5 Aralık kararı) ve rıza. **DEHB tanısı sorulmaz** (hem tanısız kullanıcıyı kapsar hem de özel nitelikli sağlık verisi tutulmamış olur).
- Ders adı, vize ve final tarihleri.
- Syllabus ve ders slaytları (PDF) yüklenir. AI konu listesini ve haftalara dağılımını çıkarır; öğrenci kontrol edip düzeltir.
- "Günde kaç dakika ayırabilirsin, hangi saatlerde kafan daha iyi çalışır, hangi günler müsaitsin?"

## 3. Bölme (AI)

Her konu somut adımlara ayrılır. Her adımın metni, türü (oku / özetle / soru çöz / tekrar), tahmini süresi, zorluğu ve PDF'teki sayfaları olur.

> Mikroiktisat, Bölüm 3: "Slayt 1-12'yi oku, talep esnekliği formülünü kendi cümlenle yaz (~15 dk)"

## 4. Gün gün plan (kod, AI değil)

- Sınav tarihinden geriye doğru dağıtılır. Sınavdan önceki gün tekrar günü olur, günlük kapasitenin %80'i doldurulur (boşluk payı).
- Süreler kişisel katsayıyla düzeltilir: öğrencinin adımları genelde 1,5 kat uzun sürüyorsa plan buna göre yapılır.
- Plan her gün bekleyen adımlardan baştan kurulur. Böylece kaçırılan gün ayrı bir durum değil, doğal olarak çözülüyor.

## 5. Günlük ekran

- Bütün plan değil, **yalnızca sıradaki adım** görünür.
- "Sence kaç dakika sürer?" → zamanlayıcı → gerçek süre kaydedilir.
- Adım bitince PDF'ten 3 soruluk mini quiz. Yanlış cevapta AI o kavramı basitçe tekrar anlatır.
- **"Odağım dağıldı":** adım 5 dakikalık küçük bir parçaya bölünür ya da 3 dakikalık mola önerilir. Ceza yok.
- **Boss savaşı:** her sınav bir boss; canı sınava hazırlıkla azalır. Biten her adım, öğrencinin seçtiği piyonun bossa bir vuruşudur; adım kartı toz olup dağılır. Avatar (piyon rengi) kurulumda seçilir, yalnızca cihazda tutulur.
- **Takvim (ayrı sekme):** bekleyen adımlar gün gün bloklar halinde. Bugün ekranından bakmadan çalışılabilir; isteyen bütün planı burada görür. Alt menü: Bugün · Takvim · İlerleme.

## 6. Kaçırılan gün

> "Dün olmadı, sorun değil. Planı kaydırdım; vizeye hâlâ yetişiyorsun, salı günü 20 dakika eklendi."

Takvim ekranında bloklar eski günlerinden yeni günlerine animasyonla kayar; "yapılmadı" gün bitince anlaşılır (ayrıca bir buton yok).

Artık sığmıyorsa önceliklendirme: AI syllabus'taki vurguya bakıp hangi konulara odaklanılacağını önerir ("Kalan 4 günde en çok ağırlığı olan 3 konuya odaklanalım"), öğrenci onaylar.

## 7. Dashboard = oyunlaştırma

| Öğe | Nasıl çalışır |
|---|---|
| Anlık ödül | Her adım bitince animasyon + odak puanı |
| Sınava giden yol | Her ders için "Vizeye 12 adım kaldı" + hazırlık yüzdesi (bitirilen adım + quiz başarısı) |
| Haftalık hedef halkası | Günlük seri yerine "Bu hafta 4 günden 3'ü tamam"; bir gün kaçınca hiçbir şey sıfırlanmaz |
| Tahmin oyunu | Süre tahmini gerçeğe ne kadar yakınsa o kadar bonus: "Tahmin isabetin %54 → %78" |
| Toparlanma rozetleri | "Odağım dağıldı dedin ama bitirdin", "Kaçırdığın günün ertesi geri döndün", "İlk sabah çalışması" |
| Sürpriz ödül | Ara sıra beklenmedik bonus puan (dozunda) |

Konmayacaklar: sıralama tablosu, puan kaybı, sıfırlanan seri, kızan bildirimler. Odak puanı demoda sadece sayı; harcama (tema, avatar kostümü) sonraya.

```
┌─────────────────────────────┐
│  Sıradaki adım              │
│  Mikroiktisat · Slayt 1-12  │
│  ~15 dk        [ Başla ]    │
├─────────────────────────────┤
│  Bu hafta  ◕ 3/4 gün        │
│  Odak puanı  ⭐ 340          │
├─────────────────────────────┤
│  Sınav yolları              │
│  Mikroiktisat  ●●●●●○○○ 62% │
│   Vize: 9 gün · 12 adım     │
│  İstatistik    ●●○○○○○○ 25% │
│   Vize: 14 gün · 20 adım    │
├─────────────────────────────┤
│  Tahmin isabetin  78% ↑     │
│  En iyi saatin  10:00-12:00 │
├─────────────────────────────┤
│  Rozetler 🏅🏅🏅 + 2 yeni     │
└─────────────────────────────┘
```

Kurum ekranı (Faz 2, mockup): engelli öğrenci birimine yalnızca anonim, toplu veri.

## 8. Güvenlik sınırları

- İlaç ve tedavi tavsiyesi yok, tanı yok.
- Ağır tükenmişlik ya da umutsuzluk işareti görülürse kampüs psikolojik danışma merkezine yönlendirme.
- Yüklenen ders materyali yalnızca o öğrenciye kalır, başka kullanıcıyla paylaşılmaz (hocaların telif hakkı).

## 9. Demo senaryosu (~3 dakika)

1. Kurulum: Mikroiktisat, vize 10 gün sonra, syllabus + 2 slayt PDF'i yüklenir.
2. Konular ve adımlar çıkar, gün gün plan oluşur.
3. Bir adım yapılır: tahmin 10 dk, gerçek 14 dk; "Odağım dağıldı" bir kez basılır; quiz 2/3.
4. "Dün kaçırdım" simülasyonu: plan kendini düzeltir, sakin mesaj gelir.
5. Dashboard: puan, haftalık halka, sınav yolu, tahmin isabeti trendi (önceden doldurulmuş 2 haftalık geçmişle).

## 10. Rakip notu

StudyFetch, Knowt, Motion gibi genel çalışma ve planlama araçları var (tarama yapılmadı). Fark: DEHB'ye özel tek adım ekranı, suçlamadan yeniden planlama, zaman kalibrasyonu ve tahmin oyunu.
