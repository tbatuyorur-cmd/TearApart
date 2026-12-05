# API sözleşmesi (frontend ↔ backend)

Bu dosyayı değiştiren PR'a hem batu hem furkan onay verir. Tasarım gerekçeleri: [../docs/backend-tasarim.md](../docs/backend-tasarim.md).

- Hepsi JSON (yalnızca PDF yükleme `multipart/form-data`).
- Tarihler `YYYY-MM-DD`, zamanlar ISO 8601.
- Hata olursa HTTP 4xx/5xx ve `{ "hata": "Kullanıcıya gösterilecek kısa mesaj" }`. Doğrulama hatasında (400) ek olarak `ayrintilar: ["$.alan: sorun", ...]` gelir.
- Kayıt oluşturan uçlar 201 döner.
- Yerelde backend adresi: `http://localhost:3001` (CORS açık).
- Durum: ✅ `POST /api/kullanici`, ✅ `POST /api/ders`, ✅ `GET /api/takvim`, ✅ `GET /api/bugun`; diğerleri yapılıyor.
- MVP'de giriş/şifre yok; kayıtta isim ve e-posta alınır, kullanıcı `kullanici_id` (uuid) ile taşınır. Demo kullanıcısı: `de300000-0000-4000-8000-000000000001`.

## Uçlar

| Uç | Ne yapar | İstek | Cevap |
|---|---|---|---|
| `POST /api/kullanici` | Kayıt (isim + e-posta, şifre yok) + rıza + müsaitlik | `{ad, eposta, riza_surumu, gunluk_dakika?, uygun_gunler?, verimli_saatler?}` (`?` = isteğe bağlı; varsayılan 60 dk, her gün). E-posta küçük harfe çevrilir; biçim hatalıysa 400 | `{kullanici_id}` |
| `POST /api/ders` | Ders ve sınav tarihleri | `{kullanici_id, ad, sinavlar: [{tur, tarih}]}` | `{ders_id, sinavlar: [{id, tur, tarih}]}` (tarihe göre sıralı; konu düzeltmede `sinav_id` için) |
| `POST /api/belge` | PDF yükler ve işler | form-data: `ders_id`, `tur` (`syllabus` / `slayt`), `dosya` | syllabus: `{konular: [{id, ad, sira, onem, sinav_id}], sinavlar: [{tur, tarih \| null, kapsam}]}` (`sinavlar` yalnızca öneri; kayıt `POST /api/ders`'te) · slayt: `{adim_sayisi, konular}` (`konular` syllabus'takiyle aynı şekilde, dersin güncel listesi: slayt yeni konu açabilir; konu düzeltme ekranı her yüklemeden sonra son gelen listeyi göstermeli, yoksa eksik konular `PUT .../konular`'da adımlarıyla silinir). PDF değilse 400, 20 MB üstü 413, AI okuyamazsa 502 |
| `PUT /api/ders/:id/konular` | Düzeltilen konu listesini kaydeder (liste dersin yeni konu listesi olur) | `{kullanici_id, konular: [{id?, ad, sira, onem, sinav_id}]}` | `{tamam: true}` |
| `GET /api/bugun?kullanici_id=` | Sıradaki adım + bugünün listesi | | aşağıda |
| `POST /api/adim/:id/basla` | Tahmini kaydeder, zamanlayıcı başlar | `{kullanici_tahmini_dk}` | `{basladi_at}` |
| `POST /api/adim/:id/dagildi` | "Odağım dağıldı" | `{}` | `{kucuk_adim?: {id, metin, ai_tahmini_dk}, mola_dk?}` |
| `POST /api/adim/:id/bitir` | Süre, puan, quiz | `{}` | aşağıda |
| `POST /api/quiz/cevap` | Quiz değerlendirme | `{cevaplar: [{soru_id, secilen_index}]}` | `{dogru_sayisi, puan, aciklamalar: [{soru_id, dogru_mu, aciklama}]}` |
| `POST /api/oncelik/onayla` | Sığmayan planda öneriyi onaylar | `{ders_id, tutulacak_konu_idleri}` | `{tamam: true}` |
| `GET /api/takvim?kullanici_id=` | Takvim ekranı: bekleyen adımlar gün gün (#25) | | aşağıda |
| `GET /api/dashboard?kullanici_id=` | Oyunlaştırma ekranı | | aşağıda |
| `DELETE /api/kullanici` | Verilerimi sil: PDF'ler ve bütün kayıtlar, geri alınamaz. Kullanıcı yoksa 404 | `{kullanici_id}` | `{silindi: true}` |
| `POST /api/anlat` | Sor ekranı / "Basitçe anlat" (#11): yalnızca o dersin PDF'lerinden cevap. Her soru bağımsız (geçmiş gönderilmez) | `{ders_id, soru}` (soru 1-500 karakter) | `{cevap, kaynak_sayfalar}`: `kaynak_sayfalar` PDF sayfa numaraları (sayı listesi, sıralı). Cevap PDF'lerde yoksa ya da derse PDF yüklenmemişse `[]` ve cevap bunu söyler. Ders yoksa 404, AI cevap veremezse 502 |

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
  "sigmiyor": null
}
```
- `siradaki`: bugüne planlanan ilk adım; bugüne adım kalmadıysa `null` ("Bugünlük bu kadar").
- `bugun`: bugüne planlanan **bekleyen** adımlar (bitenler listede yok); `toplam_dk` bunların toplamı.
- `plan_mesaji`: kaçırılan gün olduysa o gün boyunca aynı mesaj gelir (başka ekran planı yeniden kursa da kaybolmaz); yoksa `null`.
- `sigmiyor`: plan sınava sığmıyorsa `{"ders_id", "ders", "oneri": {"tutulacak_konu_idleri", "aciklama"}}`. Öneri AI ile #10'da gelecek; o zamana kadar hep `null`, durum `plan_mesaji`'nda söylenir ("…her şey sığmıyor; en önemli konulara odaklanalım").
- Kullanıcı yoksa 404, `kullanici_id` bozuksa 400.

`POST /api/adim/:id/bitir`
```json
{
  "gercek_dk": 18, "puan": 10, "bonus_puan": 5, "tahmin_isabeti": 0.83,
  "quiz": [
    { "id": "q1", "soru": "Talebin fiyat esnekliği 1'den büyükse talep...", "secenekler": ["Esnek", "Esnek değil", "Birim esnek", "Tam esnek değil"] }
  ]
}
```

- Adım uçları (`basla`, `bitir`, `dagildi`): adım yoksa 404, kimlik bozuksa 400, bitmiş adımda 409. `bitir` başlatılmamış adımda 409 ("Önce adımı başlat."); iki kez basılırsa puan bir kez verilir. `basla` tekrar basılırsa zamanlayıcı yeniden başlar.
- `dagildi`: ilk basışta `{kucuk_adim}` (en fazla 5 dk, ana adımın önüne girer; ana adım beklemeye döner, zamanlayıcısı sıfırlanır), aynı adımda ikinci kez, küçük adımın kendisinde ya da AI cevap veremezse `{mola_dk: 3}`.

- `bitir` → `quiz`: adımın metnine en yakın PDF parçalarından 3 çoktan seçmeli soru (4 seçenek). Küçük ("dağıldı") adımda, derste PDF yoksa ya da AI cevap veremezse `[]`; adım yine bitmiş sayılır.
- `POST /api/quiz/cevap`: en az 1, en fazla 3 cevap. `puan` yalnızca ilk kez cevaplanan doğru sorular için (soru başına 2); ilk cevap kalır, tekrar göndermek değiştirmez. Sorulardan hiçbiri yoksa 404.

`GET /api/dashboard`
```json
{
  "odak_puani": 340,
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

`GET /api/takvim`
```json
{
  "bugun": "2026-12-05",
  "sinavlar": [{ "ders": "Mikroiktisat", "tur": "vize", "tarih": "2026-12-14" }],
  "adimlar": [
    { "id": "a1", "ders": "Mikroiktisat", "metin": "Slayt 1-12'yi oku...", "ai_tahmini_dk": 15, "planlanan_gun": "2026-12-05" }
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
