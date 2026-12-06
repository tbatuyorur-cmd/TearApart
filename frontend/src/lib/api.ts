// Backend'e tek giriş noktası. NEXT_PUBLIC_API_URL boşsa sahte backend (demo.ts, demoKurulum.ts) çalışır.
import { demo } from "./demo";
import { demoKurulum } from "./demoKurulum";
import type {
  AcilYardimCevabi,
  BaslaCevabi,
  BitirCevabi,
  BugunCevabi,
  DagildiCevabi,
  DashboardCevabi,
  DersCevabi,
  KayitIstegi,
  PlanOnerisi,
  Konu,
  SinavTuru,
  SlaytCevabi,
  SohbetCevabi,
  SohbetMesaji,
  SohbetProfili,
  SyllabusCevabi,
  TakvimCevabi,
} from "./tipler";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
export const sahteMi = API_URL === "";

// govde FormData ise multipart gider (PDF yükleme); tarayıcı sınırı kendisi ekler.
async function istek<T>(yol: string, govde?: object | FormData, method = govde ? "POST" : "GET"): Promise<T> {
  const form = govde instanceof FormData;
  const cevap = await fetch(API_URL + yol, {
    method,
    headers: form ? undefined : { "Content-Type": "application/json" },
    body: govde ? (form ? govde : JSON.stringify(govde)) : undefined,
  });
  const veri = await cevap.json().catch(() => ({}));
  if (!cevap.ok) throw new Error(veri.hata ?? "Bir şey ters gitti, tekrar dener misin?");
  return veri as T;
}

const sahte = <T,>(f: () => T) => Promise.resolve().then(f);
const kid = (id: string) => encodeURIComponent(id);

export const api = {
  kayit: (govde: KayitIstegi) =>
    sahteMi ? demoKurulum.kayit() : istek<{ kullanici_id: string }>("/api/kullanici", govde),

  profilSohbet: (mesajlar: SohbetMesaji[], profil: SohbetProfili) =>
    sahteMi ? demoKurulum.profilSohbet(mesajlar, profil) : istek<SohbetCevabi>("/api/profil/sohbet", { mesajlar, profil }),

  ders: (govde: { kullanici_id: string; ad: string; sinavlar: { tur: SinavTuru; tarih: string }[] }) =>
    sahteMi ? demoKurulum.ders(govde.sinavlar) : istek<DersCevabi>("/api/ders", govde),

  belge: <T extends SyllabusCevabi | SlaytCevabi>(dersId: string, tur: "syllabus" | "slayt", dosya: File) => {
    if (sahteMi) return demoKurulum.belge(dersId, tur) as Promise<T>;
    const form = new FormData();
    form.append("ders_id", dersId);
    form.append("tur", tur);
    form.append("dosya", dosya);
    return istek<T>("/api/belge", form);
  },

  konular: (dersId: string, kullaniciId: string, konular: Konu[]) =>
    sahteMi
      ? demoKurulum.konular()
      : istek<{ tamam: true }>(`/api/ders/${kid(dersId)}/konular`, { kullanici_id: kullaniciId, konular }, "PUT"),

  // PDF'siz kurulum (#55): adımı olmayan konulara konu adından adım yazdırır.
  adimlar: (dersId: string, kullaniciId: string) =>
    sahteMi
      ? demoKurulum.adimlar()
      : istek<{ adim_sayisi: number }>(`/api/ders/${kid(dersId)}/adimlar`, { kullanici_id: kullaniciId }),

  bugun: (kullaniciId: string) =>
    sahteMi ? sahte(demo.bugun) : istek<BugunCevabi>(`/api/bugun?kullanici_id=${kid(kullaniciId)}`),

  enerji: (kullaniciId: string, dusuk: boolean) =>
    sahteMi
      ? sahte(() => demo.enerji(dusuk))
      : istek<BugunCevabi>("/api/bugun/enerji", { kullanici_id: kullaniciId, dusuk }),

  basla: (adimId: string, kullaniciTahminiDk: number) =>
    sahteMi
      ? sahte(demo.basla)
      : istek<BaslaCevabi>(`/api/adim/${kid(adimId)}/basla`, { kullanici_tahmini_dk: kullaniciTahminiDk }),

  dagildi: (adimId: string) =>
    sahteMi ? sahte(() => demo.dagildi(adimId)) : istek<DagildiCevabi>(`/api/adim/${kid(adimId)}/dagildi`, {}),

  bitir: (adimId: string, basladiAt: string | null) =>
    sahteMi ? sahte(() => demo.bitir(adimId, basladiAt)) : istek<BitirCevabi>(`/api/adim/${kid(adimId)}/bitir`, {}),

  takvim: (kullaniciId: string) =>
    sahteMi ? sahte(demo.takvim) : istek<TakvimCevabi>(`/api/takvim?kullanici_id=${kid(kullaniciId)}`),

  dashboard: (kullaniciId: string) =>
    sahteMi ? sahte(demo.dashboard) : istek<DashboardCevabi>(`/api/dashboard?kullanici_id=${kid(kullaniciId)}`),

  // Acil Yardım: plan değişikliği sohbetinin bir turu; öneri "Uygula" ile yazılır.
  acilYardim: (kullaniciId: string, mesajlar: SohbetMesaji[]) =>
    sahteMi
      ? sahte<AcilYardimCevabi>(() => ({
          mesaj: "Anladım, bu hafta yoğunsun. Günlük süreni 30 dakikaya indirelim mi? Uygun gelirse Uygula'ya bas.",
          hizli_cevaplar: [],
          oneri: { gunluk_dakika: 30, uygun_gunler: null, haftalik_hedef_gun: null, bugun_hafif: null },
        }))
      : istek<AcilYardimCevabi>("/api/acil-yardim", { kullanici_id: kullaniciId, mesajlar }),

  acilYardimUygula: (kullaniciId: string, oneri: PlanOnerisi) =>
    sahteMi ? sahte(() => ({ tamam: true })) : istek<{ tamam: true }>("/api/acil-yardim/uygula", { kullanici_id: kullaniciId, oneri }),

  // Verilerimi sil / rızamı geri al (#20, #33): PDF'ler ve bütün kayıtlar kalıcı silinir.
  sil: (kullaniciId: string) =>
    sahteMi ? sahte(() => ({ silindi: true })) : istek<{ silindi: true }>("/api/kullanici", { kullanici_id: kullaniciId }, "DELETE"),
};
