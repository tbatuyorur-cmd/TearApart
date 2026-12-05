# frontend/

**Sahibi: furkan.** Değiştirmeden önce issue'da haber verin.

Mobil öncelikli arayüz. Çatı (framework) seçimi furkan'da.
Ekranlar ve akış: [../docs/uygulama-akisi.md](../docs/uygulama-akisi.md).
Backend hazır olana kadar [../shared/api-sozlesmesi.md](../shared/api-sozlesmesi.md)'deki örnek cevaplarla sahte veriyle çalışılabilir.

## Çalıştırma

```
cd frontend
npm install
npm run dev
```

http://localhost:3000 açılır. `NEXT_PUBLIC_API_URL` boşsa (bkz. `.env.example`) ekranlar sözleşmedeki örnek cevaplarla çalışır; gerçek backend için `.env.local` dosyasına adresini yazın.

| Yol | Ne |
|---|---|
| `src/lib/api.ts` | Backend'e tek giriş noktası; sahte/gerçek veri burada seçilir |
| `src/lib/tipler.ts` | Sözleşmedeki cevap tipleri |
| `src/app/globals.css` | Renkler (sıcak beyaz + yumuşak yeşil) ve fontlar |

Çatı: Next.js 16 + TypeScript + Tailwind 4, mobil öncelikli web.
