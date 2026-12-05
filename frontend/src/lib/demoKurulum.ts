// Kurulum uçlarının sahte cevapları (NEXT_PUBLIC_API_URL boşken). Gerçek iş backend'de: #4 (PDF), #32 (konular).
import type { DersCevabi, Sinav, SinavTuru, SlaytCevabi, SyllabusCevabi } from "./tipler";

// Sözleşmedeki demo kullanıcısı: gerçek backend'de de var, sahte modda da aynı kimlik kullanılır.
export const DEMO_KULLANICI_ID = "de300000-0000-4000-8000-000000000001";

const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));
const sinavlarByDers = new Map<string, Sinav[]>();

const ORNEK_KONULAR = ["Giriş ve temel kavramlar", "Talep ve arz", "Esneklik", "Tüketici tercihi", "Üretim ve maliyet"];

export const demoKurulum = {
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
  async belge(dersId: string, tur: "syllabus" | "slayt"): Promise<SyllabusCevabi | SlaytCevabi> {
    await bekle(2000);
    if (tur === "slayt") return { adim_sayisi: 12 };
    const sinavlar = sinavlarByDers.get(dersId) ?? [];
    const vize = sinavlar.find((s) => s.tur === "vize") ?? sinavlar[0];
    const final = sinavlar.find((s) => s.tur === "final") ?? vize;
    return {
      konular: ORNEK_KONULAR.map((ad, i) => ({
        id: crypto.randomUUID(),
        ad,
        sira: i + 1,
        onem: (i === 2 ? 3 : 2) as 1 | 2 | 3,
        sinav_id: (i < 3 ? vize : final)?.id ?? null,
      })),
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
};
