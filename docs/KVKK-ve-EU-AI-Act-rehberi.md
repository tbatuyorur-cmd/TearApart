# KVKK + EU AI Act: Hackathon Uyum Rehberi

> Tarih: 2 Aralık 2026 · Hackathon: 4-6 Aralık 2026 (YTÜ × Meta)
> Bu bir hukuki görüş değil; jüriye "bunu düşündük" demek ve ürüne doğru yerleştirmek için hazırlandı.

---

## 0. Tek cümlelik özet

**KVKK** = "Kullanıcının kişisel verisini nasıl topluyor, nereye gönderiyor, ne kadar saklıyorsun?"
**EU AI Act** = "Yapay zekan ne kadar riskli bir iş yapıyor ve buna göre şeffaflık / insan denetimi / kayıt tutuyor musun?"

İkisi birlikte bizim için **"Compliance by design"** hikâyesi: uyumu sonradan yamamadık, mimarinin içine koyduk.

---

## 1. KVKK (6698 sayılı Kanun): Bilmemiz gerekenler

### 1.1 Temel kavramlar

| Kavram | Bizim üründe karşılığı |
|---|---|
| Kişisel veri | Ad, e-posta, fotoğraf, konum, cihaz ID'si, sohbet geçmişi |
| **Özel nitelikli veri (md. 6)** | **Sağlık verisi** (kronik hastalık, ilaç, diyet), biyometrik veri (yüz), din, vb. → en sıkı rejim |
| Veri sorumlusu | Biz (uygulamayı sunan takım/şirket) |
| Veri işleyen | Bizim adımıza işleyen: bulut sağlayıcı, LLM API'si (Meta/Muse) |
| İlgili kişi | Son kullanıcı |

### 1.2 Kritik maddeler

| Madde | Ne diyor | Dikkat |
|---|---|---|
| **md. 4: Genel ilkeler** | Hukuka uygunluk, doğruluk, belirli amaç, **ölçülülük (veri minimizasyonu)**, gerektiği kadar saklama | LLM'e "her şeyi" gönderme |
| **md. 5: İşleme şartları** | Açık rıza VEYA sözleşmenin ifası, meşru menfaat vb. | Açık rızayı "hizmet şartı" yapma; ayrı, özgür, bilgilendirilmiş olmalı |
| **md. 6: Özel nitelikli veri** | 2024 değişikliğiyle (7499 sk.) şartlar genişledi ama sağlık verisi için pratikte hâlâ **açık rıza** gerekiyor (sağlık profesyoneli değilsek) | Sağlık fikri seçilirse en kritik madde |
| **md. 9: Yurt dışı aktarım** | 1 Haziran 2024'ten beri: yeterlilik kararı → yoksa **standart sözleşme** (imzadan sonra 5 iş günü içinde Kurul'a bildirim) → istisnai hâllerde açık rıza | **LLM API'si yurt dışındaysa her istek bir yurt dışı aktarımdır.** En çok gözden kaçan nokta |
| **md. 10: Aydınlatma** | Kim, neden, hangi veri, kime aktarılıyor, haklar | Kayıt ekranında katmanlı aydınlatma metni |
| **md. 11: Haklar** | Bilgi isteme, düzeltme, silme; **(g) "münhasıran otomatik sistemlerle analiz sonucu aleyhe sonuca itiraz"** | AI kararına itiraz butonu = doğrudan md. 11(g) |
| **md. 12: Güvenlik** | Teknik + idari tedbirler; ihlalde Kurul'a **72 saat** içinde bildirim | Şifreleme, erişim kontrolü, log |
| **md. 7: Silme / anonimleştirme** | Amaç bitince sil, yok et veya anonimleştir | Saklama süresi (TTL) koy |

### 1.3 KVKK'nın yapay zekâ rehberleri

- **Üretken Yapay Zekâ ve Kişisel Verilerin Korunması Rehberi (15 Soruda)**, Kasım 2025. Ana mesajlar: veri minimizasyonu, şeffaflık, eğitim verisinin hukuki dayanağı, halüsinasyonun "doğruluk ilkesi" ihlali olabileceği, tasarımdan itibaren gizlilik.
- **Etken Yapay Zekâ (Agentic AI)** ve **İş Yerlerinde Üretken YZ Araçlarının Kullanımı** sayfaları (Mart 2026). Ajan kullanıyorsak bu sayfaya atıf yapmak jüride iyi görünür.
- Türkiye'de **ayrı bir yapay zekâ kanunu henüz yok**. Ocak 2026'da KVKK'ya YZ içerikleriyle ilgili değişiklik teklifi Meclis'e sunuldu; GDPR uyumlaştırması da gündemde. Bunları "takip ettiğimiz gelişmeler" diye anmak yeterli.

---

## 2. EU AI Act: Bilmemiz gerekenler

### 2.1 Neden bizi ilgilendiriyor?

- **Sınır ötesi etki:** Türk şirketi olsak bile, ürün **AB pazarına sunulursa veya çıktısı AB'de kullanılırsa** AI Act uygulanır. "AB'ye ölçeklenebilir" dediğimiz an konu bizim konumuzdur.
- Türkiye mevzuatı da büyük ölçüde AB'yi takip ediyor. "Bugünden AI Act'e hazır" demek güçlü bir pitch cümlesi.

### 2.2 Risk piramidi

| Seviye | Örnek | Yükümlülük |
|---|---|---|
| 🔴 **Yasak (md. 5)** | Sosyal puanlama, manipülatif teknikler, iş yerinde/okulda duygu tanıma, internetten yüz kazıma | Hiç yapma. 2 Şubat 2025'ten beri yürürlükte |
| 🟠 **Yüksek risk** | **Ek III:** işe alım/CV eleme, eğitimde not/sınav değerlendirme, kredi skorlama, sigorta fiyatlama, kamu hizmetine erişim. **Ek I:** tıbbi cihaz gibi regüle ürünlerin içindeki YZ | Risk yönetimi, veri yönetişimi, teknik dokümantasyon, loglama, insan denetimi, doğruluk/robustluk, AB veri tabanına kayıt |
| 🟡 **Sınırlı risk / şeffaflık (md. 50)** | Chatbot, YZ ile üretilmiş görsel/metin, deepfake | Kullanıcıya **"YZ ile konuşuyorsun"** de; üretilmiş içeriği **makinece okunabilir şekilde işaretle** |
| 🟢 **Minimal risk** | Spam filtresi, oyun içi YZ | Gönüllü davranış kuralları |

Ayrıca: **Genel amaçlı modeller (GPAI)** için yükümlülükler Ağustos 2025'ten beri geçerli. Bu yükümlülük **Meta'nın** (model sağlayıcısı) üzerinde. Biz modeli kullanan "sağlayıcı/uygulayıcı" tarafız.

### 2.3 Güncel takvim (Digital Omnibus sonrası, 2026 ortasında kabul edildi)

| Tarih | Ne oluyor |
|---|---|
| 2 Şubat 2025 | Yasaklar + YZ okuryazarlığı |
| 2 Ağustos 2025 | GPAI kuralları, yönetişim, cezalar |
| 2 Ağustos 2026 | Genel uygulama + şeffaflık (md. 50) |
| **2 Aralık 2026** | Bazı YZ içerik işaretleme yükümlülükleri için kaydırılmış tarih (yani **yarışmadan 2 gün önce!**) |
| **2 Aralık 2027** | Ek III yüksek risk sistemleri (eskiden Ağustos 2026'ydı, ertelendi) |
| **2 Ağustos 2028** | Ek I (regüle ürün içi) yüksek risk sistemleri |

> Omnibus ile ayrıca: yüksek risk sayılmadığını düşündüğün sistemleri bile AB veri tabanına kaydetme zorunluluğu getirildi. Kesin tarihleri resmi metinden teyit edin.

### 2.4 Cezalar (jüri sorarsa)

- Yasak uygulamalar: **35 milyon € veya küresel cironun %7'si** (hangisi yüksekse)
- Diğer yükümlülükler: **15 milyon € veya %3**
- Yanlış bilgi verme: **7,5 milyon € veya %1**
- KOBİ/girişimler için düşük olan tutar esas alınır.

### 2.5 Rol ayrımı

| Rol | Kim | Ana yükümlülük |
|---|---|---|
| GPAI sağlayıcısı | Meta (Muse Glimmer) | Model dokümantasyonu, telif politikası |
| **Sağlayıcı (provider)** | **Biz**: YZ sistemini kendi adımızla piyasaya süren | Sınıflandırma, şeffaflık, (yüksek riskse) uygunluk |
| Uygulayıcı (deployer) | Ürünümüzü kullanan şirket | İnsan denetimi, kullanım talimatına uyma |

---

## 3. Fikirlerimize göre risk haritası

### Fikir A: "Şirketlere regülasyon denetleyici ürün" (Compliance Copilot)

Uyumun kendisi ürün. KVKK + AI Act bizim için hem konu hem kalite kanıtı.

| Soru | Cevap |
|---|---|
| AI Act sınıfı | Büyük ihtimalle **sınırlı risk** (hukuki bilgi asistanı; insan karar veriyor) |
| KVKK riski | Müşteri şirketin belgeleri (aydınlatma metni, envanter, sözleşme) içinde kişisel veri olabilir → **yükleme öncesi maskeleme** |
| En büyük risk | **Halüsinasyon** = yanlış madde numarası = güven kaybı. Çözüm: RAG + madde atfı + kural tabanlı kontrol |
| Uyarı | "Hukuki tavsiye değildir, karar destek aracıdır" ibaresi |

**Ürün modülleri (48 saatte yapılabilir MVP):**

1. **AI Act Risk Sınıflandırıcı:** 8-10 soruluk karar ağacı (deterministik) → risk sınıfı + yükümlülük listesi + son tarih. LLM yalnızca serbest metin açıklamayı sorulara eşler.
2. **KVKK Boşluk Analizi:** Şirketin aydınlatma metnini yükle → md. 10'daki zorunlu unsurların kontrol listesi (✅/❌) + eksikler için öneri.
3. **Kaynaklı cevap (RAG):** Kanun metni + KVKK rehberleri + AI Act metni madde madde indekslenir; her cevapta `[KVKK md. 9/1]` gibi atıf.
4. **Uyum raporu çıktısı:** PDF/Markdown "uyum karnesi" + 🟢/🟡/🔴 skor.

### Fikir B: Kronik hastaya yemek fotoğrafından 🟢/🟡/🔴 uyarı (raporlardaki aday fikir)

| Soru | Cevap |
|---|---|
| KVKK | **Özel nitelikli (sağlık) veri** → açık rıza şart, en sıkı güvenlik |
| AI Act | **Tanı/tedavi önerirse** tıbbi cihaz (MDR) → **Ek I yüksek risk**. "Bilgilendirme ve farkındalık, tıbbi tavsiye değil" konumlandırması ile sınırlı riskte kalınır. İddiayı abartma! |
| Fotoğraf | Yüz, konum (EXIF), ev içi görüntü sızabilir → kırp + EXIF sil |
| Yurt dışı aktarım | Sağlık verisi + yurt dışı API = en riskli kombinasyon → **yerel model / anonimleştirme** |

---

## 4. Ürüne nasıl entegre ederiz? (Teknik karşılıklar)

| # | Özellik | Hangi kurala karşılık | Zorluk | 48 saatte? |
|---|---|---|---|---|
| 1 | **Katmanlı aydınlatma + ayrı açık rıza ekranı** (onay kutuları önceden işaretli DEĞİL) | KVKK md. 5, 6, 10 | Kolay | ✅ Şart |
| 2 | **"🤖 YZ tarafından üretildi" rozeti** + chatbot açılış mesajı | AI Act md. 50 | Kolay | ✅ Şart |
| 3 | **PII maskeleme katmanı**: LLM'e gitmeden önce TCKN, telefon, e-posta, isim regex/NER ile `[TCKN]` yapılır | KVKK md. 4 (minimizasyon), md. 9 | Orta | ✅ Şart |
| 4 | **Yerel model modu** (Muse Glimmer lokal / on-device) → veri Türkiye'de kalır | KVKK md. 9 | Orta | ✅ Pitch'in yıldızı |
| 5 | **Kaynak göster + güven skoru**: her çıktıda kural/madde atfı | KVKK doğruluk ilkesi, AI Act şeffaflık | Orta | ✅ |
| 6 | **İnsan onayı (human-in-the-loop)**: YZ önerir, kullanıcı onaylar | AI Act insan denetimi, KVKK md. 11(g) | Kolay | ✅ |
| 7 | **"Bu karara itiraz et / yanlış" butonu** | KVKK md. 11(g) | Kolay | ✅ |
| 8 | **Denetim izi (audit log)**: istek zamanı, model sürümü, maskelenmiş girdi, çıktı | AI Act loglama, KVKK md. 12 | Kolay | ✅ |
| 9 | **"Verimi indir / hesabımı sil" endpoint'i** | KVKK md. 7, 11 | Kolay | ✅ |
| 10 | **Saklama süresi (TTL)**: ör. fotoğraf 24 saat, log 90 gün sonra silinir | KVKK md. 7 | Kolay | ⚪ Config'te göster |
| 11 | Şifreleme (at-rest + TLS), rol tabanlı erişim | KVKK md. 12 | Orta | ⚪ Mimari diyagramda göster |
| 12 | Repo'da `COMPLIANCE.md` (risk sınıfı, veri akışı, DPIA-lite, model kartı) | AI Act teknik dokümantasyon | Kolay | ✅ Jüri GitHub'a bakıyor |

### 4.1 Önerilen veri akışı

```
Kullanıcı ──(rıza ✔)──▶ Frontend
                          │
                          ▼
                 ┌─────────────────┐
                 │ PII Maskeleme    │  TCKN/tel/e-posta/isim → [ETİKET]
                 │ + EXIF temizleme │
                 └────────┬────────┘
                          ▼
                 ┌─────────────────┐     ┌──────────────────┐
                 │ Muse Glimmer     │────▶│ Kural/Doğrulama   │  deterministik kontrol,
                 │ (lokal tercihli) │     │ katmanı (RAG +    │  madde atfı
                 └─────────────────┘     │ karar tablosu)    │
                                         └────────┬─────────┘
                                                  ▼
                          🤖 rozetli çıktı + kaynak + güven skoru
                                                  │
                                   Kullanıcı onayı / itiraz
                                                  │
                                   Audit log (maskelenmiş, TTL'li)
```

### 4.2 Muse Glimmer'a özel not

- Bulut API kullanıyorsanız: sunucu lokasyonunu ve Meta'nın veri kullanım şartlarını (eğitime kullanılıyor mu?) teknik brifte sorun. **Mentorluk oturumunda (Cmt 14:30) sorulacak ilk soru bu olsun.**
- Lokal mod varsa "veri cihazdan çıkmıyor" iddiası KVKK md. 9 sorununu tamamen ortadan kaldırır. Bu en güçlü tek cümlemiz.

---

## 5. Pitch'e nasıl yansıtırız?

**1 slayt: "Compliance by Design"**: solda veri akışı diyagramı, sağda tablo:

| Risk | Kural | Bizim çözüm |
|---|---|---|
| Veri yurt dışına çıkıyor | KVKK md. 9 | Lokal model + maskeleme |
| Kullanıcı YZ olduğunu bilmiyor | AI Act md. 50 | 🤖 rozeti |
| Yanlış/uydurma cevap | Doğruluk ilkesi | Kaynaklı RAG + kural katmanı |
| Otomatik karar | KVKK md. 11(g) | İnsan onayı + itiraz |

**Rakip analizine ekle:** "Global uyum araçları (OneTrust, Vanta vb.) KVKK'yı ve Türkçe mevzuatı yüzeysel kapsıyor; biz KVKK + AI Act'i birlikte, Türkçe ve kaynaklı veriyoruz." (Fikir A için.)

### Jürinin sorabileceği sorular ve hazır cevaplar

| Soru | Cevap |
|---|---|
| "Verileri nerede tutuyorsunuz?" | Maskeleme sonrası, mümkünse yerel; ham veri TTL ile siliniyor |
| "Model halüsinasyon görürse?" | Kural katmanı + kaynak zorunluluğu; kaynaksız cevap gösterilmiyor |
| "AI Act'te hangi risk sınıfındasınız?" | Sınırlı risk; yüksek riske girmemek için tanı/nihai karar vermiyoruz, insan onaylıyor |
| "Açık rıza nasıl alınıyor?" | Ayrı ekran, önceden işaretlenmemiş kutu, geri alınabilir |
| "AB'ye açılınca ne değişir?" | Zaten AI Act şeffaflık kurallarına uyuyoruz; GDPR tarafı KVKK ile büyük ölçüde örtüşüyor |

---

## 6. 48 saatlik öncelik listesi

**Mutlaka (MVP):** rıza ekranı · 🤖 rozeti · PII maskeleme · kaynaklı çıktı · insan onayı/itiraz · `COMPLIANCE.md`
**Güzel olur:** lokal model demosu · audit log ekranı · "verimi sil" butonu · uyum skoru paneli
**Sadece slaytta:** şifreleme, TTL, standart sözleşme süreci, VERBİS

## 7. Hackathon öncesi yapılacaklar

- [ ] KVKK 15 soruluk YZ rehberini bir kişi okusun (30 dk)
- [ ] AI Act md. 5, md. 50 ve Ek III listesini bir kişi okusun
- [ ] `COMPLIANCE.md` şablonunu şimdiden repo'ya koyun
- [ ] PII maskeleme regex'lerini (TCKN, telefon, IBAN, e-posta) önceden yazın
- [ ] Mentorlar için soru: "Muse Glimmer verisi nerede işleniyor, lokal çalışıyor mu?"

---

## Kaynaklar

- [KVKK: Üretken Yapay Zekâ ve Kişisel Verilerin Korunması Rehberi (15 Soruda)](https://www.kvkk.gov.tr/Icerik/8547/uretken-yapay-zeka-ve-kisisel-verilerin-korunmasi-rehberi-15-soruda)
- [KVKK: Etken Yapay Zekâ (Agentic AI)](https://www.kvkk.gov.tr/Icerik/8683/etken-yapay-zeka-agentic-ai)
- [KVKK: İş Yerlerinde Üretken YZ Araçlarının Kullanımı](https://www.kvkk.gov.tr/Icerik/8674/is-yerlerinde-uretken-yapay-zeka-araclarinin-kullanimi)
- [CMS: KVKK değişiklik teklifi (YZ içerikleri)](https://cms.law/en/tur/legal-updates/tuerkiye-proposes-amendment-to-data-protection-law-introducing-platform-liability-for-ai-generated-content)
- [CMS: Türkiye YZ regülasyonu](https://cms.law/en/int/expert-guides/ai-regulation-scanner/tuerkiye)
- [Council: Digital Omnibus on AI final onay](https://eeas.europa.eu/delegations/chile/artificial-intelligence-council-gives-final-green-light-simplify-and-streamline-rules_en)
- [Orrick: Digital Omnibus 8 değişiklik](https://www.orrick.com/ja-JP/Insights/2026/07/EU-AI-Act-Update-Digital-Omnibus-Finalizes-8-Compliance-Changes)
- [Gibson Dunn: Ertelenen yüksek risk tarihleri](https://www.gibsondunn.com/eu-ai-act-omnibus-agreement)
- [Pinsent Masons: Omnibus anlaşması](https://www.pinsentmasons.com/Out-Law/News/Rules-high-risk-AI-delayed-under-EU-omnibus-deal)
- [AKOS: Digital Omnibus SSS](https://www.akos-rs.si/en/umetna-inteligenca/explore/frequently-asked-questions-and-answers/digital-omnibus-on-artificial-intelligence)
