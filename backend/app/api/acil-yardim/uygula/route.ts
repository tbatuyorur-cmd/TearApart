// POST /api/acil-yardim/uygula: Acil Yardım sohbetinin önerdiği değişikliği yazar. Planlayıcı bir sonraki
// GET /api/bugun ya da /api/takvim çağrısında yeni ayarlarla planı yeniden kurar. Sözleşme: shared/api-sozlesmesi.md
import { guncelleme, UYGULA_SEMA } from '../../../../lib/acilYardim.ts';
import type { Oneri } from '../../../../lib/acilYardim.ts';
import { db } from '../../../../lib/db.ts';
import { govdeOku, guvenli, hata } from '../../../../lib/http.ts';
import { turkiyeGunu } from '../../../../lib/zaman.ts';

export const POST = guvenli(async (istek) => {
  const g = await govdeOku<{ kullanici_id: string; oneri: Oneri }>(istek, UYGULA_SEMA);
  if ('yanit' in g) return g.yanit;
  const satir = guncelleme(g.veri.oneri, turkiyeGunu());
  if (!Object.keys(satir).length) return hata(400, 'Uygulanacak değişiklik yok.');

  const { data, error } = await db().from('kullanicilar').update(satir).eq('id', g.veri.kullanici_id).select('id');
  if (error) throw error;
  if (!data.length) return hata(404, 'Kullanıcı bulunamadı.');
  return Response.json({ tamam: true });
});
