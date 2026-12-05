// Route handler'ların ortak parçaları: hata cevabı, gövde okuma + doğrulama, beklenmeyen hataları yakalama.
import { dogrula } from './sema.ts';
import type { Sema } from './sema.ts';

export const hata = (durum: number, mesaj: string, ayrintilar?: string[]) =>
  Response.json(ayrintilar ? { hata: mesaj, ayrintilar } : { hata: mesaj }, { status: durum });

// Geçerliyse { veri }, değilse doğrudan döndürülecek 400 cevabını { yanit } olarak verir.
export async function govdeOku<T>(istek: Request, sema: Sema): Promise<{ veri: T } | { yanit: Response }> {
  let govde: unknown;
  try {
    govde = await istek.json();
  } catch {
    return { yanit: hata(400, 'İstek gövdesi geçerli JSON değil.') };
  }
  const hatalar = dogrula(govde, sema);
  if (hatalar.length > 0) return { yanit: hata(400, 'Eksik ya da hatalı alanlar var.', hatalar) };
  return { veri: govde as T };
}

// Beklenmeyen hata kullanıcıya ayrıntı sızdırmadan 500 olur; ayrıntı sunucu günlüğüne yazılır.
// ctx: dinamik route'larda Next'in verdiği { params } (ör. /api/ders/[id]/konular).
export function guvenli<C = unknown>(isleyici: (istek: Request, ctx: C) => Promise<Response>) {
  return async (istek: Request, ctx: C) => {
    try {
      return await isleyici(istek, ctx);
    } catch (e) {
      console.error(`[${istek.method} ${new URL(istek.url).pathname}]`, e);
      return hata(500, 'Bir şeyler ters gitti, birazdan tekrar dener misin?');
    }
  };
}
