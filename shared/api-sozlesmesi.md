# API sözleşmesi (frontend ↔ backend)

Bu dosyayı değiştiren PR'a hem batu hem furkan onay verir. Tasarım gerekçeleri: [../docs/backend-tasarim.md](../docs/backend-tasarim.md).

- Hepsi JSON (yalnızca PDF yükleme `multipart/form-data`).
- Tarihler `YYYY-MM-DD`, zamanlar ISO 8601.
- Hata olursa HTTP 4xx/5xx ve `{ "hata": "Kullanıcıya gösterilecek kısa mesaj" }`. Doğrulama hatasında (400) ek olarak `ayrintilar: ["$.alan: sorun", ...]` gelir.
- Kayıt oluşturan uçlar 201 döner.
- Yerelde backend adresi: `http://localhost:3001` (CORS açık).
- Durum: ✅ `POST /api/kullanici`, ✅ `POST /api/ders`, ✅ `GET /api/takvim`, ✅ `GET /api/bugun`; diğerleri yapılıyor.
- MVP'de giriş ekranı yok; kayıtta isim, e-posta ve şifre alınır (şifre özet olarak saklanır), kullanıcı `kullanici_id` (uuid) ile taşınır. Demo kullanıcısı: `de300000-0000-4000-8000-000000000001`.

## Uçlar

| Uç | Ne yapar | İstek | Cevap |
|---|---|---|---|
| `POST /api/kullanici` | Kayıt (isim + e-posta + şifre) + rıza + müsaitlik | `{ad, eposta, sifre, riza_surumu, gunluk_dakika?, uygun_gunler?, verimli_saatler?}` (`?` = isteğe bağlı; varsayılan 60 dk, her gün). E-posta küçük harfe çevrilir; biçim hatalıysa ya da şifre boşsa 400 (uzunluk kuralı yok). Şifre özet (scrypt) olarak saklanır | `{kullanici_id}` |
| `POST /api/profil/sohbet` | Kurulumdaki profil sohbetinin bir turu (#49). Kimliksiz; sohbet kaydedilmez | `{mesajlar: [{rol: kullanici\|asistan, metin}], profil}` (son mesaj öğrenciden) | `{mesaj, hizli_cevaplar, profil, bitti}`; AI yoksa 502 |
| `POST /api/ders` | Ders ve sınav tarihleri | `{kullanici_id, ad, sinavlar: [{tur, tarih}]}` | `{ders_id, sinavlar: [{id, tur, tarih}]}` (tarihe göre sıralı; konu düzeltmede `sinav_id` için) |
| `POST /api/belge` | PDF yükler ve işler | form-data: `ders_id`, `tur` (`syllabus` / `slayt`), `dosya` | syllabus: `{konular: [{id, ad, sira, onem, sinav_id}], sinavlar: [{tur, tarih \| null, kapsam}]}` (`sinavlar` yalnızca öneri; kayıt `POST /api/ders`'te) · slayt: `{adim_sayisi, konular}` (`konular` syllabus'takiyle aynı şekilde, dersin güncel listesi: slayt yeni konu açabilir; konu düzeltme ekranı her yüklemeden sonra son gelen listeyi göstermeli, yoksa eksik konular `PUT .../konular`'da adımlarıyla silinir). PDF değilse 400, 20 MB üstü 413, AI okuyamazsa 502 |
| `PUT /api/ders/:id/konular` | Düzeltilen konu listesini kaydeder (liste dersin yeni konu listesi olur) | `{kullanici_id, konular: [{id?, ad, sira, onem, sinav_id}]}` | `{tamam: true}` |
| `POST /api/ders/:id/adimlar` | PDF'siz kurulum (#55): adımı olmayan konulara konu adından 10-15 dk'lık adımlar (AI). Konu düzeltmeden (`PUT .../konular`) sonra çağrılır; adımı olan konuya dokunmaz, ikinci çağrı bir şey eklemez | `{kullanici_id}` | `{adim_sayisi}` (adımsız konu yoksa `0`, AI çağrılmaz). Ders yoksa ya da kullanıcının değilse 404, AI cevap veremezse 502 |
| `GET /api/bugun?kullanici_id=` | Sıradaki adım + bugünün listesi | | aşağıda |
| `POST /api/bugun/enerji` | "Bugün enerjim düşük" aç/kapat (yalnızca bugün; bugünün kapasitesi yarıya, en fazla 2 adım, kalanlar sonraki günlere) | `{kullanici_id, dusuk: boolean}` | `GET /api/bugun` ile aynı |
| `POST /api/adim/:id/basla` | Tahmini kaydeder, zamanlayıcı başlar | `{kullanici_tahmini_dk}` | `{basladi_at}` |
| `POST /api/adim/:id/dagildi` | "Odağım dağıldı" | `{}` | `{kucuk_adim?: {id, metin, ai_tahmini_dk}, mola_dk?}` |
| `POST /api/adim/:id/bitir` | Süre ve puan | `{}` | aşağıda |
| `POST /api/oncelik/onayla` | Sığmayan planda öneriyi onaylar | `{ders_id, tutulacak_konu_idleri}` | `{tamam: true}` |
| `GET /api/takvim?kullanici_id=` | Takvim ekranı: bekleyen adımlar gün gün (#25) | | aşağıda |
| `GET /api/dashboard?kullanici_id=` | Oyunlaştırma ekranı | | aşağıda |
| `POST /api/acil-yardim` | Serüven'deki Acil Yardım sohbetinin bir turu: öğrenci planı neden değiştirmek istediğini anlatır, AI ayarlara öneri çıkarır. Sohbet kaydedilmez; AI'ın çıkardığı kısa alışkanlık notları (`kisisel_notlar`, ≤600 karakter) saklanır ve sonraki sohbetlere verilir | `{kullanici_id, mesajlar: [{rol, metin}]}` (son mesaj öğrenciden, en fazla 22 mesaj) | `{mesaj, hizli_cevaplar, oneri: {gunluk_dakika, uygun_gunler, haftalik_hedef_gun, bugun_hafif} \| null}` (öneride `null` alan değişmez). Kullanıcı yoksa 404, AI yoksa 502 |
| `POST /api/acil-yardim/uygula` | Önerilen değişikliği yazar; plan sonraki `GET /api/bugun`/`takvim`'de yeni ayarla kurulur. `bugun_hafif` = "Bugün enerjim düşük" | `{kullanici_id, oneri}` | `{tamam: true}`. Boş öneri 400, kullanıcı yoksa 404 |
| `DELETE /api/kullanici` | Verilerimi sil: PDF'ler ve bütün kayıtlar, geri alınamaz. Kullanıcı yoksa 404 | `{kullanici_id}` | `{silindi: true}` |
| `POST /api/anlat` | (olursa iyi) "Basitçe anlat" | `{ders_id, soru}` | `{cevap, kaynak_sayfalar}` |

## Örnek cevaplar (sahte veri için)

`GET /api/bugun`
```json
{
  "siradaki": {
    "id": "a1", "ders": "Mikroiktisat", "konu": "Talep esnekliği",
    "metin": "Slayt 1-12'yi oku, talep esnekliği formülünü kendi cümlenle yaz",
    "tur": "oku", "ai_tahmini_dk": 15, "sayfalar": "1-12"
  },
  "bugun": [
    { "id": "a1", "metin": "Slayt 1-12'yi oku...", "ai_tahmini_dk": 15, "durum": "bekliyor" },
    { "id": "a2", "metin": "Esneklik örneklerinden 3 soru çöz", "ai_tahmini_dk": 15, "durum": "bekliyor" }
  ],
  "toplam_dk": 30,
  "plan_mesaji": "Dün olmadı, sorun değil. Planı kaydırdım; Mikroiktisat vizesine hâlâ yetişiyorsun, salı günü 20 dakika eklendi.",
  "dusuk_enerji": false,
  "sigmiyor": null
}
```
- `siradaki`: bugüne planlanan ilk adım; bugüne adım kalmadıysa `null` ("Bugünlük bu kadar").
- `bugun`: bugüne planlanan **bekleyen** adımlar (bitenler listede yok); `toplam_dk` bunların toplamı.
- `plan_mesaji`: kaçırılan gün olduysa o gün boyunca aynı mesaj gelir (başka ekran planı yeniden kursa da kaybolmaz); yoksa `null`.
- `dusuk_enerji`: öğrenci bugün "enerjim düşük" dediyse `true` (`POST /api/bugun/enerji`); ertesi gün kendiliğinden `false`.
- `sigmiyor`: plan sınava sığmıyorsa `{"ders_id", "ders", "oneri": {"tutulacak_konu_idleri", "aciklama"}}`. Öneri AI ile #10'da gelecek; o zamana kadar hep `null`, durum `plan_mesaji`'nda söylenir ("…her şey sığmıyor; en önemli konulara odaklanalım").
- Kullanıcı yoksa 404, `kullanici_id` bozuksa 400.

`POST /api/adim/:id/bitir`
```json
{
  "gercek_dk": 18, "puan": 10, "bonus_puan": 5, "tahmin_isabeti": 0.83
}
```

- Adım uçları (`basla`, `bitir`, `dagildi`): adım yoksa 404, kimlik bozuksa 400, bitmiş adımda 409. `bitir` başlatılmamış adımda 409 ("Önce adımı başlat."); iki kez basılırsa puan bir kez verilir. `basla` tekrar basılırsa zamanlayıcı yeniden başlar.
- `dagildi`: ilk basışta `{kucuk_adim}` (en fazla 5 dk, ana adımın önüne girer; ana adım beklemeye döner, zamanlayıcısı sıfırlanır), aynı adımda ikinci kez, küçük adımın kendisinde ya da AI cevap veremezse `{mola_dk: 3}`.

`GET /api/dashboard`
```json
{
  "odak_puani": 340,
  "kupalar": [
    { "kod": "bronz", "ad": "Bronz kupa", "esik": 50, "kazanildi": true },
    { "kod": "gumus", "ad": "Gümüş kupa", "esik": 150, "kazanildi": true },
    { "kod": "altin", "ad": "Altın kupa", "esik": 300, "kazanildi": true },
    { "kod": "platin", "ad": "Platin kupa", "esik": 500, "kazanildi": false }
  ],
  "hafta": { "tamam_gun": 3, "hedef_gun": 4 },
  "sinav_yollari": [
    { "ders": "Mikroiktisat", "sinav": "vize", "kalan_gun": 9, "kalan_adim": 12, "hazirlik_yuzdesi": 62 },
    { "ders": "İstatistik", "sinav": "vize", "kalan_gun": 14, "kalan_adim": 20, "hazirlik_yuzdesi": 25 }
  ],
  "tahmin_isabeti": { "simdi": 0.78, "trend": [0.54, 0.61, 0.7, 0.78] },
  "verimli_saat": "10:00-12:00",
  "rozetler": [
    { "kod": "ilk_adim", "ad": "İlk adım", "yeni": false },
    { "kod": "dagildi_ama_bitirdi", "ad": "Dağıldı ama bitirdi", "yeni": true }
  ]
}
```
- `sinav_yollari`: bugün ve sonraki her sınav, en yakını önce (sınava bağlı adımı olmayan sınav `kalan_adim: 0`, `hazirlik_yuzdesi: 0`).
- `tahmin_isabeti.simdi` tahmin girilmiş bitmiş adım yoksa `null`, `trend` `[]`. `verimli_saat` 3'ten az bitmiş adımda `null`. `kupalar` bütün seviyeler (bronz 50, gümüş 150, altın 300, platin 500, elmas 800, efsane 1200 puan), eşik sırasıyla; örnekte kısaltıldı. `rozetler` yalnızca kazanılanlar; `yeni` = son 24 saatte.
- Kullanıcı yoksa 404, `kullanici_id` bozuksa 400.

`GET /api/takvim`
```json
{
  "bugun": "2026-12-05",
  "sinavlar": [{ "ders": "Mikroiktisat", "tur": "vize", "tarih": "2026-12-14" }],
  "adimlar": [
    { "id": "a1", "ders": "Mikroiktisat", "metin": "Slayt 1-12'yi oku...", "tur": "oku", "ai_tahmini_dk": 15, "planlanan_gun": "2026-12-05" }
  ]
}
```
- Yalnızca `bekliyor` ve `basladi` durumundaki adımlar; gün, sonra plan sırasına göre sıralı. Plan her çağrıda yeniden kurulup kaydedilir (kaçırılan gün kendiliğinden çözülür).
- Planlayıcının sınavdan önce yerleştiremediği adımların günü yoktur, listede yer almazlar; uyarı `GET /api/bugun`'daki `sigmiyor` ile gelir.
- `bugun` Türkiye saatine göredir. `sinavlar` yalnızca bugün ve sonrası.
- Kullanıcı yoksa 404, `kullanici_id` bozuksa 400.

`PUT /api/ders/:id/konular`
- `id`'li konu güncellenir, `id`'siz konu eklenir, listede olmayan konu (bekleyen adımlarıyla) silinir. Hepsi tek işlemde.
- `sinav_id` aynı dersin sınavı olmalı ya da `null`. Aynı konu ya da aynı `sira` iki kez olamaz. Bunlarda 400.
- Ders yoksa ya da kullanıcının değilse 404.
- Bitirilmiş adımı olan konu silinemez (puan ve rozet geçmişi kaybolmasın): 409.

`POST /api/profil/sohbet` (#49)
- `profil`: `{gunluk_dakika, uygun_gunler, verimli_saatler}`; `null` = henüz öğrenilmedi. `verimli_saatler` müsaitlik ekranındaki etiketlerin listesi (`"Sabah (08-12)"` …), `[]` = fark etmez.
- İstemci geçmişi ve profili her turda gönderir; cevaptaki `profil` bir sonraki turda geri yollanır. Mesaj en fazla 500 karakter, sohbet en fazla 18 mesaj.
- `bitti`: bütün alanlar dolunca ya da 8. öğrenci mesajında `true`. Sonra frontend değerleri müsaitlik ekranında onaylatır ve `POST /api/kullanici` ile kaydeder (`verimli_saatler` virgülle birleştirilir).
