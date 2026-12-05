// POST /api/anlat'ın sahte cevabı (#11 hazır olana kadar). Gerçekte cevap yalnızca dersin PDF parçalarından üretilir.
import type { AnlatCevabi } from "./tipler";

const CEVAPLAR: { anahtar: RegExp; cevap: string; sayfalar: number[] }[] = [
  {
    anahtar: /esneklik|esnek/i,
    cevap:
      "Talebin fiyat esnekliği, fiyat %1 değişince talep edilen miktarın yüzde kaç değiştiğini gösterir. 1'den büyükse talep esnektir: fiyat biraz artınca insanlar o üründen epey vazgeçer. Örnek: bir kafede kahve 10 TL pahalanınca müşterilerin yarısı karşıdaki kafeye gidiyorsa talep esnektir.",
    sayfalar: [4, 7],
  },
  {
    anahtar: /denge|arz/i,
    cevap:
      "Denge, arz ve talep eğrilerinin kesiştiği noktadır: o fiyatta satıcıların satmak istediği miktar, alıcıların almak istediği miktara eşittir. Fiyat dengenin üstündeyse mal elde kalır (fazla arz), altındaysa kuyruk oluşur (fazla talep).",
    sayfalar: [18, 21],
  },
  {
    anahtar: /sınav|sorulur|çıkar/i,
    cevap:
      "Syllabus'a göre vizede ilk üç konu var; slaytlarda en çok vurgulanan esneklik hesabı ve denge grafiği. Bu ikisinden en az bir soru çıkması muhtemel, ama kesin bilgiyi hocan verir.",
    sayfalar: [1],
  },
];

export async function demoAnlat(soru: string): Promise<AnlatCevabi> {
  await new Promise((r) => setTimeout(r, 1200));
  const bulunan = CEVAPLAR.find((c) => c.anahtar.test(soru));
  if (bulunan) return { cevap: bulunan.cevap, kaynak_sayfalar: bulunan.sayfalar };
  return {
    cevap: "Bunu ders PDF'lerinde bulamadım, o yüzden emin değilim. Soruyu biraz farklı sorar mısın, ya da hangi slayttaysa onu yazar mısın?",
    kaynak_sayfalar: [],
  };
}
