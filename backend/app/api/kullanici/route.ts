// POST /api/kullanici: kayıt (isim, e-posta, şifre), rıza ve müsaitlik. DELETE: verilerimi sil. Sözleşme: shared/api-sozlesmesi.md
import { db } from '../../../lib/db.ts';
import { govdeOku, guvenli, hata } from '../../../lib/http.ts';
import { KAYIT_SEMA, kayitSatiri } from '../../../lib/kayit.ts';
import type { KayitGovdesi } from '../../../lib/kayit.ts';
import { nesne, UUID } from '../../../lib/sema.ts';
import { kullaniciyiSil } from '../../../lib/silme.ts';

export const POST = guvenli(async (istek) => {
  const g = await govdeOku<KayitGovdesi>(istek, KAYIT_SEMA);
  if ('yanit' in g) return g.yanit;

  const { data, error } = await db().from('kullanicilar').insert(kayitSatiri(g.veri)).select('id').single();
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
