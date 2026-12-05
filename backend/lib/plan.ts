// Kullanıcının planını kurar: veriyi getirir (plan_verisi), planlayıcıyı çalıştırır, sonucu kaydeder (plan_kaydet).
// GET /api/takvim ve GET /api/bugun bunu kullanır. Saf kısımlar (girdi hazırlama, cevap) ayrı ve testli.
import { db } from './db.ts';
import { kisiselKatsayi, planla } from './planlayici.ts';
import type { Adim, PlanSonucu } from './planlayici.ts';
import { turkiyeGunu } from './zaman.ts';

export type BekleyenAdim = {
  id: string;
  ders: string;
  konu: string;
  metin: string;
  tur: Adim['tur'];
  ai_tahmini_dk: number;
  sayfalar: string | null;
  sinav_id: string;
  sira: number;
  durum: Adim['durum'];
  planlanan_gun: string | null;
};

// plan_verisi fonksiyonunun döndürdüğü yapı (supabase/migrations/20261205190000_plan_fonksiyonlari.sql).
export type PlanVerisi = {
  kullanici: { gunluk_dakika: number; uygun_gunler: number[] };
  sinavlar: { id: string; ders: string; tur: string; tarih: string }[];
  bekleyenler: BekleyenAdim[];
  bitenler: { aiTahminiDk: number; gercekDk: number }[];
};

export type KurulmusPlan = PlanSonucu & { bugun: string; veri: PlanVerisi };

export function planiHesapla(veri: PlanVerisi, bugun: string): KurulmusPlan {
  const adimlar: Adim[] = veri.bekleyenler.map((a) => ({
    id: a.id,
    sinavId: a.sinav_id,
    sira: a.sira,
    aiTahminiDk: a.ai_tahmini_dk,
    tur: a.tur,
    durum: a.durum,
    planlananGun: a.planlanan_gun,
  }));
  const sonuc = planla(adimlar, veri.sinavlar, {
    bugun,
    gunlukDakika: veri.kullanici.gunluk_dakika,
    uygunGunler: veri.kullanici.uygun_gunler,
    katsayi: kisiselKatsayi(veri.bitenler),
  });
  return { ...sonuc, bugun, veri };
}

// Kullanıcı yoksa null.
export async function planiKur(kullaniciId: string, bugun = turkiyeGunu()): Promise<KurulmusPlan | null> {
  const { data, error } = await db().rpc('plan_verisi', { p_kullanici: kullaniciId });
  if (error) throw error;
  if (!data) return null;

  const plan = planiHesapla(data as PlanVerisi, bugun);
  const gunler = Object.fromEntries(plan.veri.bekleyenler.map((a) => [a.id, plan.yerlesim[a.id] ?? null]));
  const { error: kayitHatasi } = await db().rpc('plan_kaydet', { p_kullanici: kullaniciId, p_gunler: gunler });
  if (kayitHatasi) throw kayitHatasi;
  return plan;
}

// GET /api/takvim cevabı. Sığmayan adımların günü yoktur, takvimde yer almazlar (uyarı /api/bugun'da).
export function takvimCevabi(plan: KurulmusPlan) {
  const yerlesen = plan.veri.bekleyenler
    .filter((a) => plan.yerlesim[a.id])
    .map((a) => ({ id: a.id, ders: a.ders, metin: a.metin, ai_tahmini_dk: a.ai_tahmini_dk, planlanan_gun: plan.yerlesim[a.id], sira: a.sira }))
    .sort((x, y) => x.planlanan_gun.localeCompare(y.planlanan_gun) || x.sira - y.sira);
  return {
    bugun: plan.bugun,
    sinavlar: plan.veri.sinavlar
      .filter((s) => s.tarih >= plan.bugun)
      .map(({ ders, tur, tarih }) => ({ ders, tur, tarih })),
    adimlar: yerlesen.map(({ sira: _sira, ...a }) => a),
  };
}
