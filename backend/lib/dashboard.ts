// GET /api/dashboard cevabı (#8): veritabanından gelen ham satırlardan oyun kurallarıyla (oyun.ts) hesaplanır.
// Saf fonksiyon: veritabanı yok, "şimdi" dışarıdan verilir (testli).
import { gercekDakika, haftalikHedef, hazirlikYuzdesi, kupalar, quizPuani, rozetler, tahminIsabeti, tahminOzeti, verimliSaat } from './oyun.ts';
import type { BitenAdim } from './oyun.ts';
import { turkiyeGunu } from './zaman.ts';

export type QuizSatiri = { dogru_index: number; secilen_index: number | null };
export type AdimSatiri = {
  durum: string;
  puan: number;
  bonus_puan: number;
  planlanan_gun: string | null;
  dagildi_sayisi: number;
  kullanici_tahmini_dk: number | null;
  basladi_at: string | null;
  bitti_at: string | null;
  quiz_sorulari: QuizSatiri[];
};
export type DashboardVerisi = {
  haftalik_hedef_gun: number;
  dersler: {
    ad: string;
    sinavlar: { id: string; tur: string; tarih: string }[];
    konular: { sinav_id: string | null; adimlar: AdimSatiri[] }[];
  }[];
};

const GUN_MS = 86_400_000;
const cevaplanan = (a: AdimSatiri) => a.quiz_sorulari.filter((q) => q.secilen_index != null);

export function dashboardCevabi(veri: DashboardVerisi, simdi: Date = new Date()) {
  const bugun = turkiyeGunu(simdi);
  const tumAdimlar = veri.dersler.flatMap((d) => d.konular.flatMap((k) => k.adimlar));

  const bitenler: BitenAdim[] = tumAdimlar
    .filter((a) => a.durum === 'bitti' && a.bitti_at)
    .sort((a, b) => Date.parse(a.bitti_at!) - Date.parse(b.bitti_at!))
    .map((a) => ({
      bittiAt: a.bitti_at!,
      planlananGun: a.planlanan_gun,
      dagildiSayisi: a.dagildi_sayisi,
      tahminIsabeti: a.basladi_at ? tahminIsabeti(a.kullanici_tahmini_dk, gercekDakika(a.basladi_at, a.bitti_at!)) : null,
    }));

  const dogruQuiz = tumAdimlar.flatMap(cevaplanan).filter((q) => q.secilen_index === q.dogru_index).length;
  const odak_puani = tumAdimlar.reduce((t, a) => t + a.puan + a.bonus_puan, 0) + quizPuani(dogruQuiz);

  // Bugün ve sonrasındaki her sınav için yol; en yakın sınav önce.
  const sinav_yollari = veri.dersler
    .flatMap((d) =>
      d.sinavlar
        .filter((s) => s.tarih >= bugun)
        .map((s) => {
          const adimlar = d.konular.filter((k) => k.sinav_id === s.id).flatMap((k) => k.adimlar);
          return {
            ders: d.ad,
            sinav: s.tur,
            tarih: s.tarih,
            kalan_gun: Math.round((Date.parse(s.tarih) - Date.parse(bugun)) / GUN_MS),
            kalan_adim: adimlar.filter((a) => a.durum === 'bekliyor' || a.durum === 'basladi').length,
            hazirlik_yuzdesi: hazirlikYuzdesi(
              adimlar,
              adimlar.flatMap(cevaplanan).map((q) => ({ dogruMu: q.secilen_index === q.dogru_index })),
            ),
          };
        }),
    )
    .sort((a, b) => a.tarih.localeCompare(b.tarih) || a.ders.localeCompare(b.ders, 'tr'))
    .map(({ tarih: _tarih, ...yol }) => yol);

  return {
    odak_puani,
    kupalar: kupalar(odak_puani),
    hafta: haftalikHedef(bitenler, bugun, veri.haftalik_hedef_gun),
    sinav_yollari,
    tahmin_isabeti: tahminOzeti(bitenler.flatMap((b) => (b.tahminIsabeti == null ? [] : [b.tahminIsabeti]))),
    verimli_saat: verimliSaat(bitenler),
    rozetler: rozetler(bitenler, simdi),
  };
}
