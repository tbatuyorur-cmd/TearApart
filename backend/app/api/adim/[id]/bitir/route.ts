// POST /api/adim/:id/bitir {} → {gercek_dk, puan, bonus_puan, tahmin_isabeti, quiz} (#6). Quiz #7'de gelir.
import { bitir } from '../../../../../lib/adim.ts';
import { adimOku } from '../../../../../lib/adimOku.ts';
import { db } from '../../../../../lib/db.ts';
import { guvenli, hata } from '../../../../../lib/http.ts';

export const POST = guvenli<RouteContext<'/api/adim/[id]/bitir'>>(async (_istek, ctx) => {
  const o = await adimOku((await ctx.params).id);
  if ('yanit' in o) return o.yanit;
  const s = bitir(o.adim, new Date());
  if ('hata' in s) return hata(409, s.hata);

  // Yalnızca hâlâ aynı başlangıçla 'basladi' ise yaz: iki kez basılırsa puan iki kez verilmez.
  const { data, error } = await db()
    .from('adimlar')
    .update(s.guncelleme)
    .eq('id', o.adim.id)
    .eq('durum', 'basladi')
    .eq('basladi_at', o.adim.basladi_at!)
    .select('id');
  if (error) throw error;
  if (!data.length) return hata(409, 'Bu adım zaten bitmiş.');
  return Response.json({ ...s.cevap, quiz: [] });
});
