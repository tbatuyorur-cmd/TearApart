# TearApart: KVKK ve EU AI Act uyumu

> Hackathon prototipi için hazırlandı; hukuki görüş değildir. Kontrol listesi: [COMPLIANCE_CHECKLIST.md](COMPLIANCE_CHECKLIST.md) · arka plan: [docs/KVKK-ve-EU-AI-Act-rehberi.md](docs/KVKK-ve-EU-AI-Act-rehberi.md)

## 1. AI Act risk sınıfı: sınırlı risk (md. 50)

- Ürün bir **çalışma takvimi**: konuları 15 dakikalık adımlara böler ve sınav tarihine göre dağıtır. Plan hesabı kodda yapılır (`backend/lib/planlayici.ts`); yapay zekâ yalnızca metinden konu ve adım çıkarır.
- **Yüksek risk değil (Ek III/3, eğitim):** öğrenciyi okula/programa kabul etmiyor, sınav sonucunu ya da öğrenme çıktısını değerlendirmiyor, sınavda gözetim yapmıyor. **Ek I değil:** tanı, ilaç ya da tedavi önermiyor; tıbbi cihaz değil.
- **Yasak uygulama yok (md. 5):** duygu tanıma, sosyal puanlama, manipülatif teknik, biyometri yok. Puan ve rozetler yalnızca kullanıcının kendine gösterilir; sıralama tablosu, puan kaybı, ceza yok.
- **Şeffaflık (md. 50):** kayıt ekranında "planını bir yapay zekâ hazırlıyor", profil sohbetinde "Yapay zekâ" etiketi. Son karar kullanıcıda: sohbetten çıkan müsaitlik ve çıkarılan konu listesi kaydedilmeden önce kullanıcıya düzenletilir.

## 2. İşlenen kişisel veriler (KVKK md. 4)

| Veri | Nereden | Nerede | Modele gider mi |
|---|---|---|---|
| Ad, e-posta | Kayıt formu | Supabase (Frankfurt) | Hayır |
| Şifre | Kayıt formu | Supabase; düz metin değil, yalnızca scrypt özeti (`backend/lib/kayit.ts`) | Hayır |
| Rıza sürümü ve zamanı | Kayıt | Supabase (`riza_surumu`, `riza_zamani`) | Hayır |
| Müsaitlik (günlük dakika, günler, saatler) | Profil sohbeti / form | Supabase | Sohbet mesajları evet |
| Profil sohbeti mesajları | Sohbet | **Saklanmaz** (sunucu durumsuz) | Evet |
| Takip Koçu (Tilki) mesajları | Serüven ekranındaki sohbet | **Saklanmaz** | Evet |
| Kişisel notlar (çalışma alışkanlıkları, en fazla 600 karakter) | Takip Koçu'nun sohbetten çıkardığı kısa not | Supabase (`kisisel_notlar`) | Evet (sonraki sohbetlerde) |
| Dersler, sınav tarihleri, konu başlıkları | Kurulum | Supabase | Konu başlıkları evet |
| Ders PDF'leri | Yükleme | Supabase Storage (Frankfurt) | Metni evet |
| Çalışma kayıtları (başlama/bitirme, süre tahmini, "dağıldım", puan, rozet) | Kullanım | Supabase | Adım metni evet ("küçült"), kişiye ait kayıt hayır |

**Özel nitelikli veri (md. 6): toplanmıyor.** DEHB tanısı sorulmaz. Sohbet modelinin tanı/ilaç/tedavi sorması sistem isteminde yasak; sohbet kutusunun altında "sadece çalışma saatlerini konuşuyoruz, mesajların kaydedilmez" bilgisi var. Kullanıcı yine de yazarsa metin kaydedilmez, yalnızca o turun cevabı için modele gider. Takip Koçu'nun sakladığı kişisel notlara sağlık, tanı, ilaç ya da hassas bilgi yazması sistem isteminde yasak (`backend/lib/acilYardim.ts`); notlar "Verilerimi sil" ile silinir. Bu bir sorumluluk reddi değil, en aza indirme tedbiridir: KVKK'da veri sorumlusunun sorumluluğu bir metinle kaldırılamaz.

## 3. Hukuki sebep ve rıza (md. 5, 6, 9, 10)

- **İşleme:** hizmetin sunulması, md. 5/2-c (planı hazırlamak ürünün kendisi).
- **Yurt dışı aktarım (md. 9):** hem veritabanı (AB) hem yapay zekâ (OpenRouter → model sağlayıcıları) yurt dışında. Prototipte **açık rızaya** dayanıyor; kutu ayrı ve boş başlıyor, metin nedenini ve alternatifini (kayıtsız demo) söylüyor.
- **Bilinen boşluk:** md. 9'a göre açık rıza yalnızca *arızi* aktarımlar için dayanaktır; her istekte düzenli giden veri için gerçek üründe **standart sözleşme** (Supabase ve OpenRouter ile, imzadan sonra 5 iş günü içinde Kurul'a bildirim) gerekir. Rızayı kayıt şartı yapmak da md. 5'teki "özgür irade" şartı açısından tartışmalıdır; standart sözleşmeyle bu rıza gereksiz hâle gelir.
- **Aydınlatma (md. 10):** `frontend/src/lib/riza.ts`. Veri sorumlusu, veriler, amaç, hukuki sebep, alıcılar, toplama yolu, saklama süresi ve md. 11 hakları yazıyor. Metin değişince `RIZA_SURUMU` artar; backend sürümü ve zamanı saklar.

## 4. Veri nerede?

- **Veritabanı ve PDF'ler:** Supabase, `eu-central-1` (Frankfurt, Almanya). Türkiye'den bakınca bu da yurt dışı aktarımdır.
- **Uygulama:** Vercel. Backend fonksiyonları `fra1` (Frankfurt) bölgesinde çalışır, Supabase ile aynı yerde.
- **Yapay zekâ:** OpenRouter üzerinden `meta/muse-ember`, yedek `anthropic/claude-haiku-5.5`; sağlayıcı sunucuları ağırlıkla ABD'de.

**Yurt dışına çıkmamak için seçenekler** (prototipte yapılmadı):

| Seçenek | Ne kazandırır | Bedeli |
|---|---|---|
| AB'de kal + standart sözleşme | En hızlı, mevcut mimari aynı | Bildirim yükümlülüğü; aktarım devam eder |
| Postgres'i Türkiye'deki bir bulutta çalıştırmak (yerli bulut sağlayıcı ya da kendi sunucumuz) | Veritabanı Türkiye'de kalır | Supabase Storage/yönetim kolaylığı gider, taşıma işi |
| Modeli yerelde/Türkiye'de çalıştırmak (açık ağırlıklı model) | Yapay zekâ aktarımı biter | GPU maliyeti, kalite testi |
| Modele giden metinden kişisel bilgiyi ayıklamak | Aktarılan kişisel veri azalır | PDF içindeki adlar vb. için maskeleme katmanı yazılmalı |

## 5. Saklama ve kullanıcı hakları (md. 7, 11)

- Veriler hesap silinene kadar tutulur; sohbet metinleri (profil sohbeti, Takip Koçu) hiç tutulmaz.
- **Verilerimi sil:** İlerleme ekranı → `DELETE /api/kullanici` → önce PDF'ler, sonra bütün kayıtlar (`backend/lib/silme.ts`); tarayıcıdaki `tearapart.*` kayıtları da silinir.
- **Rızamı geri al:** aynı ekranda. Uygulama rıza olmadan plan kuramadığı için geri almak hesabı siler; kullanıcıya bu önceden söylenir.
- Eksik: "verilerimi indir", düzeltme talebi ekranı, sonuca itiraz butonu, gerçek başvuru e-postası, otomatik saklama süresi (TTL).

## 6. Güvenlik (md. 12)

- API anahtarları yalnızca `.env` ve Vercel ayarlarında; repo public, gerçek kişisel veri yok (testlerde örnek veriler).
- Frontend veritabanına bağlanmaz; tablolarda RLS açık, politika yok (anon anahtarla hiçbir şey okunamaz).
- **Bilinen boşluk:** şifre kayıtta alınıyor ama giriş ekranı henüz yok; `kullanici_id` bilen biri o kullanıcının verisine erişebilir. Gerçek kullanıcıya açılmadan Supabase Auth eklenmeli.
