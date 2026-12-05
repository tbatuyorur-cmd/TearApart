// POST /api/adim/:id/basla {kullanici_tahmini_dk} → {basladi_at} (#6). Tekrar basılırsa zamanlayıcı yeniden başlar.
import { BASLA_SEMA } from '../../../../../lib/adim.ts';
import { adimOku } from '../../../../../lib/adimOku.ts';
import { db } from '../../../../../lib/db.ts';
import { govdeOku, guvenli, hata } from '../../../../../lib/http.ts';

export const POST = guvenli<RouteContext<'/api/adim/[id]/basla'>>(async (istek, ctx) => {
  const o = await adimOku((await ctx.params).id);
  if ('yanit' in o) return o.yanit;
  const g = await govdeOku<{ kullanici_tahmini_dk: number }>(istek, BASLA_SEMA);
  if ('yanit' in g) return g.yanit;
  if (o.adim.durum === 'bitti') return hata(409, 'Bu adım zaten bitmiş.');

  const basladi_at = new Date().toISOString();
  const { data, error } = await db()
    .from('adimlar')
    .update({ durum: 'basladi', basladi_at, kullanici_tahmini_dk: g.veri.kullanici_tahmini_dk })
    .eq('id', o.adim.id)
    .neq('durum', 'bitti')
    .select('id');
  if (error) throw error;
  if (!data.length) return hata(409, 'Bu adım zaten bitmiş.');
  return Response.json({ basladi_at });
});
