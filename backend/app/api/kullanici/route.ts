// POST /api/kullanici: kayıt, rıza ve müsaitlik. DELETE: verilerimi sil. Sözleşme: shared/api-sozlesmesi.md
import { db } from '../../../lib/db.ts';
import { govdeOku, guvenli, hata } from '../../../lib/http.ts';
import { kullaniciyiSil } from '../../../lib/silme.ts';
import { dizi, metin, nesne, tam, UUID } from '../../../lib/sema.ts';

const SEMA = nesne(
  {
    takma_ad: metin({ minLength: 1, maxLength: 40 }),
    riza_surumu: metin({ minLength: 1, maxLength: 20 }),
    gunluk_dakika: tam(10, 600),
    uygun_gunler: dizi(tam(1, 7), { minItems: 1, maxItems: 7 }),
    verimli_saatler: { type: ['string', 'null'], maxLength: 100 },
  },
  ['takma_ad', 'riza_surumu'], // gerisinin veritabanında varsayılanı var
);

type Govde = {
  takma_ad: string;
  riza_surumu: string;
  gunluk_dakika?: number;
  uygun_gunler?: number[];
  verimli_saatler?: string | null;
};

export const POST = guvenli(async (istek) => {
  const g = await govdeOku<Govde>(istek, SEMA);
  if ('yanit' in g) return g.yanit;
  const satir = { ...g.veri, takma_ad: g.veri.takma_ad.trim() };
  if (satir.uygun_gunler) satir.uygun_gunler = [...new Set(satir.uygun_gunler)].sort((a, b) => a - b);

  const { data, error } = await db()
    .from('kullanicilar')
    .insert(satir)
    .select('id')
    .single();
  if (error) throw error;
  return Response.json({ kullanici_id: data.id }, { status: 201 });
});

// DELETE /api/kullanici: verilerimi sil (#33). PDF'ler ve bütün kayıtlar silinir; geri alınamaz.
export const DELETE = guvenli(async (istek) => {
  const g = await govdeOku<{ kullanici_id: string }>(istek, nesne({ kullanici_id: UUID }));
  if ('yanit' in g) return g.yanit;
  const vardi = await kullaniciyiSil(db(), g.veri.kullanici_id);
  if (!vardi) return hata(404, 'Kullanıcı bulunamadı.');
  return Response.json({ silindi: true });
});

