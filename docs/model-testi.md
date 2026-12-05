# Model testi: Muse Ember ve Claude Haiku 5.5 (#1)

Tarih: 5 Aralık 2026. Betik: `backend/scripts/model-testi.ts`. Ham çıktılar repoya girmez (`backend/scripts/sonuclar/`).

**Materyal**
- Syllabus: `backend/scripts/ornek-syllabus.txt` (END3991 Yöneylem Araştırması II için **sentetik** izlence; 14 hafta, vize 12 Kasım, 2 ödev, tarihi belli olmayan final).
- Ders notu: END3991 Yöneylem Araştırması II, Ağ Modelleri ders notu (gerçek, Türkçe, 19 sayfa PDF). PDF modele doğrudan gönderildi; iki model de kendisi okudu.
- İstek: OpenRouter, JSON şeması `strict: true`, yalnızca şemayı destekleyen sağlayıcılar. `temperature` gönderilmedi (Haiku sağlayıcıları kabul etmiyor).

## Sonuç

| | Muse Ember | Claude Haiku 5.5 |
|---|---|---|
| **Syllabus → konular ve sınavlar** | 3,1 sn, 0,0020 $ | 3,0 sn, 0,0008 $ |
| Sınav tarihleri | ✅ vize, 2 ödev doğru; final `null` + açıklama | ✅ aynı |
| Konu önemi (1-3) | ✅ ayırt ediyor: giriş konuları 1, sınav konuları 3 | ❌ 11 konunun hepsine 3 |
| **Ders notu → adımlar** | 7,2 sn, 0,0031 $ | 3,2 sn, 0,0073 $ |
| Konu / adım | 7 konu, 34 adım | 7 konu, 43 adım |
| JSON şemasına uyum | ✅ 0 hata | ❌ 18 hata (`zorluk` 1-3 dışında) |
| Adım süreleri | 10-15 dk | 8-15 dk |
| Her konuda soru çözme | ✅ | ✅ |
| Adım kalitesi | Somut, Türkçe, nota dayalı; her adımda açık **bitiş ölçütü** ("bitiş: 5 sembolün tanımı yazılı") | Somut, Türkçe, nota dayalı; daha çok soru çözme adımı |

Örnek (aynı bölüm):
- Ember: "Sayfa 6'daki slayt örneğini çöz, toplam arz 18, toplam talep 14 ve dengesizlik 4 hesabını yapıp bD = -4 değerini yaz (bitiş: 3 hesabın sonucu ve kukla düğüm kararı yazılı)."
- Haiku: "Sayfa 6'daki slayt örneğinde toplam arz (18), toplam talep (14) ve kukla hedef b_D = -4 değerlerini kendi hesabınla doğrula."

## Karar

**Ana model: `meta/muse-ember`.** Şemaya her seferinde uydu, konu önemini ayırt etti (planlayıcının önceliklendirmesi bunu kullanıyor), adımlarda DEHB için önemli olan "ne zaman bitti" ölçütünü kendiliğinden yazdı, daha ucuz ve Meta modeli.
**Yedek: `anthropic/claude-haiku-5.5`.** Daha hızlı, içerik kalitesi yakın; ama strict şemayı sağlayıcı uygulamıyor, cevabı her zaman `lib/sema.ts` ile doğrulayıp gerekirse tekrar istemek şart.

## #4 için çıkan notlar

1. **Sayfa numaraları güvenilmez:** iki model de PDF'te olmayan sayfa numaraları yazdı (Ember en büyük 25, Haiku 21; PDF 19 sayfa). Muhtemelen notun içindeki slayt numaralarını kullanıyorlar. Backend sayfa aralığını PDF'in sayfa sayısıyla sınırlamalı ya da "slayt" diye göstermeli.
2. **Şema doğrulaması şart:** `strict: true` her sağlayıcıda uygulanmıyor. Her AI cevabı `dogrula()` ile kontrol edilmeli; hata varsa bir kez tekrar istenmeli.
3. **Süre ve maliyet:** 19 sayfalık PDF'i bölmek 3-8 sn ve yarım sentten az. Hackathon boyunca maliyet önemsiz.
4. Ders notunda "sınav stratejileri, tuzaklar" gibi konu dışı bölümler de konu olarak çıktı; öğrenci kurulumda konu düzeltme ekranında (#32) silebilir.
