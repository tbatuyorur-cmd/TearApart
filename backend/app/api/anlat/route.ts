// POST /api/anlat: "Bunu basitçe anlat" / Sor ekranı (#11, #42). {ders_id, soru} → {cevap, kaynak_sayfalar}.
// Soru → embedding → dersin en yakın parçaları → AI yalnızca onlarla cevaplar. Sözleşme: shared/api-sozlesmesi.md
import { AiHatasi, yapilandirilmis } from '../../../lib/ai.ts';
import { db } from '../../../lib/db.ts';
import { govdeOku, guvenli, hata } from '../../../lib/http.ts';
import { ANLAT_ISTEMI, ANLAT_SEMA, anlatIcerigi, gomme, kaynaklariSuz, vektorMetni } from '../../../lib/rag.ts';
import type { AnlatCevabi, Parca } from '../../../lib/rag.ts';
import { metin, nesne, UUID } from '../../../lib/sema.ts';

export const maxDuration = 60;

const SEMA = nesne({ ders_id: UUID, soru: metin({ minLength: 1, maxLength: 500 }) });
const PARCA_SAYISI = 4;
const PDF_YOK = 'Bu derse henüz PDF yüklenmemiş; önce ders notlarını ya da slaytları ekle, sonra sorularını onlardan cevaplayayım.';

export const POST = guvenli(async (istek) => {
  const g = await govdeOku<{ ders_id: string; soru: string }>(istek, SEMA);
  if ('yanit' in g) return g.yanit;
  const soru = g.veri.soru.trim();
  if (!soru) return hata(400, 'Soru boş olamaz.');

  const { data: ders, error } = await db().from('dersler').select('id').eq('id', g.veri.ders_id).maybeSingle();
  if (error) throw error;
  if (!ders) return hata(404, 'Ders bulunamadı.');

  // Parça yoksa AI'a hiç gitme (ücret yok, anahtarsız da çalışır).
  const { count, error: sayimHatasi } = await db()
    .from('belge_parcalari')
    .select('id, belgeler!inner(ders_id)', { count: 'exact', head: true })
    .eq('belgeler.ders_id', ders.id);
  if (sayimHatasi) throw sayimHatasi;
  if (!count) return Response.json({ cevap: PDF_YOK, kaynak_sayfalar: [] });

  try {
    const [sorgu] = await gomme([soru]);
    const { data: parcalar, error: aramaHatasi } = await db().rpc('parca_ara', {
      p_ders_id: ders.id,
      p_sorgu: vektorMetni(sorgu),
      p_adet: PARCA_SAYISI,
    });
    if (aramaHatasi) throw aramaHatasi;

    const { veri } = await yapilandirilmis<AnlatCevabi>({
      ad: 'basit_anlat',
      sistem: ANLAT_ISTEMI,
      icerik: anlatIcerigi(soru, parcalar as Parca[]),
      sema: ANLAT_SEMA,
    });
    return Response.json({ cevap: veri.cevap, kaynak_sayfalar: kaynaklariSuz(veri.kaynak_sayfalar, parcalar as Parca[]) });
  } catch (e) {
    if (!(e instanceof AiHatasi)) throw e;
    console.error('[POST /api/anlat]', e.message);
    return hata(502, 'Şu an cevap veremedim, birazdan tekrar dener misin?');
  }
});
