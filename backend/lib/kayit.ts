// POST /api/kullanici isteğinin şeması ve veritabanına yazılacak satıra çevrilmesi (#31).
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { dizi, metin, nesne, tam } from './sema.ts';

// Veritabanındaki kullanicilar_eposta_bicim kısıtıyla aynı kural. Baştaki/sondaki boşluğa izin verilir:
// kayitSatiri() kırpıp küçük harfe çevirdikten sonra veritabanına gider.
const EPOSTA = '^\\s*[^@\\s]+@[^@\\s]+\\.[^@\\s]+\\s*$';

export const KAYIT_SEMA = nesne(
  {
    ad: metin({ minLength: 1, maxLength: 60 }),
    eposta: metin({ minLength: 3, maxLength: 254, pattern: EPOSTA }),
    sifre: metin({ minLength: 1, maxLength: 128 }), // uzunluk kuralı yok (Batu, 6 Aralık); yalnızca boş olamaz
    riza_surumu: metin({ minLength: 1, maxLength: 20 }),
    gunluk_dakika: tam(10, 600),
    uygun_gunler: dizi(tam(1, 7), { minItems: 1, maxItems: 7 }),
    verimli_saatler: { type: ['string', 'null'], maxLength: 100 },
  },
  ['ad', 'eposta', 'sifre', 'riza_surumu'], // gerisinin veritabanında varsayılanı var
);

export type KayitGovdesi = {
  ad: string;
  eposta: string;
  sifre: string;
  riza_surumu: string;
  gunluk_dakika?: number;
  uygun_gunler?: number[];
  verimli_saatler?: string | null;
};

// Şifre düz metin saklanmaz: "scrypt$tuz$özet" (hex). Giriş ekranı gelince sifreDogru() ile karşılaştırılır.
export function sifreOzeti(sifre: string) {
  const tuz = randomBytes(16);
  return `scrypt$${tuz.toString('hex')}$${scryptSync(sifre, tuz, 64).toString('hex')}`;
}

export function sifreDogru(sifre: string, ozet: string) {
  const [tur, tuz, beklenen] = ozet.split('$');
  if (tur !== 'scrypt' || !tuz || !beklenen) return false;
  return timingSafeEqual(scryptSync(sifre, Buffer.from(tuz, 'hex'), 64), Buffer.from(beklenen, 'hex'));
}

export function kayitSatiri({ sifre, ...g }: KayitGovdesi) {
  const satir = { ...g, ad: g.ad.trim(), eposta: g.eposta.trim().toLowerCase(), sifre_ozeti: sifreOzeti(sifre) };
  if (satir.uygun_gunler) satir.uygun_gunler = [...new Set(satir.uygun_gunler)].sort((a, b) => a - b);
  return satir;
}
