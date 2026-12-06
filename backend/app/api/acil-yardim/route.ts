// POST /api/acil-yardim: Acil Yardım sohbetinin bir turu. Sözleşme: shared/api-sozlesmesi.md
// Sohbet metni kaydedilmez; yalnızca modelin çıkardığı kısa alışkanlık notları (kisisel_notlar) saklanır.
import { AiHatasi, yapilandirilmis } from '../../../lib/ai.ts';
import { AI_SEMA, oneriVarMi, SISTEM_ISTEMI, SOHBET_SEMA, sohbetIcerigi } from '../../../lib/acilYardim.ts';
import type { AiCevabi } from '../../../lib/acilYardim.ts';
import { db } from '../../../lib/db.ts';
import { govdeOku, guvenli, hata } from '../../../lib/http.ts';
import type { Mesaj } from '../../../lib/profilSohbet.ts';
import { turkiyeGunu } from '../../../lib/zaman.ts';

export const maxDuration = 60;

export const POST = guvenli(async (istek) => {
  const g = await govdeOku<{ kullanici_id: string; mesajlar: Mesaj[] }>(istek, SOHBET_SEMA);
  if ('yanit' in g) return g.yanit;
  if (g.veri.mesajlar.at(-1)!.rol !== 'kullanici') return hata(400, 'Son mesaj öğrenciden olmalı.');

  const { data: u, error } = await db()
    .from('kullanicilar')
    .select('gunluk_dakika, uygun_gunler, haftalik_hedef_gun, dusuk_enerji_gun, kisisel_notlar')
    .eq('id', g.veri.kullanici_id)
    .maybeSingle();
  if (error) throw error;
  if (!u) return hata(404, 'Kullanıcı bulunamadı.');

  let ai: AiCevabi;
  try {
    ({ veri: ai } = await yapilandirilmis<AiCevabi>({
      ad: 'acil_yardim',
      sistem: SISTEM_ISTEMI,
      icerik: sohbetIcerigi({ ...u, bugun_hafif: u.dusuk_enerji_gun === turkiyeGunu() }, g.veri.mesajlar),
      sema: AI_SEMA,
    }));
  } catch (e) {
    if (!(e instanceof AiHatasi)) throw e;
    console.error('[acil-yardim]', e.message);
    return hata(502, 'Şu an cevap veremiyorum. Biraz sonra tekrar dener misin?');
  }

  if (ai.notlar !== null) {
    const { error: notHatasi } = await db().from('kullanicilar').update({ kisisel_notlar: ai.notlar.trim() }).eq('id', g.veri.kullanici_id);
    if (notHatasi) throw notHatasi;
  }
  const oneri = oneriVarMi(ai.oneri) ? ai.oneri : null;
  return Response.json({ mesaj: ai.mesaj, hizli_cevaplar: oneri ? [] : ai.hizli_cevaplar, oneri });
});
