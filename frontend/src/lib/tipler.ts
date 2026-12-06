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
  dusuk_enerji?: boolean; // "Bugün enerjim düşük" açık mı (yalnızca bugün)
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

export type Kupa = { kod: string; ad: string; esik: number; kazanildi: boolean };

export type DashboardCevabi = {
  odak_puani: number;
  kupalar: Kupa[]; // eşik sırasıyla; odak puanı eşiği geçince kazanılır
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
  tur: AdimTuru; // "tekrar" adımları takvimde ayrı görünür
  ai_tahmini_dk: number;
  planlanan_gun: string;
};

export type TakvimCevabi = {
  bugun: string;
  sinavlar: { ders: string; tur: string; tarih: string }[];
  adimlar: TakvimAdimi[];
};

// --- Kurulum (#13) ---
export type SinavTuru = "vize" | "final" | "quiz" | "odev";
export type Sinav = { id: string; tur: SinavTuru; tarih: string };

export type KayitIstegi = {
  ad: string;
  eposta: string;
  sifre: string;
  riza_surumu: string;
  gunluk_dakika?: number;
  uygun_gunler?: number[]; // 1 = pazartesi … 7 = pazar
  verimli_saatler?: string | null;
};

// sinavlar: tarihe göre sıralı; konu düzeltmede sinav_id olarak kullanılır (#38).
export type DersCevabi = { ders_id: string; sinavlar: Sinav[] };

export type Konu = { id?: string; ad: string; sira: number; onem: 1 | 2 | 3; sinav_id: string | null };

export type SyllabusCevabi = {
  konular: (Konu & { id: string })[];
  sinavlar: { tur: SinavTuru; tarih: string | null; kapsam: string }[];
};
// Slayt yeni konu açabilir; konular dersin güncel listesidir (#45). Konu ekranı son gelen listeyi göstermeli,
// yoksa listede olmayan konular PUT .../konular'da adımlarıyla silinir.
export type SlaytCevabi = { adim_sayisi: number; konular: (Konu & { id: string })[] };

// --- Profil sohbeti (#49) ---
// null = henüz öğrenilmedi; verimli_saatler [] = "fark etmez".
export type SohbetProfili = { gunluk_dakika: number | null; uygun_gunler: number[] | null; verimli_saatler: string[] | null };
export type SohbetMesaji = { rol: "kullanici" | "asistan"; metin: string };
export type SohbetCevabi = { mesaj: string; hizli_cevaplar: string[]; profil: SohbetProfili; bitti: boolean };

// Acil Yardım sohbeti: modelin plan ayarlarına önerisi. null alan değişmez.
export type PlanOnerisi = {
  gunluk_dakika: number | null;
  uygun_gunler: number[] | null;
  haftalik_hedef_gun: number | null;
  bugun_hafif: boolean | null;
};
export type AcilYardimCevabi = { mesaj: string; hizli_cevaplar: string[]; oneri: PlanOnerisi | null };
