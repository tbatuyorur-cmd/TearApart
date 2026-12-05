// POST /api/kullanici isteğinin şeması ve veritabanına yazılacak satıra çevrilmesi (#31).
import { dizi, metin, nesne, tam } from './sema.ts';

// Veritabanındaki kullanicilar_eposta_bicim kısıtıyla aynı kural. Baştaki/sondaki boşluğa izin verilir:
// kayitSatiri() kırpıp küçük harfe çevirdikten sonra veritabanına gider.
const EPOSTA = '^\\s*[^@\\s]+@[^@\\s]+\\.[^@\\s]+\\s*$';

export const KAYIT_SEMA = nesne(
  {
    ad: metin({ minLength: 1, maxLength: 60 }),
    eposta: metin({ minLength: 3, maxLength: 254, pattern: EPOSTA }),
    riza_surumu: metin({ minLength: 1, maxLength: 20 }),
    gunluk_dakika: tam(10, 600),
    uygun_gunler: dizi(tam(1, 7), { minItems: 1, maxItems: 7 }),
    verimli_saatler: { type: ['string', 'null'], maxLength: 100 },
  },
  ['ad', 'eposta', 'riza_surumu'], // gerisinin veritabanında varsayılanı var
);

export type KayitGovdesi = {
  ad: string;
  eposta: string;
  riza_surumu: string;
  gunluk_dakika?: number;
  uygun_gunler?: number[];
  verimli_saatler?: string | null;
};

export function kayitSatiri(g: KayitGovdesi) {
  const satir = { ...g, ad: g.ad.trim(), eposta: g.eposta.trim().toLowerCase() };
  if (satir.uygun_gunler) satir.uygun_gunler = [...new Set(satir.uygun_gunler)].sort((a, b) => a - b);
  return satir;
}
