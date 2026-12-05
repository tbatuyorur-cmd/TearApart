# TearApart

Odaklanmakta zorlanan (DEHB'li) üniversite öğrencileri için akademik kişisel asistan.
Dersleri gün gün, 10-15 dakikalık adımlara böler; kaçırılan günde suçlamadan planı yeniden kurar; çalışmayı oyunlaştırır.

YTU Startup House & Meta Student Hackathon, 4-6 Aralık 2026.

## Problem

DEHB'li öğrenci konuyu bilmediği için değil, çalışmaya başlayamadığı, zamanı yanlış tahmin ettiği ve planı tutturamadığı için dersten kalıyor.

## Nasıl çalışır?

1. Öğrenci derslerini, sınav tarihlerini ve ders PDF'lerini yükler.
2. AI materyali konulara ve küçük adımlara böler (RAG + yapılandırılmış çıktı).
3. Planlayıcı adımları sınav tarihine göre gün gün dağıtır.
4. Öğrenci her seferinde yalnızca sıradaki adımı görür: süre tahmini, zamanlayıcı, mini quiz, "Odağım dağıldı" butonu.
5. Dashboard: odak puanı, haftalık hedef, sınav yolları, tahmin isabeti, rozetler.

Ayrıntılar: [docs/uygulama-akisi.md](docs/uygulama-akisi.md) · [docs/backend-tasarim.md](docs/backend-tasarim.md)

## Klasörler

| Klasör | Ne | Sahibi |
|---|---|---|
| `backend/` | API, AI çağrıları, planlayıcı | batu |
| `frontend/` | Mobil öncelikli arayüz | furkan |
| `shared/` | API sözleşmesi | ikisi |
| `docs/` | Akış, tasarım, uyum rehberi | herkes |

## Takım ve çalışma düzeni

Görevler GitHub Issues'ta. Kurallar (insan ve agent için): [AGENTS.md](AGENTS.md).

## Güvenlik sınırları

Tanı koymaz, ilaç ya da tedavi önermez; DEHB tanısı sorulmaz ve saklanmaz. Uyum: [COMPLIANCE_CHECKLIST.md](COMPLIANCE_CHECKLIST.md).
