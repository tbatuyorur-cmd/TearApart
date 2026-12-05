// Planlayıcı: bekleyen adımları bugünden itibaren günlere yerleştirir.
// Saf fonksiyon: AI ve veritabanı yok. Plan her çağrıda baştan kurulur, kaçırılan gün de böyle çözülür.
// Kurallar: docs/backend-tasarim.md, bölüm 5.

export type Adim = {
  id: string;
  sinavId: string;
  sira: number; // aynı sınav içinde syllabus sırası
  aiTahminiDk: number;
  tur: 'oku' | 'ozetle' | 'soru_coz' | 'tekrar';
  durum: 'bekliyor' | 'basladi' | 'bitti' | 'opsiyonel';
  planlananGun?: string | null; // 'YYYY-MM-DD', önceki plandan
};

export type Sinav = { id: string; tarih: string }; // 'YYYY-MM-DD'

export type Ayarlar = {
  bugun: string; // 'YYYY-MM-DD', kullanıcının yerel tarihi (Türkiye saatiyle çağıran hesaplar)
  gunlukDakika: number;
  uygunGunler: number[]; // 1 = pazartesi ... 7 = pazar
  katsayi: number; // kisiselKatsayi() sonucu
  dusukEnerji?: boolean; // öğrenci "bugün enerjim düşük" dedi: bugünün yükü hafifler
};

export type PlanSonucu = {
  yerlesim: Record<string, string>; // adım id → gün
  sigmayan: string[]; // sınavdan önce yerleşemeyen adım id'leri, sırayla
  kacirilanVar: boolean; // önceki planda günü geçmiş bekleyen adım var mı
};

export const DOLULUK = 0.8; // günlük kapasitenin bu kadarı doldurulur, gerisi boşluk payı
export const GUNLUK_EN_FAZLA_ADIM = 4;
// Düşük enerjili günde bugünün kapasitesi yarıya, adım sayısı 2'ye iner; kalanlar sonraki günlere kayar.
export const DUSUK_ENERJI = { oran: 0.5, enFazlaAdim: 2 };

const GUN_MS = 86_400_000;
const msOf = (tarih: string) => Date.parse(tarih + 'T00:00:00Z');
const tarihOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const haftaGunu = (ms: number) => new Date(ms).getUTCDay() || 7;

export function planla(adimlar: Adim[], sinavlar: Sinav[], ayar: Ayarlar): PlanSonucu {
  const sinavMs = new Map(sinavlar.map((s) => [s.id, msOf(s.tarih)]));
  const bekleyen = adimlar.filter((a) => a.durum === 'bekliyor' || a.durum === 'basladi');
  for (const a of bekleyen) {
    if (!sinavMs.has(a.sinavId)) throw new Error(`Adım ${a.id}: bilinmeyen sınav ${a.sinavId}`);
  }

  // Normal adım en geç sınavdan 2 gün önce; sınav öncesi gün tekrara kalır.
  // Tekrar adımı en erken sınavdan 3 gün önce, en geç 1 gün önce.
  const tekrar = (a: Adim) => a.tur === 'tekrar';
  const sonGun = (a: Adim) => sinavMs.get(a.sinavId)! - (tekrar(a) ? 1 : 2) * GUN_MS;
  const ilkGun = (a: Adim) => (tekrar(a) ? sonGun(a) - 2 * GUN_MS : -Infinity);

  let kalan = [...bekleyen].sort(
    (a, b) =>
      sinavMs.get(a.sinavId)! - sinavMs.get(b.sinavId)! ||
      Number(tekrar(a)) - Number(tekrar(b)) ||
      a.sira - b.sira,
  );

  const yerlesim: Record<string, string> = {};
  const sigmayan: string[] = [];
  const kapasite = ayar.gunlukDakika * DOLULUK;

  for (let gun = msOf(ayar.bugun); kalan.length > 0; gun += GUN_MS) {
    const yetisen: Adim[] = [];
    for (const a of kalan) {
      if (sonGun(a) >= gun) yetisen.push(a);
      else sigmayan.push(a.id); // son günü geçti, artık sınava yetişmiyor
    }
    kalan = yetisen;
    if (kalan.length === 0 || !ayar.uygunGunler.includes(haftaGunu(gun))) continue;

    const hafif = ayar.dusukEnerji && gun === msOf(ayar.bugun);
    const gunKapasitesi = hafif ? kapasite * DUSUK_ENERJI.oran : kapasite;
    const enFazlaAdim = hafif ? DUSUK_ENERJI.enFazlaAdim : GUNLUK_EN_FAZLA_ADIM;
    let dakika = 0;
    let adet = 0;
    for (const a of kalan) {
      if (gun < ilkGun(a)) continue; // tekrar adımı henüz erken; sıradakine bak
      const sure = a.aiTahminiDk * ayar.katsayi;
      // Sıra bozulmasın diye ilk sığmayanda gün kapanır. Boş güne büyük adım yine de konur.
      if (adet >= enFazlaAdim || (adet > 0 && dakika + sure > gunKapasitesi)) break;
      yerlesim[a.id] = tarihOf(gun);
      dakika += sure;
      adet++;
    }
    kalan = kalan.filter((a) => !(a.id in yerlesim));
  }

  return {
    yerlesim,
    sigmayan,
    kacirilanVar: bekleyen.some((a) => a.planlananGun != null && a.planlananGun < ayar.bugun),
  };
}

// Son 10 bitmiş adımda gerçek süre / AI tahmini oranının medyanı. 3'ten az veri varsa 1.
export function kisiselKatsayi(bitenler: { aiTahminiDk: number; gercekDk: number }[]): number {
  const oranlar = bitenler
    .slice(-10)
    .filter((b) => b.aiTahminiDk > 0)
    .map((b) => b.gercekDk / b.aiTahminiDk)
    .sort((x, y) => x - y);
  if (oranlar.length < 3) return 1;
  const orta = Math.floor(oranlar.length / 2);
  const medyan = oranlar.length % 2 ? oranlar[orta] : (oranlar[orta - 1] + oranlar[orta]) / 2;
  return Math.min(3, Math.max(0.5, medyan));
}
