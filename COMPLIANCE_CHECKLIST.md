# Uyum Kontrol Listesi (KVKK + EU AI Act)

> Bir madde tamamlanınca `- [ ]` → `- [x]` yapın. Her checkpoint'te (Cmt 11:00 · Cmt 20:00 · Paz 10:00) üzerinden geçin.
> 🔴 MVP'de şart · 🟡 olursa iyi · ⚪ slaytta/dokümanda göstermek yeterli
> Ceza rakamları 2 Aralık 2026 itibarıyla; `*` işaretliler hesaplamadır, resmi tablodan teyit edin.

## 1. Ürün kararı ve risk sınıfı · Hedef: Cmt 11:00

- [x] 🔴 **AI Act risk sınıfı belirlendi ve COMPLIANCE.md'ye yazıldı** · AI Act md. 6, Ek III · Yanlış sınıflandırma: 15 M€ / %3
- [x] 🔴 **Yasak uygulama yapmadığımız kontrol edildi** (manipülasyon, sosyal puanlama, duygu tanıma, yüz kazıma) · AI Act md. 5 · 35 M€ / %7
- [x] 🔴 **Yüksek risk alanı dışında kaldığımız doğrulandı** (Ek III; sağlıkta tanı/tedavi önerilmiyor) · AI Act Ek I/III · 15 M€ / %3
- [x] 🔴 **Toplanan kişisel verilerin listesi çıkarıldı** · KVKK md. 4
- [x] 🟡 **Özel nitelikli veriler (sağlık, biyometrik) işaretlendi** · KVKK md. 6 · TCK 135/2: hapis cezası yarı oranında artar

## 2. Aydınlatma ve açık rıza · Hedef: Cmt 11:00

- [x] 🔴 **Aydınlatma metni eklendi** · KVKK md. 10 · 85.437 – 1.709.200 TL
- [x] 🔴 **Açık rıza ekranı eklendi** (aydınlatma metninden ayrı) · KVKK md. 5
- [x] 🔴 **Onay kutuları boş başlıyor** (önceden işaretli değil) · KVKK md. 5
- [ ] 🔴 **Sağlık verisi için ayrı açık rıza eklendi** · KVKK md. 6 · TCK 135/2 · _gerekmiyor: sağlık verisi toplanmıyor (COMPLIANCE.md §2)_
- [x] 🟡 **Rızayı geri alma ayarı eklendi** · KVKK md. 5
- [x] 🟡 **Rıza kaydı (zaman + metin sürümü) loglanıyor** · KVKK md. 5

## 3. Model ve veri işleme · Hedef: Cmt 20:00

- [ ] 🔴 **Kişisel bilgi maskeleme katmanı eklendi** (TCKN, telefon, e-posta, IBAN, isim) · KVKK md. 12 · 256.357 – 17.092.242 TL
- [ ] 🔴 **Fotoğraflardan EXIF (konum, cihaz) temizleme eklendi** · KVKK md. 4, 12 · _gerekmiyor: fotoğraf alınmıyor_
- [x] 🔴 **Modelin nerede çalıştığı netleştirildi** (yerel/bulut, sunucu ülkesi) · KVKK md. 9
- [ ] 🔴 **Yurt dışı aktarım çözüldü** (yerel model ya da yalnızca maskelenmiş veri) · KVKK md. 9 · bildirim ihlali ~90.309 – 1.806.178 TL* · _prototipte açık rıza; gerçek üründe standart sözleşme (COMPLIANCE.md §3-4)_
- [x] 🔴 **API anahtarları .env'de, repoda değil** · KVKK md. 12
- [ ] 🟡 **Prompt injection filtresi eklendi** · AI Act md. 15
- [ ] 🟡 **Fotoğraflarda yüz bulanıklaştırma eklendi** · KVKK md. 6 · _gerekmiyor: fotoğraf alınmıyor_

## 4. Çıktı ve kullanıcı deneyimi · Hedef: Cmt 20:00

- [x] 🔴 **"Yapay zekâ ile etkileşimdesiniz" bildirimi eklendi** · AI Act md. 50/1 · 15 M€ / %3
- [ ] 🔴 **Üretilen görsel/metin "YZ ile üretildi" diye etiketlendi** · AI Act md. 50/2 · 15 M€ / %3
- [ ] 🔴 **Her çıktıya kaynak/madde atfı eklendi** · KVKK md. 4 (doğruluk) · _gerekmiyor: soru-cevap kapsam dışı; adımlar PDF sayfa aralığını gösteriyor_
- [ ] 🔴 **Kaynaksız cevap yerine "emin değilim" mesajı eklendi** · KVKK md. 4 · _gerekmiyor: soru-cevap kapsam dışı_
- [x] 🔴 **Son karar kullanıcıda: onay adımı eklendi** · AI Act md. 14
- [ ] 🔴 **"Bu sonuca itiraz et" butonu eklendi** · KVKK md. 11(g)
- [ ] 🟡 **Güven skoru / 🟢🟡🔴 göstergesi eklendi** · AI Act md. 13
- [ ] 🟡 **"Tıbbi/hukuki tavsiye değildir" uyarısı eklendi** · AI Act Ek I

## 5. Depolama ve güvenlik · Hedef: Cmt 20:00

- [ ] 🔴 **Saklama süreleri tanımlandı** (ör. fotoğraf 24 saat, log 90 gün) · KVKK md. 7 · TCK 138: 1-2 yıl hapis
- [ ] 🔴 **Süresi dolan veriyi otomatik silme (TTL) çalışıyor** · KVKK md. 7 · TCK 138
- [x] 🔴 **Repoda gerçek kişisel veri olmadığı kontrol edildi** (repo public!) · KVKK md. 12 · TCK 136: 2-4 yıl hapis
- [ ] 🟡 **Denetim izi (audit log) eklendi** · AI Act md. 12
- [ ] 🟡 **HTTPS ve şifreli depolama ayarlandı** · KVKK md. 12
- [ ] ⚪ **72 saatlik veri ihlali bildirim planı yazıldı** · KVKK md. 12/5

## 6. Kullanıcı hakları · Hedef: Paz 10:00

- [x] 🔴 **"Verilerimi sil" butonu eklendi** · KVKK md. 7, 11
- [ ] 🟡 **"Verilerimi indir" (JSON/CSV) eklendi** · KVKK md. 11
- [ ] 🟡 **Veri düzeltme talebi eklendi** · KVKK md. 11
- [ ] ⚪ **Başvuru e-postası ve 30 günlük cevap süreci yazıldı** · KVKK md. 13
- [ ] ⚪ **VERBİS kaydı gerekip gerekmediği not edildi** · KVKK md. 16 · 341.809 – 17.092.242 TL

## 7. Dokümantasyon (GitHub, Paz 13:00) · Hedef: Paz 10:00

- [x] 🔴 **COMPLIANCE.md repoya eklendi** (risk sınıfı, veri akışı, saklama süreleri)
- [x] 🔴 **Model kartı eklendi** (Muse Ember + yedek Claude Haiku 5.5, sınırlar, testler) · [docs/model-testi.md](docs/model-testi.md)
- [ ] 🟡 **Mini etki analizi (DPIA) tablosu eklendi**
- [ ] 🟡 **Aydınlatma ve rıza metinleri docs/ klasörüne eklendi**
- [ ] 🟡 **Muse Image mockup'ları "YZ ile üretildi" diye etiketlendi** · AI Act md. 50

## 8. Sunum · Hedef: Paz 13:00-14:00 prova

- [ ] 🔴 **"Compliance by Design" slaytı eklendi**
- [ ] 🔴 **Ceza tutarları sunuma eklendi** (ör. AI Act 35 M€ / %7, KVKK 17 M TL)
- [ ] 🔴 **Demoda rıza ekranı, YZ rozeti ve maskeleme canlı gösteriliyor**
- [ ] 🟡 **AI Act güncel takvimi slayta eklendi** (Ek III: 2 Ara 2027, Ek I: 2 Ağu 2028)
- [ ] 🟡 **Jüri soru-cevap provası yapıldı**

---

## Ceza referansı

| Kural | İhlal | Ceza |
|---|---|---|
| KVKK md. 10 | Aydınlatma yapmamak | 85.437 – 1.709.200 TL |
| KVKK md. 12 | Veri güvenliği eksikliği | 256.357 – 17.092.242 TL |
| KVKK md. 15 | Kurul kararına uymamak | ~427.263* – 17.092.242 TL |
| KVKK md. 16 | VERBİS'e kayıt olmamak | 341.809 – 17.092.242 TL |
| KVKK md. 9/4 | Standart sözleşmeyi 5 iş gününde bildirmemek | ~90.309 – 1.806.178 TL* |
| TCK 135 | Veriyi hukuka aykırı kaydetmek | 1-3 yıl hapis (özel nitelikli veride yarı oranında artar) |
| TCK 136 | Veriyi hukuka aykırı vermek/ele geçirmek | 2-4 yıl hapis |
| TCK 138 | Süresi dolan veriyi yok etmemek | 1-2 yıl hapis |
| AI Act md. 5 | Yasak uygulama | 35 M€ veya cironun %7'si |
| AI Act diğer | Yüksek risk, şeffaflık (md. 50) vb. | 15 M€ veya %3 |
| AI Act | Otoriteye yanlış bilgi | 7,5 M€ veya %1 |

KVKK cezası 1 ay içinde ödenirse %25 indirim uygulanır. AI Act'te KOBİ ve girişimler için iki tutardan düşük olanı esas alınır.

Kaynaklar: [KVKK resmi ceza tablosu](https://www.kvkk.gov.tr/Icerik/8145/6698-sayili-kisisel-verilerin-korunmasi-kanunu-kapsaminda-idari-para-cezasi-tutarlari) · [Mondaq 2026 cezalar](https://www.mondaq.com/turkey/data-protection/1729106/2026-y%C4%B1l%C4%B1nda-kvkk-kapsam%C4%B1ndaki-%C4%B0dari-para-cezas%C4%B1-tutarlar%C4%B1-g%C3%BCncellendi) · [Gibson Dunn: AI Act Omnibus](https://www.gibsondunn.com/eu-ai-act-omnibus-agreement)
