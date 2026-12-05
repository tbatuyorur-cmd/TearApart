// GET /api/dersler?kullanici_id=: kullanıcının dersleri ve sınavları (#46; Sor ekranında ders seçimi). Sözleşme: shared/api-sozlesmesi.md
import { db } from '../../../lib/db.ts';
import { guvenli, hata } from '../../../lib/http.ts';
import { dogrula, UUID } from '../../../lib/sema.ts';

type Ders = { id: string; ad: string; sinavlar: { id: string; tur: string; tarih: string }[] };

export const GET = guvenli(async (istek) => {
  const kullaniciId = new URL(istek.url).searchParams.get('kullanici_id') ?? '';
  if (dogrula(kullaniciId, UUID).length > 0) return hata(400, 'kullanici_id geçerli bir kimlik değil.');

  const { data, error } = await db()
    .from('kullanicilar')
    .select('dersler(id, ad, sinavlar(id, tur, tarih))')
    .eq('id', kullaniciId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return hata(404, 'Kullanıcı bulunamadı.');

  const dersler = (data.dersler as Ders[])
    .map((d) => ({ ...d, sinavlar: [...d.sinavlar].sort((a, b) => a.tarih.localeCompare(b.tarih)) }))
    .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  return Response.json({ dersler });
});
