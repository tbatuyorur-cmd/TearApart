# backend/

**Sahibi: batu.** Değiştirmeden önce issue'da haber verin.

Frontend'in çağırdığı API uçları, AI çağrıları, planlayıcı ve oyun kuralları burada.
Tasarım: [../docs/backend-tasarim.md](../docs/backend-tasarim.md). Uçlar: [../shared/api-sozlesmesi.md](../shared/api-sozlesmesi.md).

| Yol | Ne |
|---|---|
| `lib/planlayici.ts` | Adımları günlere yerleştirir (saf fonksiyon, testli) |

Test: `node --test backend/lib/` (repo kökünden, Node 23.6+).

API anahtarları yalnızca `backend/.env` dosyasında; değişken adları `.env.example`'da.
