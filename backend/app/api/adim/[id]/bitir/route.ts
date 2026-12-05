// POST /api/adim/:id/bitir {} → {gercek_dk, puan, bonus_puan, tahmin_isabeti, quiz} (#6, #7).
import { AiHatasi, yapilandirilmis } from '../../../../../lib/ai.ts';
import { bitir } from '../../../../../lib/adim.ts';
import { adimOku } from '../../../../../lib/adimOku.ts';
import type { Adim } from '../../../../../lib/adimOku.ts';
import { db } from '../../../../../lib/db.ts';
import { guvenli, hata } from '../../../../../lib/http.ts';
import { QUIZ_ISTEMI, QUIZ_SEMA, quizIcerigi } from '../../../../../lib/quiz.ts';
import type { QuizSorusu } from '../../../../../lib/quiz.ts';
import { enYakinParcalar } from '../../../../../lib/ragAra.ts';

export const maxDuration = 60;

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

  // Quiz olmazsa adım yine bitmiş sayılır: hata yerine boş liste.
  let quiz: { id: string; soru: string; secenekler: string[] }[] = [];
  try {
    quiz = await quizUret(o.adim);
  } catch (e) {
    console.error('[POST /api/adim/bitir] quiz', e instanceof AiHatasi ? e.message : e);
  }
  return Response.json({ ...s.cevap, quiz });
});

// Küçük ("dağıldı") adımlarda quiz yok; ana adım bitince gelir. PDF parçası yoksa da yok (uydurma soru olmasın).
async function quizUret(adim: Adim) {
  if (adim.ust_adim_id) return [];
  const { data: konu, error } = await db().from('konular').select('ders_id').eq('id', adim.konu_id).single();
  if (error) throw error;
  const parcalar = await enYakinParcalar(konu.ders_id, adim.metin, 3);
  if (parcalar.length === 0) return [];

  const { veri } = await yapilandirilmis<{ sorular: QuizSorusu[] }>({
    ad: 'quiz_uret', sistem: QUIZ_ISTEMI, icerik: quizIcerigi(adim.metin, parcalar), sema: QUIZ_SEMA,
  });
  const { data, error: e2 } = await db()
    .from('quiz_sorulari')
    .insert(veri.sorular.map((q) => ({ ...q, adim_id: adim.id })))
    .select('id, soru, secenekler');
  if (e2) throw e2;
  return data;
}
