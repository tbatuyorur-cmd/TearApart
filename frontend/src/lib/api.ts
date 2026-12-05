// Backend'e tek giriş noktası. NEXT_PUBLIC_API_URL boşsa sahte veri döner (backend beklenmeden ekranlar çalışır).
import { ornekBitir, ornekBugun, ornekDashboard } from "./ornek-veri";
import type { BitirCevabi, BugunCevabi, DashboardCevabi } from "./tipler";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";
export const sahteMi = API_URL === "";

async function istek<T>(yol: string, secenekler?: RequestInit): Promise<T> {
  const cevap = await fetch(API_URL + yol, {
    ...secenekler,
    headers: { "Content-Type": "application/json", ...secenekler?.headers },
  });
  const veri = await cevap.json().catch(() => ({}));
  if (!cevap.ok) throw new Error(veri.hata ?? "Bir şey ters gitti, tekrar dener misin?");
  return veri as T;
}

export const api = {
  bugun: (kullaniciId: string) =>
    sahteMi ? Promise.resolve(ornekBugun) : istek<BugunCevabi>(`/api/bugun?kullanici_id=${kullaniciId}`),

  bitir: (adimId: string) =>
    sahteMi ? Promise.resolve(ornekBitir) : istek<BitirCevabi>(`/api/adim/${adimId}/bitir`, { method: "POST", body: "{}" }),

  dashboard: (kullaniciId: string) =>
    sahteMi ? Promise.resolve(ornekDashboard) : istek<DashboardCevabi>(`/api/dashboard?kullanici_id=${kullaniciId}`),
};
