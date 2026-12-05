# backend/

**Sahibi: batu.** Değiştirmeden önce issue'da haber verin.

Frontend'in çağırdığı API uçları, AI çağrıları, planlayıcı ve oyun kuralları burada.
Tasarım: [../docs/backend-tasarim.md](../docs/backend-tasarim.md). Uçlar: [../shared/api-sozlesmesi.md](../shared/api-sozlesmesi.md).

| Yol | Ne |
|---|---|
| `app/api/*/route.ts` | API uçları (Next.js route handler'ları) |
| `lib/planlayici.ts` | Adımları günlere yerleştirir (saf fonksiyon, testli) |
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
