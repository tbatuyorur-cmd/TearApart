// PUT /api/ders/:id/konular: kurulumda konu listesini düzeltme (#32). Sözleşme: shared/api-sozlesmesi.md
import { db } from '../../../../../lib/db.ts';
import { govdeOku, guvenli, hata } from '../../../../../lib/http.ts';
import { KONU_HATA_KODU, KONULAR_SEMA, kirpilmis, konuListesiHatalari } from '../../../../../lib/konular.ts';
import type { KonularGovdesi } from '../../../../../lib/konular.ts';
import { dogrula, UUID } from '../../../../../lib/sema.ts';

export const PUT = guvenli<RouteContext<'/api/ders/[id]/konular'>>(async (istek, ctx) => {
  const { id: dersId } = await ctx.params;
  if (dogrula(dersId, UUID).length > 0) return hata(400, 'Ders kimliği geçerli değil.');

  const g = await govdeOku<KonularGovdesi>(istek, KONULAR_SEMA);
  if ('yanit' in g) return g.yanit;
  const kurallar = konuListesiHatalari(g.veri.konular);
  if (kurallar.length > 0) return hata(400, kurallar[0], kurallar);

  const { error } = await db().rpc('konulari_degistir', {
    p_kullanici: g.veri.kullanici_id,
    p_ders: dersId,
    p_konular: kirpilmis(g.veri.konular),
  });
  if (error && KONU_HATA_KODU[error.code]) return hata(KONU_HATA_KODU[error.code], error.message);
  if (error) throw error;
  return Response.json({ tamam: true });
});
