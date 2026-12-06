# TearApart

Odaklanmakta zorlanan (DEHB'li) üniversite öğrencileri için sınav odaklı çalışma takvimi.
Dersleri gün gün, 10-15 dakikalık adımlara böler; kaçırılan günde suçlamadan planı yeniden kurar; çalışmayı oyunlaştırır.

**Canlı uygulama:** https://tearapart.vercel.app (mobil öncelikli; telefonda ya da dar pencerede açın)

YTU Startup House & Meta Student Hackathon, 4-6 Aralık 2026.

## Problem

DEHB'li öğrenci konuyu bilmediği için değil, çalışmaya başlayamadığı, zamanı yanlış tahmin ettiği ve planı tutturamadığı için dersten kalıyor.

## Nasıl çalışır?

1. **Kurulum:** isim, e-posta ve şifre, ardından kısa bir profil sohbeti: günde kaç dakika, hangi günler, hangi saatler. DEHB tanısı sorulmaz.
2. **Ders ekleme:** ders adı ve sınav tarihleri. Girdi iki yoldan biri:
   - **PDF ile:** syllabus ve slaytlar yüklenir, AI konuları ve adımları PDF'ten çıkarır.
   - **PDF'siz:** öğrenci konu başlıklarını yazar, AI her konu için adımları konu adından üretir.
3. **Plan (kod, AI değil):** adımlar sınav tarihinden geriye doğru günlere dağıtılır; her gün bekleyen adımlardan yeniden kurulur, kaçırılan gün kendiliğinden kayar.
4. **Bugün:** yalnızca sıradaki adım görünür. Süre tahmini → zamanlayıcı → bitir. Aklına başka bir şey gelirse **Düşünce parkı**na yazıp adıma döner; yine toparlayamazsa adım 5 dakikalık parçaya bölünür ya da mola önerilir. Her sınav bir boss; biten her adım bossa bir vuruş.
5. **Takvim:** bekleyen adımlar gün gün bloklar halinde.
6. **Serüven:** odak puanı, haftalık hedef, sınav yolları, tahmin isabeti, rozetler. Sıralama tablosu, puan kaybı ya da sıfırlanan seri yok. Plan tutmuyorsa **Takip Koçu** (Tilki) ile konuşup ayarları değiştirebilir.

AI yalnızca metinle uğraşır (konu çıkarma, adım yazma, profil sohbeti, Takip Koçu); plan, puan ve süre hesapları koddadır. Çalışma sırasında AI yoktur: soru-cevap, özet ve quiz kapsam dışı.

Ayrıntılar: [docs/uygulama-akisi.md](docs/uygulama-akisi.md) · [docs/backend-tasarim.md](docs/backend-tasarim.md) · API: [shared/api-sozlesmesi.md](shared/api-sozlesmesi.md)

## Model kullanımı

| Model | Nerede | Nasıl |
|---|---|---|
| Meta Muse Ember (`meta/muse-ember`) | Ana model | Syllabus/slayttan konu ve sınav çıkarma, adım üretme, profil sohbeti, Takip Koçu; JSON şemalı yapılandırılmış çıktı |
| Claude Haiku 5.5 | Yedek | Ana model cevap vermezse |

Karşılaştırma ve seçim gerekçesi: [docs/model-testi.md](docs/model-testi.md). Çağrılar OpenRouter üzerinden.

## Çalıştırma

İki ayrı Next.js uygulaması (Node 23.6+):

```bash
# backend: http://localhost:3001
cd backend && cp .env.example .env   # anahtarları doldur
npm install && npm run dev

# frontend: http://localhost:3000
cd frontend && npm install && npm run dev
```

Frontend `NEXT_PUBLIC_API_URL` boşsa sözleşmedeki örnek verilerle çalışır. Demo kullanıcısı ve demo modu (AI cevaplarını kayıttan döndürme): [backend/README.md](backend/README.md).

## Klasörler

| Klasör | Ne | Sahibi |
|---|---|---|
| `backend/` | API, AI çağrıları, planlayıcı, oyun kuralları | batu |
| `frontend/` | Mobil öncelikli arayüz (Kurulum · Bugün · Takvim · Serüven) | furkan |
| `shared/` | API sözleşmesi | ikisi |
| `supabase/` | Veritabanı şeması ve demo verisi | batu |
| `docs/` | Akış, tasarım, model testi, uyum rehberi | herkes |

Stack: Next.js 16 + TypeScript + Tailwind 4, Supabase (Frankfurt).

## Takım ve çalışma düzeni

Görevler GitHub Issues'ta. Kurallar (insan ve agent için): [AGENTS.md](AGENTS.md).

## Güvenlik sınırları

Tanı koymaz, ilaç ya da tedavi önermez; DEHB tanısı sorulmaz ve saklanmaz. Yüklenen ders materyali yalnızca o öğrenciye kalır. "Verilerimi sil" her şeyi kalıcı siler. Uyum: [COMPLIANCE_CHECKLIST.md](COMPLIANCE_CHECKLIST.md).

## Lisans

[MIT](LICENSE)
