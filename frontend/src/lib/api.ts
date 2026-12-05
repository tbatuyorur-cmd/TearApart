// Backend'e tek giriş noktası. NEXT_PUBLIC_API_URL boşsa sahte backend (demo.ts) çalışır.
import { demo } from "./demo";
import type {
  BaslaCevabi,
  BitirCevabi,
  BugunCevabi,
  DagildiCevabi,
  DashboardCevabi,
  TakvimCevabi,
} from "./tipler";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
export const sahteMi = API_URL === "";

async function istek<T>(yol: string, govde?: object): Promise<T> {
  const cevap = await fetch(API_URL + yol, {
    method: govde ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: govde ? JSON.stringify(govde) : undefined,
  });
  const veri = await cevap.json().catch(() => ({}));
  if (!cevap.ok) throw new Error(veri.hata ?? "Bir şey ters gitti, tekrar dener misin?");
  return veri as T;
}

const sahte = <T,>(f: () => T) => Promise.resolve().then(f);

export type KayitIstegi = { ad: string; eposta: string; riza_surumu: string };

export const api = {
  kayit: (govde: KayitIstegi) =>
    sahteMi ? sahte(() => ({ kullanici_id: "demo" })) : istek<{ kullanici_id: string }>("/api/kullanici", govde),

  bugun: (kullaniciId: string) =>
    sahteMi ? sahte(demo.bugun) : istek<BugunCevabi>(`/api/bugun?kullanici_id=${kullaniciId}`),

  basla: (adimId: string, kullaniciTahminiDk: number) =>
    sahteMi
      ? sahte(demo.basla)
      : istek<BaslaCevabi>(`/api/adim/${adimId}/basla`, { kullanici_tahmini_dk: kullaniciTahminiDk }),

  dagildi: (adimId: string) =>
    sahteMi ? sahte(() => demo.dagildi(adimId)) : istek<DagildiCevabi>(`/api/adim/${adimId}/dagildi`, {}),

  bitir: (adimId: string, basladiAt: string | null) =>
    sahteMi ? sahte(() => demo.bitir(adimId, basladiAt)) : istek<BitirCevabi>(`/api/adim/${adimId}/bitir`, {}),

  takvim: (kullaniciId: string) =>
    sahteMi ? sahte(demo.takvim) : istek<TakvimCevabi>(`/api/takvim?kullanici_id=${kullaniciId}`),

  dashboard: (kullaniciId: string) =>
    sahteMi ? sahte(demo.dashboard) : istek<DashboardCevabi>(`/api/dashboard?kullanici_id=${kullaniciId}`),
};
