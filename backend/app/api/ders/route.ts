// POST /api/ders: ders ve sınav tarihleri. Sözleşme: shared/api-sozlesmesi.md
import { db, YABANCI_ANAHTAR_YOK } from '../../../lib/db.ts';
import { govdeOku, guvenli, hata } from '../../../lib/http.ts';
import { dizi, metin, nesne, TARIH, UUID } from '../../../lib/sema.ts';

const SEMA = nesne({
  kullanici_id: UUID,
  ad: metin({ minLength: 1, maxLength: 80 }),
  sinavlar: dizi(
    nesne({ tur: { type: 'string', enum: ['vize', 'final', 'quiz', 'odev'] }, tarih: TARIH }),
    { maxItems: 10 },
  ),
});

type Govde = { kullanici_id: string; ad: string; sinavlar: { tur: string; tarih: string }[] };

export const POST = guvenli(async (istek) => {
  const g = await govdeOku<Govde>(istek, SEMA);
  if ('yanit' in g) return g.yanit;
  const { kullanici_id, ad, sinavlar } = g.veri;

  const { data: ders, error } = await db()
    .from('dersler')
    .insert({ kullanici_id, ad: ad.trim() })
    .select('id')
    .single();
  if (error?.code === YABANCI_ANAHTAR_YOK) return hata(404, 'Kullanıcı bulunamadı.');
  if (error) throw error;

  // Sınav kimlikleri cevapta döner: konu düzeltme ekranı konuları bunlarla sınava bağlar (#32).
  let kaydedilen: { id: string; tur: string; tarih: string }[] = [];
  if (sinavlar.length > 0) {
    const { data, error: sinavHatasi } = await db()
      .from('sinavlar')
      .insert(sinavlar.map((s) => ({ ...s, ders_id: ders.id })))
      .select('id, tur, tarih');
    kaydedilen = data ?? [];
    if (sinavHatasi) {
      // Yarım kayıt kalmasın: sınavlar yazılamazsa dersi de geri al.
      const { error: geriAlmaHatasi } = await db().from('dersler').delete().eq('id', ders.id);
      if (geriAlmaHatasi) console.error(`[POST /api/ders] yarım ders geri alınamadı: ${ders.id}`, geriAlmaHatasi);
      throw sinavHatasi;
    }
  }
  kaydedilen.sort((x, y) => x.tarih.localeCompare(y.tarih));
  return Response.json({ ders_id: ders.id, sinavlar: kaydedilen }, { status: 201 });
});
