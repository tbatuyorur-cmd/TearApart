// Backend bağlanana kadar çalışan sahte backend. Durumu tarayıcıda tutar, böylece demo baştan sona tıklanabilir.
// shortcut: plan burada sınava kadar eşit dağıtılır; asıl planlayıcı backend'de (kapasite, katsayı). Backend bağlanınca bu dosya kullanılmaz.
import { gunEkle, gunFarki, yerelTarih } from "./tarih";
import type {
  BaslaCevabi,
  BitirCevabi,
  BugunCevabi,
  DagildiCevabi,
  DashboardCevabi,
  SiradakiAdim,
  TakvimCevabi,
} from "./tipler";

type Durum = {
  bitenler: Record<string, string>; // adım id → bittiği gün
  gunKaydir: number; // "bir gün ileri sar" düğmesi
  dagildi: Record<string, number>;
  kucukler: Record<string, string>; // asıl adım id → bekleyen küçük adımın metni
  dusukEnerjiGun?: string; // "Bugün enerjim düşük" denen gün
};

const ANAHTAR = "tearapart.demo";
const oku = (): Durum => ({ bitenler: {}, gunKaydir: 0, dagildi: {}, kucukler: {}, ...JSON.parse(localStorage.getItem(ANAHTAR) ?? "{}") });
const yaz = (d: Durum) => localStorage.setItem(ANAHTAR, JSON.stringify(d));

const SINAVLAR = [
  { ders: "Mikroiktisat", tur: "vize", gunSonra: 9 },
  { ders: "İstatistik", tur: "vize", gunSonra: 13 },
];

type Satir = [konu: string, metin: string, tur: SiradakiAdim["tur"], dk: number, sayfalar: string];

const MIKRO: Satir[] = [
  ["Talep esnekliği", "Slayt 1-12'yi oku, talep esnekliği formülünü kendi cümlenle yaz", "oku", 15, "1-12"],
  ["Talep esnekliği", "Esneklik örneklerinden 3 soru çöz", "soru_coz", 15, "13-16"],
  ["Arz ve talep dengesi", "Slayt 17-26'yı oku, denge grafiğini kâğıda çiz", "oku", 15, "17-26"],
  ["Arz ve talep dengesi", "Fiyat tavanı ve tabanını 3 cümleyle özetle", "ozetle", 10, "27-30"],
  ["Tüketici tercihi", "Slayt 31-40'ı oku, fayda kavramını bir örnekle yaz", "oku", 15, "31-40"],
  ["Tüketici tercihi", "Kayıtsızlık eğrisi sorularından 2'sini çöz", "soru_coz", 15, "41-44"],
  ["Üretim", "Slayt 45-54'ü oku, azalan verimler yasasını özetle", "oku", 15, "45-54"],
  ["Maliyetler", "Sabit ve değişken maliyet tablosunu doldur", "soru_coz", 15, "55-60"],
  ["Maliyetler", "Marjinal maliyet grafiğini kendi cümlenle açıkla", "ozetle", 10, "61-64"],
  ["Tam rekabet", "Slayt 65-74'ü oku, kâr maksimizasyonu koşulunu yaz", "oku", 15, "65-74"],
  ["Tam rekabet", "Kısa dönem denge sorularından 3'ünü çöz", "soru_coz", 15, "75-78"],
  ["Tekrar", "Esneklik ve denge sorularını yeniden çöz", "tekrar", 15, "1-30"],
];

const ISTATISTIK: Satir[] = [
  ["Olasılık", "Slayt 1-10'u oku, koşullu olasılığı bir örnekle yaz", "oku", 15, "1-10"],
  ["Olasılık", "Bayes sorularından 2'sini çöz", "soru_coz", 15, "11-14"],
  ["Dağılımlar", "Binom dağılımı slaytlarını oku, formülü kendi cümlenle yaz", "oku", 15, "15-24"],
  ["Dağılımlar", "Normal dağılım tablosundan 3 değer bul", "soru_coz", 10, "25-28"],
  ["Örnekleme", "Merkezi limit teoremini 3 cümleyle özetle", "ozetle", 10, "29-34"],
  ["Örnekleme", "Güven aralığı sorularından 2'sini çöz", "soru_coz", 15, "35-40"],
  ["Hipotez testi", "Slayt 41-50'yi oku, H0 ve H1'i bir örnekle yaz", "oku", 15, "41-50"],
  ["Tekrar", "Olasılık ve dağılım sorularını yeniden çöz", "tekrar", 15, "1-28"],
];

const ADIMLAR: SiradakiAdim[] = [
  ...MIKRO.map(([konu, metin, tur, dk, sayfalar], i) => ({ id: `m${i + 1}`, ders: "Mikroiktisat", konu, metin, tur, ai_tahmini_dk: dk, sayfalar })),
  ...ISTATISTIK.map(([konu, metin, tur, dk, sayfalar], i) => ({ id: `i${i + 1}`, ders: "İstatistik", konu, metin, tur, ai_tahmini_dk: dk, sayfalar })),
];

const gercekBugun = () => yerelTarih(new Date());
const bugunu = (d: Durum) => gunEkle(gercekBugun(), d.gunKaydir);
const sinavTarihi = (s: (typeof SINAVLAR)[number]) => gunEkle(gercekBugun(), s.gunSonra);
const KUCUK = "-k"; // küçük adımın kimliği: asıl adım id + "-k"

// Bugünden önce bitmemiş adımlar bugünden sınavın önceki gününe eşit dağıtılır.
// Bugün bitenler de sayılır ki bir adım bitince yarının adımları bugüne kaymasın.
function plan(d: Durum) {
  const bugun = bugunu(d);
  const yerlesim: { adim: SiradakiAdim; gun: string; bitti: boolean }[] = [];
  for (const s of SINAVLAR) {
    const adimlar = ADIMLAR.filter((a) => a.ders === s.ders && !(d.bitenler[a.id] < bugun));
    const gunSayisi = Math.max(1, gunFarki(bugun, sinavTarihi(s)));
    adimlar.forEach((adim, i) =>
      yerlesim.push({ adim, gun: gunEkle(bugun, Math.floor((i * gunSayisi) / adimlar.length)), bitti: adim.id in d.bitenler }),
    );
  }
  return yerlesim.sort((a, b) => a.gun.localeCompare(b.gun));
}

// Backend gibi: "Odağım dağıldı" ile açılan küçük adım bitene kadar sıradaki odur (yenilemede kaybolmaz).
// Küçük adım bitince asıl adım bitmiş sayılmaz, "devam" olarak sıradaki kalır (batu'nun #27 kararı).
function siradaki(d: Durum, adim: SiradakiAdim | undefined): SiradakiAdim | null {
  if (!adim) return null;
  const kucuk = d.kucukler[adim.id];
  if (kucuk && !(adim.id + KUCUK in d.bitenler)) return { ...adim, id: adim.id + KUCUK, metin: kucuk, ai_tahmini_dk: 5 };
  return adim;
}

export const demo = {
  bugun(): BugunCevabi {
    const d = oku();
    const dusuk = d.dusukEnerjiGun === bugunu(d);
    // shortcut: sahte planda düşük enerji yalnızca bugünün bekleyenlerini 2'ye indirir; kalanlar yarına taşınmaz.
    const tumu = plan(d).filter((p) => p.gun === bugunu(d));
    const bekleyen = tumu.filter((p) => !p.bitti).slice(0, dusuk ? 2 : undefined);
    const bugunkuler = tumu.filter((p) => p.bitti || bekleyen.includes(p));
    return {
      siradaki: siradaki(d, bekleyen[0]?.adim),
      bugun: bugunkuler.map((p) => ({ ...p.adim, durum: p.bitti ? "bitti" : "bekliyor" })),
      toplam_dk: bekleyen.reduce((t, p) => t + p.adim.ai_tahmini_dk, 0),
      plan_mesaji:
        d.gunKaydir > 0
          ? "Dün olmadı, sorun değil. Planı kaydırdım; Mikroiktisat vizesine hâlâ yetişiyorsun."
          : null,
      dusuk_enerji: dusuk,
      sigmiyor: null,
    };
  },

  enerji(dusuk: boolean): BugunCevabi {
    const d = oku();
    d.dusukEnerjiGun = dusuk ? bugunu(d) : undefined;
    yaz(d);
    return demo.bugun();
  },

  basla(): BaslaCevabi {
    return { basladi_at: new Date().toISOString() };
  },

  dagildi(id: string): DagildiCevabi {
    const d = oku();
    d.dagildi[id] = (d.dagildi[id] ?? 0) + 1;
    if (d.dagildi[id] > 1 || id.endsWith(KUCUK)) {
      yaz(d);
      return { mola_dk: 3 };
    }
    const metin = "Yalnızca ilk 4 sayfaya göz at, bir cümle not al";
    d.kucukler[id] = metin;
    yaz(d);
    return { kucuk_adim: { id: id + KUCUK, metin, ai_tahmini_dk: 5 } };
  },

  bitir(id: string, basladiAt: string | null): BitirCevabi {
    const d = oku();
    d.bitenler[id] = bugunu(d);
    yaz(d);
    const gercek = basladiAt ? Math.max(1, Math.round((Date.now() - Date.parse(basladiAt)) / 60_000)) : 12;
    return { gercek_dk: gercek, puan: 10, bonus_puan: 5, tahmin_isabeti: 0.83, quiz: [] };
  },

  takvim(): TakvimCevabi {
    const d = oku();
    return {
      bugun: bugunu(d),
      sinavlar: SINAVLAR.map((s) => ({ ders: s.ders, tur: s.tur, tarih: sinavTarihi(s) })),
      adimlar: plan(d)
        .filter((p) => !p.bitti)
        .map((p) => ({ id: p.adim.id, ders: p.adim.ders, metin: p.adim.metin, ai_tahmini_dk: p.adim.ai_tahmini_dk, planlanan_gun: p.gun })),
    };
  },

  dashboard(): DashboardCevabi {
    const d = oku();
    const bitenSayisi = Object.keys(d.bitenler).length;
    const odak_puani = 340 + bitenSayisi * 15;
    return {
      odak_puani,
      // Backend'deki KUPALAR ile aynı eşikler (backend/lib/oyun.ts).
      kupalar: (
        [["bronz", "Bronz kupa", 50], ["gumus", "Gümüş kupa", 150], ["altin", "Altın kupa", 300],
         ["platin", "Platin kupa", 500], ["elmas", "Elmas kupa", 800], ["efsane", "Efsane kupa", 1200]] as const
      ).map(([kod, ad, esik]) => ({ kod, ad, esik, kazanildi: odak_puani >= esik })),
      hafta: { tamam_gun: 3, hedef_gun: 4 },
      sinav_yollari: SINAVLAR.map((s) => {
        const hepsi = ADIMLAR.filter((a) => a.ders === s.ders);
        const biten = hepsi.filter((a) => a.id in d.bitenler).length;
        return {
          ders: s.ders,
          sinav: s.tur,
          kalan_gun: gunFarki(bugunu(d), sinavTarihi(s)),
          kalan_adim: hepsi.length - biten,
          hazirlik_yuzdesi: Math.round((biten / hepsi.length) * 100),
        };
      }),
      tahmin_isabeti: { simdi: 0.78, trend: [0.54, 0.61, 0.7, 0.78] },
      verimli_saat: "10:00-12:00",
      rozetler: [
        { kod: "ilk_adim", ad: "İlk adım", yeni: false },
        { kod: "dagildi_ama_bitirdi", ad: "Dağıldı ama bitirdi", yeni: true },
      ],
    };
  },

  gunIleriSar() {
    const d = oku();
    d.gunKaydir += 1;
    yaz(d);
  },

  sifirla() {
    localStorage.removeItem(ANAHTAR);
  },
};
