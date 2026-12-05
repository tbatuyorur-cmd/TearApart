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
  kullanici: { gunluk_dakika: number; uygun_gunler: number[]; dusuk_enerji_gun?: string | null };
  plan_mesaji?: { metin: string | null; gun: string | null }; // o gün için saklanan kaçırılan gün mesajı
  sinavlar: { id: string; ders: string; tur: string; tarih: string }[];
  bekleyenler: BekleyenAdim[];
  bitenler: { aiTahminiDk: number; gercekDk: number }[];
};

// mesaj: bugün gösterilecek kaçırılan gün mesajı. yeniMesaj: bu çağrıda ilk kez hesaplandıysa (saklanacak).
export type KurulmusPlan = PlanSonucu & { bugun: string; veri: PlanVerisi; mesaj: string | null; yeniMesaj: string | null };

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
    dusukEnerji: veri.kullanici.dusuk_enerji_gun === bugun,
  });
  const plan = { ...sonuc, bugun, veri, mesaj: null as string | null, yeniMesaj: null as string | null };
  plan.yeniMesaj = planMesaji(plan);
  const saklanan = veri.plan_mesaji?.gun === bugun ? veri.plan_mesaji.metin : null;
  plan.mesaj = plan.yeniMesaj ?? saklanan;
  return plan;
}

// Kullanıcı yoksa null.
export async function planiKur(kullaniciId: string, bugun = turkiyeGunu()): Promise<KurulmusPlan | null> {
  const { data, error } = await db().rpc('plan_verisi', { p_kullanici: kullaniciId });
  if (error) throw error;
  if (!data) return null;

  const plan = planiHesapla(data as PlanVerisi, bugun);
  const gunler = Object.fromEntries(plan.veri.bekleyenler.map((a) => [a.id, plan.yerlesim[a.id] ?? null]));
  const { error: kayitHatasi } = await db().rpc('plan_kaydet', {
    p_kullanici: kullaniciId,
    p_gunler: gunler,
    p_mesaj: plan.yeniMesaj,
    p_mesaj_gun: plan.yeniMesaj ? bugun : null,
  });
  if (kayitHatasi) throw kayitHatasi;
  return plan;
}

// Yerleşen adımlar, planlayıcının yerleştirme sırasıyla (gün, sonra sınavı yakın olan, sonra syllabus sırası).
// planla() yerlesim'e bu sırayla yazar; nesne anahtarlarının ekleme sırası korunur.
function yerlesenler(plan: KurulmusPlan) {
  const adim = new Map(plan.veri.bekleyenler.map((a) => [a.id, a]));
  return Object.entries(plan.yerlesim).map(([id, gun]) => ({ ...adim.get(id)!, gun }));
}

// GET /api/takvim cevabı. Sığmayan adımların günü yoktur, takvimde yer almazlar (uyarı /api/bugun'da).
export function takvimCevabi(plan: KurulmusPlan) {
  return {
    bugun: plan.bugun,
    sinavlar: plan.veri.sinavlar
      .filter((s) => s.tarih >= plan.bugun)
      .map(({ ders, tur, tarih }) => ({ ders, tur, tarih })),
    adimlar: yerlesenler(plan).map((a) => ({
      id: a.id, ders: a.ders, metin: a.metin, tur: a.tur, ai_tahmini_dk: a.ai_tahmini_dk, planlanan_gun: a.gun,
    })),
  };
}

// GET /api/bugun cevabı: bugüne yerleşen bekleyen adımlar; sıradaki ilk olandır.
// shortcut: sigmiyor her zaman null; öneri (hangi konular tutulsun) AI ile #10'da gelecek. Şimdilik durumu plan_mesaji söylüyor.
export function bugunCevabi(plan: KurulmusPlan) {
  const bugunkuler = yerlesenler(plan).filter((a) => a.gun === plan.bugun);
  const ilk = bugunkuler[0];
  return {
    siradaki: ilk
      ? { id: ilk.id, ders: ilk.ders, konu: ilk.konu, metin: ilk.metin, tur: ilk.tur, ai_tahmini_dk: ilk.ai_tahmini_dk, sayfalar: ilk.sayfalar }
      : null,
    bugun: bugunkuler.map((a) => ({ id: a.id, metin: a.metin, ai_tahmini_dk: a.ai_tahmini_dk, durum: a.durum })),
    toplam_dk: bugunkuler.reduce((t, a) => t + a.ai_tahmini_dk, 0),
    plan_mesaji: plan.mesaj,
    dusuk_enerji: plan.veri.kullanici.dusuk_enerji_gun === plan.bugun,
    sigmiyor: null,
  };
}

const SINAV_YONELME: Record<string, string> = { vize: 'vizesine', final: 'finaline', quiz: 'quizine', odev: 'ödevine' };
const GUN_MS = 86_400_000;
const gunFarki = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / GUN_MS);

function gunAdi(gun: string, bugun: string) {
  const fark = gunFarki(bugun, gun);
  if (fark === 0) return 'bugüne';
  if (fark === 1) return 'yarına';
  const ad = new Date(gun + 'T12:00:00Z').toLocaleDateString('tr-TR', { weekday: 'long', timeZone: 'UTC' });
  return `${ad.toLocaleLowerCase('tr-TR')} gününe`;
}

// Kaçırılan gün mesajı (suçlamasız). Kaçırılan yoksa null. Gerçekler kodda hesaplanır, AI yok.
export function planMesaji(plan: Pick<KurulmusPlan, 'bugun' | 'veri' | 'yerlesim' | 'sigmayan'>): string | null {
  const kacirilanlar = plan.veri.bekleyenler.filter((a) => a.planlanan_gun != null && a.planlanan_gun < plan.bugun);
  if (kacirilanlar.length === 0) return null;

  const enSon = kacirilanlar.reduce((m, a) => (a.planlanan_gun! > m ? a.planlanan_gun! : m), '');
  const giris = gunFarki(enSon, plan.bugun) === 1 ? 'Dün olmadı, sorun değil.' : 'Birkaç gün ara verdin, sorun değil.';

  const sinav = plan.veri.sinavlar
    .filter((s) => kacirilanlar.some((a) => a.sinav_id === s.id))
    .sort((x, y) => x.tarih.localeCompare(y.tarih))[0];
  const sinavAdi = sinav ? `${sinav.ders} ${SINAV_YONELME[sinav.tur] ?? 'sınavına'}` : 'sınavına';
  const sigmayanVar = sinav && plan.veri.bekleyenler.some((a) => a.sinav_id === sinav.id && plan.sigmayan.includes(a.id));
  if (sigmayanVar) return `${giris} Ama ${sinavAdi} kadar her şey sığmıyor; en önemli konulara odaklanalım.`;

  // Kaçırılanların en çok eklendiği gün.
  const eklenen = new Map<string, number>();
  for (const a of kacirilanlar) {
    const gun = plan.yerlesim[a.id];
    if (gun) eklenen.set(gun, (eklenen.get(gun) ?? 0) + a.ai_tahmini_dk);
  }
  const [gun, dk] = [...eklenen].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]))[0] ?? [];
  const ek = gun ? `, ${gunAdi(gun, plan.bugun)} ${dk} dakika eklendi` : '';
  return `${giris} Planı kaydırdım; ${sinavAdi} hâlâ yetişiyorsun${ek}.`;
}
