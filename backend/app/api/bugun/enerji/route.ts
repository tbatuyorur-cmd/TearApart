// POST /api/bugun/enerji: "Bugün enerjim düşük" aç/kapat. Yalnızca bugün için; yarın plan normale döner.
// Cevap GET /api/bugun ile aynı, böylece ekran yeni planı hemen gösterir. Sözleşme: shared/api-sozlesmesi.md
import { db } from '../../../../lib/db.ts';
import { govdeOku, guvenli, hata } from '../../../../lib/http.ts';
import { bugunCevabi, planiKur } from '../../../../lib/plan.ts';
import { nesne, UUID } from '../../../../lib/sema.ts';
import { turkiyeGunu } from '../../../../lib/zaman.ts';

export const POST = guvenli(async (istek) => {
  const g = await govdeOku<{ kullanici_id: string; dusuk: boolean }>(
    istek,
    nesne({ kullanici_id: UUID, dusuk: { type: 'boolean' } }),
  );
  if ('yanit' in g) return g.yanit;

  const bugun = turkiyeGunu();
  const { data, error } = await db()
    .from('kullanicilar')
    .update({ dusuk_enerji_gun: g.veri.dusuk ? bugun : null })
    .eq('id', g.veri.kullanici_id)
    .select('id');
  if (error) throw error;
  if (!data.length) return hata(404, 'Kullanıcı bulunamadı.');

  const plan = await planiKur(g.veri.kullanici_id, bugun);
  if (!plan) return hata(404, 'Kullanıcı bulunamadı.');
  return Response.json(bugunCevabi(plan));
});
