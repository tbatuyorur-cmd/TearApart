// GET /api/dashboard?kullanici_id=: oyunlaştırma ekranı (#8). Hesap lib/dashboard.ts'te. Sözleşme: shared/api-sozlesmesi.md
import { dashboardCevabi } from '../../../lib/dashboard.ts';
import type { DashboardVerisi } from '../../../lib/dashboard.ts';
import { db } from '../../../lib/db.ts';
import { guvenli, hata } from '../../../lib/http.ts';
import { dogrula, UUID } from '../../../lib/sema.ts';

export const GET = guvenli(async (istek) => {
  const kullaniciId = new URL(istek.url).searchParams.get('kullanici_id') ?? '';
  if (dogrula(kullaniciId, UUID).length > 0) return hata(400, 'kullanici_id geçerli bir kimlik değil.');

  const { data, error } = await db()
    .from('kullanicilar')
    .select(`haftalik_hedef_gun, dersler(ad, sinavlar(id, tur, tarih), konular(sinav_id, adimlar(
      durum, puan, bonus_puan, planlanan_gun, dagildi_sayisi, kullanici_tahmini_dk, basladi_at, bitti_at,
      quiz_sorulari(dogru_index, secilen_index))))`)
    .eq('id', kullaniciId)
    .maybeSingle<DashboardVerisi>();
  if (error) throw error;
  if (!data) return hata(404, 'Kullanıcı bulunamadı.');
  return Response.json(dashboardCevabi(data));
});
