// Backend hazır olana kadar dönen sahte cevaplar; shared/api-sozlesmesi.md'deki örneklerin aynısı.
import type { BitirCevabi, BugunCevabi, DashboardCevabi } from "./tipler";

export const ornekBugun: BugunCevabi = {
  siradaki: {
    id: "a1",
    ders: "Mikroiktisat",
    konu: "Talep esnekliği",
    metin: "Slayt 1-12'yi oku, talep esnekliği formülünü kendi cümlenle yaz",
    tur: "oku",
    ai_tahmini_dk: 15,
    sayfalar: "1-12",
  },
  bugun: [
    { id: "a1", metin: "Slayt 1-12'yi oku...", ai_tahmini_dk: 15, durum: "bekliyor" },
    { id: "a2", metin: "Esneklik örneklerinden 3 soru çöz", ai_tahmini_dk: 15, durum: "bekliyor" },
  ],
  toplam_dk: 30,
  plan_mesaji:
    "Dün olmadı, sorun değil. Planı kaydırdım; Mikroiktisat vizesine hâlâ yetişiyorsun, salı günü 20 dakika eklendi.",
  sigmiyor: null,
};

export const ornekBitir: BitirCevabi = {
  gercek_dk: 18,
  puan: 10,
  bonus_puan: 5,
  tahmin_isabeti: 0.83,
  quiz: [
    {
      id: "q1",
      soru: "Talebin fiyat esnekliği 1'den büyükse talep...",
      secenekler: ["Esnek", "Esnek değil", "Birim esnek", "Tam esnek değil"],
    },
  ],
};

export const ornekDashboard: DashboardCevabi = {
  odak_puani: 340,
  hafta: { tamam_gun: 3, hedef_gun: 4 },
  sinav_yollari: [
    { ders: "Mikroiktisat", sinav: "vize", kalan_gun: 9, kalan_adim: 12, hazirlik_yuzdesi: 62 },
    { ders: "İstatistik", sinav: "vize", kalan_gun: 14, kalan_adim: 20, hazirlik_yuzdesi: 25 },
  ],
  tahmin_isabeti: { simdi: 0.78, trend: [0.54, 0.61, 0.7, 0.78] },
  verimli_saat: "10:00-12:00",
  rozetler: [
    { kod: "ilk_adim", ad: "İlk adım", yeni: false },
    { kod: "dagildi_ama_bitirdi", ad: "Dağıldı ama bitirdi", yeni: true },
  ],
};
