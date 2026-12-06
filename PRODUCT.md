# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

Mobil öncelikli web uygulaması (Next.js 16 + Tailwind 4). Canlı: https://tearapart.vercel.app (API: https://tearapart-api.vercel.app).

## Users

Odaklanmakta zorlanan Türk üniversite öğrencisi; DEHB tanısı olan da olmayan da. Sınav yaklaşırken, çoğunlukla telefondan, tek bir soruya cevap arıyor: "Bugün ne çalışacağım?" Konuyu bilmediği için değil, çalışmaya başlayamadığı, zamanı yanlış tahmin ettiği ve planı tutturamadığı için zorlanıyor. Başka bir kitle (ör. üniversite birimleri) şu an tasarımın hedefi değil.

## Product Purpose

Dersleri sınav tarihine göre gün gün, 10-15 dakikalık adımlara böler; kaçırılan günde suçlamadan planı yeniden kurar; çalışmayı oyunlaştırır. Başarı: öğrencinin bugünkü adıma başlaması ve sınava yetişmesi.

Şu anki ufuk hackathon: YTU Startup House & Meta Student Hackathon, teslim ve jüri demosu Pazar 6 Aralık 2026, 13:00. Kararlar önce demoda iyi çalışmaya göre verilir.

## Positioning

Genel planlayıcılar (ör. Tiimo) öğrencinin yazdığını planlar; TearApart dersin kendisinden (syllabus ve slayt PDF'i ya da konu başlıkları) ve sınav tarihinden plan çıkarır. Fark: sınava bağlı tek adım ekranı, suçlamasız yeniden planlama, kişisel süre katsayısıyla zaman kalibrasyonu ve tahmin oyunu.

## Operating Context

- Akış: Kurulum (isim, e-posta, şifre, rıza → profil sohbeti/müsaitlik → dersler ve sınavlar → PDF ya da konu başlıkları) → Bugün → Takvim → Serüven. Alt menü: Bugün · Takvim · Serüven.
- Bugün ekranı: yalnızca sıradaki adım; "Eğer… o zaman başlarım" planı, süre tahmini → zamanlayıcı → "Bitirdim"; "Odağım dağıldı" adımı küçültür ya da mola önerir; "Bugün enerjim düşük" bugünü yarıya indirir. Her sınav bir boss, biten adım bossa vuruş.
- Serüven (eski adı İlerleme): odak puanı, kupa barı (bronz → efsane), haftalık hedef halkası, sınav yolları, tahmin isabeti, en verimli saat, rozetler, verilerimi sil.
- Arayüz dili Türkçe.

## Capabilities and Constraints

- AI yalnızca metinle uğraşır (PDF'ten konu çıkarma, adım yazma, profil sohbeti; Meta Muse Ember, yedek Claude Haiku, OpenRouter üzerinden). Plan, puan ve süre hesapları kodda (backend). Çalışma sırasında AI yok: soru-cevap, özet ve quiz kapsam dışı.
- Kimlik tarayıcıdaki `kullanici_id`; giriş ekranı yok (şifre kayıtta alınıp özet olarak saklanıyor, giriş sonra).
- Oyunlaştırmada olmayacaklar: sıralama tablosu, puan kaybı, sıfırlanan seri, kızan bildirim. Puan hiç düşmez.
- KVKK: aydınlatma metni açılmadan "okudum" işaretlenemez, onay kutuları boş başlar, yurt dışı AI aktarımı için açık rıza kayıt şartı; DEHB tanısı ya da sağlık verisi sorulmaz, saklanmaz. Uygulama tanı koymaz, ilaç ya da tedavi önermez.
- `NEXT_PUBLIC_API_URL` boşsa frontend sahte backend'le (`frontend/src/lib/demo.ts`) çalışır; demo kullanıcısı `de300000-0000-4000-8000-000000000001`.

## Brand Commitments

- Ad: TearApart. Logo: `frontend/public/logo.webp`, uygulama ikonu `frontend/src/app/icon.png`.
- Ses: sakin, suçlamasız, kısa Türkçe; öğrenciye "sen" diye hitap ("Dün olmadı, sorun değil. Planı kaydırdım…"). Baskı ve utandırma yok.
- Seçilen maskot (aslan, kartal, panter, karga) yalnızca cihazda tutulur.

## Evidence on Hand

- Demo verisi: Supabase'deki demo kullanıcısı "Ayşe" (iki haftalık geçmiş) ve `supabase/seed/demo.sql`.
- Model karşılaştırması: `docs/model-testi.md`.
- Gerçek kullanıcı, kullanıcı yorumu, ölçülmüş sonuç, fiyat ya da kurum anlaşması yok; bunlar uydurulmamalı.

## Product Principles

1. Tek seferde tek adım: öğrencinin önünde karar değil, başlanacak bir sonraki iş durur.
2. Suçlama yok: kaçırılan gün, dağılan odak ve düşük enerji normal durumlardır; plan kendini düzeltir.
3. Zamanı görünür kıl: tahmin, gerçek süre ve kalan iş her zaman somut sayılarla gösterilir.
4. Ödül kaybettirmez: ilerleme yalnızca birikir; hiçbir şey sıfırlanmaz.
5. Hesap kodda, metin AI'da: sayılar ve plan tutarlı ve açıklanabilir kalır.

## Accessibility & Inclusion

- Hedef standart WCAG 2.2 AA (kontrast, klavye erişimi, ekran okuyucu).
- Kullanıcıların çoğu dikkat güçlüğü yaşıyor: düşük bilişsel yük, az seçenek, net tek eylem.
