// POST /api/profil/sohbet: kurulumdaki profil sohbetinin bir turu (#49). Sözleşme: shared/api-sozlesmesi.md
// Sunucu durum tutmaz ve sohbet metnini kaydetmez; geçmişi ve profili istemci her turda gönderir.
// shortcut: uç kimliksiz (kayıt bu sohbetten sonra açılıyor), herkes AI çağırabilir; kötüye kullanım görülürse IP başına sınır ekle.
import { AiHatasi, yapilandirilmis } from '../../../../lib/ai.ts';
import { govdeOku, guvenli, hata } from '../../../../lib/http.ts';
import {
  AI_SEMA, bittiMi, birlestir, KAPANIS, SISTEM_ISTEMI, SOHBET_SEMA, sohbetIcerigi,
} from '../../../../lib/profilSohbet.ts';
import type { AiCevabi, SohbetGovdesi } from '../../../../lib/profilSohbet.ts';

export const maxDuration = 60;

export const POST = guvenli(async (istek) => {
  const g = await govdeOku<SohbetGovdesi>(istek, SOHBET_SEMA);
  if ('yanit' in g) return g.yanit;
  if (g.veri.mesajlar.at(-1)!.rol !== 'kullanici') return hata(400, 'Son mesaj öğrenciden olmalı.');

  let ai: AiCevabi;
  try {
    ({ veri: ai } = await yapilandirilmis<AiCevabi>({
      ad: 'profil_sohbet', sistem: SISTEM_ISTEMI, icerik: sohbetIcerigi(g.veri), sema: AI_SEMA,
    }));
  } catch (e) {
    if (!(e instanceof AiHatasi)) throw e;
    console.error('[profil/sohbet]', e.message);
    return hata(502, 'Şu an cevap veremiyorum. Formla devam edebilirsin.');
  }

  const profil = birlestir(g.veri.profil, ai.guncellemeler);
  const bitti = bittiMi(profil, g.veri.mesajlar);
  return Response.json({
    mesaj: bitti ? KAPANIS : ai.mesaj,
    hizli_cevaplar: bitti ? [] : ai.hizli_cevaplar,
    profil,
    bitti,
  });
});
