// Kurulum uçlarının sahte cevapları (NEXT_PUBLIC_API_URL boşken). Gerçek iş backend'de: #4 (PDF), #32 (konular).
import type {
  DersCevabi, Konu, Sinav, SinavTuru, SlaytCevabi, SohbetCevabi, SohbetMesaji, SohbetProfili, SyllabusCevabi,
} from "./tipler";

// Sözleşmedeki demo kullanıcısı: gerçek backend'de de var, sahte modda da aynı kimlik kullanılır.
export const DEMO_KULLANICI_ID = "de300000-0000-4000-8000-000000000001";

const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));
const sinavlarByDers = new Map<string, Sinav[]>();
const konularByDers = new Map<string, (Konu & { id: string })[]>();

const ORNEK_KONULAR = ["Giriş ve temel kavramlar", "Talep ve arz", "Esneklik", "Tüketici tercihi", "Üretim ve maliyet"];

const SAATLER: [string, RegExp][] = [
  ["Sabah (08-12)", /sabah/i], ["Öğle (12-17)", /öğle|ogle/i], ["Akşam (17-21)", /akşam|aksam/i], ["Gece (21-01)", /gece/i],
];

// Sahte profil sohbeti: AI yok, sırayla dakika → günler → saatler sorar. Gerçek uç: POST /api/profil/sohbet.
function sahteSohbet(mesajlar: SohbetMesaji[], profil: SohbetProfili): SohbetCevabi {
  const son = mesajlar.at(-1)!.metin;
  const p = { ...profil };
  if (p.gunluk_dakika === null) {
    const sayi = Number(son.match(/\d+/)?.[0] ?? NaN);
    p.gunluk_dakika = /saat/i.test(son) ? (sayi || 1) * 60 : Math.min(Math.max(sayi || 60, 10), 600);
  } else if (p.uygun_gunler === null) {
    p.uygun_gunler = /hafta ?içi|hafta ?ici/i.test(son) ? [1, 2, 3, 4, 5] : /hafta ?sonu/i.test(son) ? [6, 7] : [1, 2, 3, 4, 5, 6, 7];
  } else {
    p.verimli_saatler = SAATLER.filter(([, r]) => r.test(son)).map(([s]) => s);
  }
  if (p.uygun_gunler === null)
    return { mesaj: "Süper. Hangi günler çalışabilirsin?", hizli_cevaplar: ["Her gün", "Hafta içi", "Hafta sonu"], profil: p, bitti: false };
  if (p.verimli_saatler === null)
    return { mesaj: "Anladım. Kafan en iyi ne zaman çalışır?", hizli_cevaplar: ["Sabah", "Akşam", "Gece", "Fark etmez"], profil: p, bitti: false };
  return { mesaj: "Tamamdır, seni anladım! Aşağıya özetledim; bir şey yanlışsa düzeltebilirsin.", hizli_cevaplar: [], profil: p, bitti: true };
}

export const demoKurulum = {
  async profilSohbet(mesajlar: SohbetMesaji[], profil: SohbetProfili) {
    await bekle(600);
    return sahteSohbet(mesajlar, profil);
  },

  async kayit() {
    await bekle(300);
    return { kullanici_id: DEMO_KULLANICI_ID };
  },

  async ders(sinavlar: { tur: SinavTuru; tarih: string }[]): Promise<DersCevabi> {
    await bekle(300);
    const ders_id = crypto.randomUUID();
    const kayitli = sinavlar.map((s) => ({ ...s, id: crypto.randomUUID() }));
    sinavlarByDers.set(ders_id, kayitli);
    return { ders_id, sinavlar: kayitli };
  },

  // PDF işleme gerçekte 1 dakikaya kadar sürebilir; bekleme ekranı görünsün diye biraz gecikme.
  // Backend gibi her yüklemede dersin güncel konu listesini döner; slayt syllabus'ta olmayan bir konu açabilir (#45).
  async belge(dersId: string, tur: "syllabus" | "slayt"): Promise<SyllabusCevabi | SlaytCevabi> {
    await bekle(2000);
    const sinavlar = sinavlarByDers.get(dersId) ?? [];
    const vize = sinavlar.find((s) => s.tur === "vize") ?? sinavlar[0];
    const final = sinavlar.find((s) => s.tur === "final") ?? vize;
    const konu = (ad: string, sira: number, sinav?: Sinav) => ({
      id: crypto.randomUUID(),
      ad,
      sira,
      onem: (ad === "Esneklik" ? 3 : 2) as 1 | 2 | 3,
      sinav_id: sinav?.id ?? null,
    });
    const mevcut = konularByDers.get(dersId) ?? [];
    if (tur === "slayt") {
      const yeni = mevcut.some((k) => k.ad === "Oyun teorisine giriş") ? [] : [konu("Oyun teorisine giriş", mevcut.length + 1, final)];
      const konular = [...mevcut, ...yeni];
      konularByDers.set(dersId, konular);
      return { adim_sayisi: 12, konular };
    }
    const slayttan = mevcut.filter((k) => !ORNEK_KONULAR.includes(k.ad));
    const konular = [...ORNEK_KONULAR.map((ad, i) => konu(ad, i + 1, i < 3 ? vize : final)), ...slayttan].map((k, i) => ({ ...k, sira: i + 1 }));
    konularByDers.set(dersId, konular);
    return {
      konular,
      sinavlar: [
        { tur: "vize", tarih: null, kapsam: "İlk 3 konu" },
        { tur: "final", tarih: null, kapsam: "Bütün konular" },
      ],
    };
  },

  async konular() {
    await bekle(300);
    return { tamam: true as const };
  },

  async adimlar() {
    await bekle(800);
    return { adim_sayisi: 8 };
  },
};
