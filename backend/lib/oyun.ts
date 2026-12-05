// Oyun kuralları: puan, tahmin isabeti, haftalık hedef, hazırlık yüzdesi, verimli saat, rozetler.
// Saf fonksiyonlar: AI ve veritabanı yok. Kurallar: docs/backend-tasarim.md, bölüm 7.
// İlke: ceza yok. Puan hiç düşmez, seri sıfırlanmaz; toparlanma ödüllendirilir.
import { turkiyeGunu, turkiyeSaati } from './zaman.ts';

export const PUAN = { ADIM: 10, TAHMIN: 5, TOPARLANMA: 3, SURPRIZ: 10, QUIZ_DOGRU: 2 } as const;
export const TAHMIN_ESIGI = 0.8;
export const SURPRIZ_OLASILIGI = 0.1;

const yuvarla2 = (x: number) => Math.round(x * 100) / 100;
const GUN_MS = 86_400_000;

export type BitenAdim = {
  bittiAt: string; // ISO zaman
  planlananGun: string | null; // 'YYYY-MM-DD'
  dagildiSayisi: number;
  tahminIsabeti: number | null; // tahminIsabeti() sonucu; tahmin girilmediyse null
};

// Zamanlayıcıdan gerçek süre (dakika). Çok kısa adım da en az 1 dakika sayılır.
export const gercekDakika = (basladiAt: string, bittiAt: string) =>
  Math.max(1, Math.round((Date.parse(bittiAt) - Date.parse(basladiAt)) / 60_000));

// 1 = tam isabet, 0 = gerçeğin iki katı ya da daha fazla sapma.
export function tahminIsabeti(kullaniciTahminiDk: number | null, gercekDk: number): number | null {
  if (kullaniciTahminiDk == null) return null;
  return yuvarla2(Math.min(1, Math.max(0, 1 - Math.abs(gercekDk - kullaniciTahminiDk) / gercekDk)));
}

// puan: adımı bitirmenin tabanı. bonus_puan: tahmin + toparlanma + sürpriz; bonuslar ekranda kutlamak için.
export function adimPuani(
  adim: { tahminIsabeti: number | null; dagildiSayisi: number },
  rastgele: () => number = Math.random,
) {
  const bonuslar: { neden: 'tahmin' | 'toparlanma' | 'surpriz'; puan: number }[] = [];
  if (adim.tahminIsabeti != null && adim.tahminIsabeti >= TAHMIN_ESIGI) bonuslar.push({ neden: 'tahmin', puan: PUAN.TAHMIN });
  if (adim.dagildiSayisi > 0) bonuslar.push({ neden: 'toparlanma', puan: PUAN.TOPARLANMA });
  if (rastgele() < SURPRIZ_OLASILIGI) bonuslar.push({ neden: 'surpriz', puan: PUAN.SURPRIZ });
  return { puan: PUAN.ADIM, bonus_puan: bonuslar.reduce((t, b) => t + b.puan, 0), bonuslar };
}

export const quizPuani = (dogruSayisi: number) => dogruSayisi * PUAN.QUIZ_DOGRU;

// Bu hafta (pazartesiden bugüne) en az bir adım bitirilen gün sayısı. Pazartesi yeni hafta başlar.
export function haftalikHedef(bitenler: BitenAdim[], bugun: string, hedefGun: number) {
  const bugunMs = Date.parse(bugun + 'T00:00:00Z');
  const pazartesi = new Date(bugunMs - ((new Date(bugunMs).getUTCDay() + 6) % 7) * GUN_MS).toISOString().slice(0, 10);
  const gunler = new Set(bitenler.map((b) => turkiyeGunu(b.bittiAt)).filter((g) => g >= pazartesi && g <= bugun));
  return { tamam_gun: gunler.size, hedef_gun: hedefGun };
}

// Bir sınav için hazırlık (0-100): %70 bitmiş adım oranı + %30 quiz doğruluğu. Opsiyonel adımlar sayılmaz.
// Henüz quiz çözülmediyse yalnızca bitmiş adım oranı kullanılır (quizsiz öğrenci %70'te takılmasın).
export function hazirlikYuzdesi(adimlar: { durum: string }[], quizCevaplari: { dogruMu: boolean }[]) {
  const sayilan = adimlar.filter((a) => a.durum !== 'opsiyonel');
  if (sayilan.length === 0) return 0;
  const bitmis = sayilan.filter((a) => a.durum === 'bitti').length / sayilan.length;
  if (quizCevaplari.length === 0) return Math.round(bitmis * 100);
  const dogru = quizCevaplari.filter((q) => q.dogruMu).length / quizCevaplari.length;
  return Math.round((0.7 * bitmis + 0.3 * dogru) * 100);
}

// simdi: son 10 isabetin ortalaması. trend: 5'erli grupların ortalaması, en fazla son 6 grup (eskiden yeniye).
export function tahminOzeti(isabetler: number[]) {
  if (isabetler.length === 0) return { simdi: null, trend: [] as number[] };
  const ort = (x: number[]) => yuvarla2(x.reduce((t, v) => t + v, 0) / x.length);
  const trend: number[] = [];
  for (let i = 0; i < isabetler.length; i += 5) trend.push(ort(isabetler.slice(i, i + 5)));
  return { simdi: ort(isabetler.slice(-10)), trend: trend.slice(-6) };
}

// En çok adım bitirilen 2 saatlik dilim, ör. "10:00-12:00". Eşitlikte erken olan. 3 adımdan azsa null.
// shortcut: yalnızca tamamlanma sayısına bakıyor; isabet de hesaba katılabilir.
export function verimliSaat(bitenler: BitenAdim[]): string | null {
  if (bitenler.length < 3) return null;
  const sayac = new Array(12).fill(0);
  for (const b of bitenler) sayac[Math.floor(turkiyeSaati(b.bittiAt) / 2)]++;
  const dilim = sayac.indexOf(Math.max(...sayac));
  const s = (h: number) => `${String(h % 24).padStart(2, '0')}:00`;
  return `${s(dilim * 2)}-${s(dilim * 2 + 2)}`;
}

const ROZETLER = [
  { kod: 'ilk_adim', ad: 'İlk adım' },
  { kod: 'dagildi_ama_bitirdi', ad: 'Dağıldı ama bitirdi' },
  { kod: 'geri_donus', ad: 'Geri dönüş' },
  { kod: 'sabah_kusu', ad: 'Sabah kuşu' },
  { kod: 'tahmin_ustasi', ad: 'Tahmin ustası' },
] as const;

// Kazanılan rozetler. yeni: son 24 saatte kazanıldı (dashboard'da vurgulamak için).
export function rozetler(bitenler: BitenAdim[], simdi: Date = new Date()) {
  const sirali = [...bitenler].sort((a, b) => Date.parse(a.bittiAt) - Date.parse(b.bittiAt));
  const ilk = (kosul: (b: BitenAdim, i: number) => boolean) => sirali.find(kosul)?.bittiAt;
  const ustUsteIsabet = (i: number) =>
    i >= 2 && [0, 1, 2].every((k) => (sirali[i - k].tahminIsabeti ?? 0) >= TAHMIN_ESIGI);

  const kazanilma: Record<(typeof ROZETLER)[number]['kod'], string | undefined> = {
    ilk_adim: sirali[0]?.bittiAt,
    dagildi_ama_bitirdi: ilk((b) => b.dagildiSayisi > 0),
    // Planlandığı günden sonra bitirilen adım: kaçırdığı güne rağmen geri dönmüş.
    geri_donus: ilk((b) => b.planlananGun != null && turkiyeGunu(b.bittiAt) > b.planlananGun),
    sabah_kusu: ilk((b) => turkiyeSaati(b.bittiAt) < 10),
    tahmin_ustasi: ilk((_, i) => ustUsteIsabet(i)),
  };
  return ROZETLER.filter((r) => kazanilma[r.kod]).map((r) => ({
    ...r,
    yeni: simdi.getTime() - Date.parse(kazanilma[r.kod]!) < GUN_MS,
  }));
}

// Kupa seviyeleri: odak puanı eşiği geçince kupa kazanılır. Puan hiç düşmediği için kupa da kaybedilmez.
// Bir adım ~10-15 puan: ilk kupa ~4 adımda, sonrakiler giderek seyrek.
export const KUPALAR = [
  { kod: 'bronz', ad: 'Bronz kupa', esik: 50 },
  { kod: 'gumus', ad: 'Gümüş kupa', esik: 150 },
  { kod: 'altin', ad: 'Altın kupa', esik: 300 },
  { kod: 'platin', ad: 'Platin kupa', esik: 500 },
  { kod: 'elmas', ad: 'Elmas kupa', esik: 800 },
  { kod: 'efsane', ad: 'Efsane kupa', esik: 1200 },
] as const;

export const kupalar = (puan: number) => KUPALAR.map((k) => ({ ...k, kazanildi: puan >= k.esik }));
