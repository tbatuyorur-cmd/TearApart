// POST /api/kullanici: kayıt (isim, e-posta), rıza ve müsaitlik. Sözleşme: shared/api-sozlesmesi.md
import { db } from '../../../lib/db.ts';
import { govdeOku, guvenli } from '../../../lib/http.ts';
import { KAYIT_SEMA, kayitSatiri } from '../../../lib/kayit.ts';
import type { KayitGovdesi } from '../../../lib/kayit.ts';

export const POST = guvenli(async (istek) => {
  const g = await govdeOku<KayitGovdesi>(istek, KAYIT_SEMA);
  if ('yanit' in g) return g.yanit;

  const { data, error } = await db().from('kullanicilar').insert(kayitSatiri(g.veri)).select('id').single();
  if (error) throw error;
  return Response.json({ kullanici_id: data.id }, { status: 201 });
});
