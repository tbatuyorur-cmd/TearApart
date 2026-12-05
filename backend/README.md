# backend/

**Sahibi: batu.** Değiştirmeden önce issue'da haber verin.

Frontend'in çağırdığı API uçları, AI çağrıları, planlayıcı ve oyun kuralları burada.
Tasarım: [../docs/backend-tasarim.md](../docs/backend-tasarim.md). Uçlar: [../shared/api-sozlesmesi.md](../shared/api-sozlesmesi.md).

| Yol | Ne |
|---|---|
| `app/api/*/route.ts` | API uçları (Next.js route handler'ları) |
| `lib/planlayici.ts` | Adımları günlere yerleştirir (saf fonksiyon, testli) |
| `lib/profilSohbet.ts` | Kurulumdaki profil sohbeti: şemalar, istem, profil birleştirme (#49) |
| `lib/sema.ts` | İstek ve AI cevabı doğrulama |
| `lib/http.ts` | Ortak hata cevabı, gövde okuma, beklenmeyen hata yakalama |
| `lib/db.ts` | Supabase istemcisi (yalnızca sunucuda) |

Çalıştırma (`backend/` içinde, Node 23.6+):

```bash
npm install
npm run dev     # http://localhost:3001
npm test
```

API anahtarları yalnızca `backend/.env` dosyasında; değişken adları `.env.example`'da.

## Veritabanı (Supabase)

- Proje: `TearApart` (Frankfurt, eu-central-1). Şema: [../supabase/migrations/](../supabase/migrations/).
- Frontend veritabanına doğrudan bağlanmaz; yalnızca backend `SUPABASE_SERVICE_KEY` ile bağlanır. Bu yüzden tablolarda RLS açık ve politika yok (anon anahtarla hiçbir şey okunamaz).
- RAG araması: `select * from parca_ara(<ders_id>, <sorgu_vektoru>, 3)` (supabase-js'te `rpc('parca_ara', ...)`).
- PDF'ler özel `belgeler` deposunda; yol: `<kullanici_id>/<belge_id>.pdf`.
- Şemayı değiştirmek için yeni bir migration dosyası ekleyin; eski dosyayı değiştirmeyin.

## Demo verisi

- Demo kullanıcısı: **`de300000-0000-4000-8000-000000000001`** ("Ayşe"). Frontend'in "Demo ile başla" butonu bu kimliği kullanabilir.
- İçerik: Mikroiktisat (vize 10 gün sonra, 6 konu, 24 adım) ve İstatistik (vize 14 gün sonra, 3 konu, 7 adım); son 14 günde 15 bitmiş adım, 9 quiz cevabı, dün kaçırılmış 1 adım. Tahmin isabeti zamanla artıyor, 5 rozetin hepsi kazanılmış, en verimli saat 10:00-12:00.
- Tarihler yüklendiği güne göre görelidir. Demodan önce tekrar yükleyin (eski demo verisini silip yeniden yazar, başka kullanıcıya dokunmaz):
  1. `node backend/scripts/demo-tohum.ts > supabase/seed/demo.sql` (içerik değiştiyse)
  2. `supabase/seed/demo.sql`'i Supabase SQL Editor'de çalıştırın.
- Puanlar elle yazılmadı; üretici `lib/oyun.ts` kurallarıyla hesaplıyor ve rozet/verimli saat hikâyesini kendi içinde kontrol ediyor.
