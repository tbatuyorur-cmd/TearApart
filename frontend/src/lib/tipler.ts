// shared/api-sozlesmesi.md'deki cevapların tipleri. Sözleşme değişirse burası da değişir.

export type AdimTuru = "oku" | "ozetle" | "soru_coz" | "tekrar";
export type AdimDurumu = "bekliyor" | "basladi" | "bitti" | "opsiyonel";

export type SiradakiAdim = {
  id: string;
  ders: string;
  konu: string;
  metin: string;
  tur: AdimTuru;
  ai_tahmini_dk: number;
  sayfalar: string;
};

export type BugunCevabi = {
  siradaki: SiradakiAdim | null;
  bugun: { id: string; metin: string; ai_tahmini_dk: number; durum: AdimDurumu }[];
  toplam_dk: number;
  plan_mesaji?: string | null;
  sigmiyor?: {
    ders_id: string;
    ders: string;
    oneri: { tutulacak_konu_idleri: string[]; aciklama: string };
  } | null;
};

export type QuizSorusu = { id: string; soru: string; secenekler: string[] };

export type BitirCevabi = {
  gercek_dk: number;
  puan: number;
  bonus_puan: number;
  tahmin_isabeti: number;
  quiz: QuizSorusu[];
};

export type DashboardCevabi = {
  odak_puani: number;
  hafta: { tamam_gun: number; hedef_gun: number };
  sinav_yollari: {
    ders: string;
    sinav: string;
    kalan_gun: number;
    kalan_adim: number;
    hazirlik_yuzdesi: number;
  }[];
  tahmin_isabeti: { simdi: number | null; trend: number[] }; // yeni kullanıcıda simdi null, trend boş
  verimli_saat: string | null; // 3 adımdan az bitmişse null
  rozetler: { kod: string; ad: string; yeni: boolean }[];
};

export type BaslaCevabi = { basladi_at: string };

export type DagildiCevabi = {
  kucuk_adim?: { id: string; metin: string; ai_tahmini_dk: number };
  mola_dk?: number;
};

// GET /api/takvim (#25): bekleyen adımlar, planlandıkları günle.
export type TakvimAdimi = {
  id: string;
  ders: string;
  metin: string;
  ai_tahmini_dk: number;
  planlanan_gun: string;
};

export type TakvimCevabi = {
  bugun: string;
  sinavlar: { ders: string; tur: string; tarih: string }[];
  adimlar: TakvimAdimi[];
};
