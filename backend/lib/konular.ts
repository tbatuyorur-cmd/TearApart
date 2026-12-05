// PUT /api/ders/:id/konular isteği (#32): şema ve şemanın yakalayamadığı kurallar.
import { dizi, metin, nesne, tam, UUID } from './sema.ts';

export const KONULAR_SEMA = nesne({
  kullanici_id: UUID,
  konular: dizi(
    nesne(
      {
        id: UUID, // varsa mevcut konu güncellenir, yoksa yeni konu eklenir
        ad: metin({ minLength: 1, maxLength: 120 }),
        sira: tam(1, 500),
        onem: tam(1, 3),
        sinav_id: { type: ['string', 'null'], pattern: UUID.pattern },
      },
      ['ad', 'sira', 'onem', 'sinav_id'],
    ),
    { minItems: 1, maxItems: 60 },
  ),
});

export type KonularGovdesi = {
  kullanici_id: string;
  konular: { id?: string; ad: string; sira: number; onem: number; sinav_id: string | null }[];
};

// Aynı konu iki kez ya da aynı sıra iki kez olamaz.
export function konuListesiHatalari(konular: KonularGovdesi['konular']): string[] {
  const hatalar: string[] = [];
  const tekrar = <T,>(x: T[]) => x.filter((v, i) => x.indexOf(v) !== i);
  if (tekrar(konular.flatMap((k) => (k.id ? [k.id] : []))).length) hatalar.push('Aynı konu listede birden fazla kez var.');
  if (tekrar(konular.map((k) => k.sira)).length) hatalar.push('İki konunun sırası aynı olamaz.');
  return hatalar;
}

export const kirpilmis = (konular: KonularGovdesi['konular']) => konular.map((k) => ({ ...k, ad: k.ad.trim() }));

// Veritabanı fonksiyonunun hata kodları → HTTP (supabase/migrations/20261206000000_konulari_degistir.sql).
export const KONU_HATA_KODU: Record<string, number> = { TA404: 404, TA400: 400, TA409: 409 };
