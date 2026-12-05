// POST /api/quiz/cevap {cevaplar: [{soru_id, secilen_index}]} → {dogru_sayisi, puan, aciklamalar} (#7).
// Puan veritabanına ayrıca yazılmaz: dashboard doğru cevapları quiz_sorulari'ndan sayar.
import { db } from '../../../../lib/db.ts';
import { govdeOku, guvenli, hata } from '../../../../lib/http.ts';
import { quizDegerlendir, SORU_SAYISI } from '../../../../lib/quiz.ts';
import { dizi, nesne, tam, UUID } from '../../../../lib/sema.ts';

type Govde = { cevaplar: { soru_id: string; secilen_index: number }[] };
const SEMA = nesne({ cevaplar: dizi(nesne({ soru_id: UUID, secilen_index: tam(0, 3) }), { minItems: 1, maxItems: SORU_SAYISI }) });

export const POST = guvenli(async (istek) => {
  const g = await govdeOku<Govde>(istek, SEMA);
  if ('yanit' in g) return g.yanit;
  const idler = g.veri.cevaplar.map((c) => c.soru_id);

  const { data: sorular, error } = await db()
    .from('quiz_sorulari')
    .select('id, dogru_index, aciklama, secilen_index')
    .in('id', idler);
  if (error) throw error;
  if (sorular.length === 0) return hata(404, 'Sorular bulunamadı.');

  const sonuc = quizDegerlendir(sorular, g.veri.cevaplar);
  // İlk cevap kalır: daha önce cevaplanmış soru değişmez.
  for (const c of g.veri.cevaplar.filter((c) => sorular.some((s) => s.id === c.soru_id && s.secilen_index == null))) {
    const { error: e } = await db()
      .from('quiz_sorulari')
      .update({ secilen_index: c.secilen_index })
      .eq('id', c.soru_id)
      .is('secilen_index', null);
    if (e) throw e;
  }
  return Response.json(sonuc);
});
