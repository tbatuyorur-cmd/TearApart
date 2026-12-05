// POST /api/adim/:id/dagildi {} → {kucuk_adim: {id, metin, ai_tahmini_dk}} ya da {mola_dk} (#6).
// İlk kez: AI 5 dakikalık küçük bir adım yazar, ana adımın önüne girer; ana adım beklemeye döner (zamanlayıcı sıfırlanır).
// Sonra ya da AI cevap veremezse: kısa mola. Ceza yok; dagildi_sayisi bitişte toparlanma bonusu verir.
import { AiHatasi, yapilandirilmis } from '../../../../../lib/ai.ts';
import { dagildiKarari, KUCULT_ISTEMI, KUCULT_SEMA, kucultIcerigi, MOLA_DK } from '../../../../../lib/adim.ts';
import { adimOku } from '../../../../../lib/adimOku.ts';
import { db } from '../../../../../lib/db.ts';
import { guvenli, hata } from '../../../../../lib/http.ts';
import { turkiyeGunu } from '../../../../../lib/zaman.ts';

export const maxDuration = 60;

export const POST = guvenli<RouteContext<'/api/adim/[id]/dagildi'>>(async (_istek, ctx) => {
  const o = await adimOku((await ctx.params).id);
  if ('yanit' in o) return o.yanit;
  const { adim } = o;
  const karar = dagildiKarari(adim);
  if (typeof karar === 'object') return hata(409, karar.hata);

  const sayac = adim.dagildi_sayisi + 1;
  if (karar === 'kucult') {
    let kucuk: { metin: string; ai_tahmini_dk: number } | null = null;
    try {
      ({ veri: kucuk } = await yapilandirilmis<{ metin: string; ai_tahmini_dk: number }>({
        ad: 'kucult', sistem: KUCULT_ISTEMI, icerik: kucultIcerigi(adim), sema: KUCULT_SEMA,
      }));
    } catch (e) {
      if (!(e instanceof AiHatasi)) throw e;
      console.error('[POST /api/adim/dagildi] küçültme yerine mola', e.message);
    }
    if (kucuk) {
      const { data, error } = await db()
        .from('adimlar')
        .insert({
          kullanici_id: adim.kullanici_id, konu_id: adim.konu_id, ust_adim_id: adim.id, tur: adim.tur,
          metin: kucuk.metin, ai_tahmini_dk: kucuk.ai_tahmini_dk, sayfalar: adim.sayfalar, sira: adim.sira,
          planlanan_gun: turkiyeGunu(),
        })
        .select('id')
        .single();
      if (error) throw error;
      const { error: e2 } = await db()
        .from('adimlar')
        .update({ dagildi_sayisi: sayac, durum: 'bekliyor', basladi_at: null })
        .eq('id', adim.id);
      if (e2) throw e2;
      return Response.json({ kucuk_adim: { id: data.id, ...kucuk } });
    }
  }

  const { error } = await db().from('adimlar').update({ dagildi_sayisi: sayac }).eq('id', adim.id);
  if (error) throw error;
  return Response.json({ mola_dk: MOLA_DK });
});
