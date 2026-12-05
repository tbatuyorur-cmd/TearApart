// Adım uçlarının ortak okuması (#6): kimliği doğrular, adımı getirir; yoksa doğrudan döndürülecek cevap.
import type { AdimDurumu } from './adim.ts';
import { db } from './db.ts';
import { hata } from './http.ts';
import { dogrula, UUID } from './sema.ts';

export type Adim = AdimDurumu & {
  id: string; kullanici_id: string; konu_id: string; metin: string; tur: string; sayfalar: string | null; sira: number;
};

export async function adimOku(id: string): Promise<{ adim: Adim } | { yanit: Response }> {
  if (dogrula(id, UUID).length > 0) return { yanit: hata(400, 'Adım kimliği geçerli değil.') };
  const { data, error } = await db()
    .from('adimlar')
    .select('id, kullanici_id, konu_id, metin, tur, sayfalar, sira, durum, basladi_at, kullanici_tahmini_dk, dagildi_sayisi, ust_adim_id')
    .eq('id', id)
    .maybeSingle<Adim>();
  if (error) throw error;
  if (!data) return { yanit: hata(404, 'Adım bulunamadı.') };
  return { adim: data };
}
