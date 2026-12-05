// GET /api/bugun?kullanici_id=: sıradaki adım, bugünün listesi, kaçırılan gün mesajı (#5). Sözleşme: shared/api-sozlesmesi.md
import { guvenli, hata } from '../../../lib/http.ts';
import { bugunCevabi, planiKur } from '../../../lib/plan.ts';
import { dogrula, UUID } from '../../../lib/sema.ts';

export const GET = guvenli(async (istek) => {
  const kullaniciId = new URL(istek.url).searchParams.get('kullanici_id') ?? '';
  if (dogrula(kullaniciId, UUID).length > 0) return hata(400, 'kullanici_id geçerli bir kimlik değil.');

  const plan = await planiKur(kullaniciId);
  if (!plan) return hata(404, 'Kullanıcı bulunamadı.');
  return Response.json(bugunCevabi(plan));
});
