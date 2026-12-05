// POST /api/ders/:id/adimlar {kullanici_id} → {adim_sayisi} (#55): PDF'siz kurulum, konu başlıklarından adım.
// Yalnızca adımı olmayan konular için çalışır: PDF'ten adımı gelmiş derste ya da ikinci çağrıda bir şey değişmez.
import { AiHatasi, yapilandirilmis } from '../../../../../lib/ai.ts';
import { db } from '../../../../../lib/db.ts';
import { govdeOku, guvenli, hata } from '../../../../../lib/http.ts';
import { KONUDAN_ADIM_SEMA, konudanAdimIstemi, konudanAdimlar } from '../../../../../lib/konudanAdim.ts';
import type { KonudanAdimCevabi } from '../../../../../lib/konudanAdim.ts';
import { dogrula, nesne, UUID } from '../../../../../lib/sema.ts';

export const maxDuration = 120;

type Ders = { id: string; ad: string; kullanici_id: string; konular: { id: string; ad: string; sira: number; adimlar: { count: number }[] }[] };

export const POST = guvenli<RouteContext<'/api/ders/[id]/adimlar'>>(async (istek, ctx) => {
  const { id: dersId } = await ctx.params;
  if (dogrula(dersId, UUID).length > 0) return hata(400, 'Ders kimliği geçerli değil.');
  const g = await govdeOku<{ kullanici_id: string }>(istek, nesne({ kullanici_id: UUID }));
  if ('yanit' in g) return g.yanit;

  const { data: ders, error } = await db()
    .from('dersler')
    .select('id, ad, kullanici_id, konular(id, ad, sira, adimlar(count))')
    .eq('id', dersId)
    .eq('kullanici_id', g.veri.kullanici_id)
    .maybeSingle<Ders>();
  if (error) throw error;
  if (!ders) return hata(404, 'Ders bulunamadı.');

  const bos = ders.konular.filter((k) => (k.adimlar[0]?.count ?? 0) === 0).sort((a, b) => a.sira - b.sira);
  if (bos.length === 0) return Response.json({ adim_sayisi: 0 });

  let ai: KonudanAdimCevabi;
  try {
    ({ veri: ai } = await yapilandirilmis<KonudanAdimCevabi>({
      ad: 'konudan_adim',
      sistem: konudanAdimIstemi(ders.ad, bos),
      icerik: [{ type: 'text', text: 'Bu konular için adımları yaz.' }],
      sema: KONUDAN_ADIM_SEMA,
    }));
  } catch (e) {
    if (!(e instanceof AiHatasi)) throw e;
    console.error('[POST /api/ders/adimlar]', e.message);
    return hata(502, 'Adımları şu an hazırlayamadım, birazdan tekrar dener misin?');
  }

  const satirlar = [...konudanAdimlar(ai, bos)].flatMap(([konuId, adimlar]) =>
    adimlar.map((a) => ({ ...a, konu_id: konuId, kullanici_id: ders.kullanici_id })),
  );
  if (satirlar.length > 0) {
    const { error: e2 } = await db().from('adimlar').insert(satirlar);
    if (e2) throw e2;
  }
  return Response.json({ adim_sayisi: satirlar.length });
});
