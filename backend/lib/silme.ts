// "Verilerimi sil" (#33, KVKK silme hakkı): önce kullanıcının PDF'leri, sonra veritabanı kaydı.
// Sıra bilinçli: PDF silinemezse veritabanına dokunulmaz ve kullanıcı tekrar deneyebilir; tersi olsaydı
// kimseye bağlı olmayan, kişisel veri içeren PDF'ler depoda kalabilirdi.
// Veritabanında kullanıcı silinince dersler, sınavlar, belgeler, parçalar, konular, adımlar ve quizler cascade ile gider.
import type { SupabaseClient } from '@supabase/supabase-js';

const DEPO = 'belgeler';
const SAYFA = 100;

// Kullanıcı yoksa false.
export async function kullaniciyiSil(istemci: SupabaseClient, kullaniciId: string): Promise<boolean> {
  const depo = istemci.storage.from(DEPO);
  // Silinen dosyalar listeden çıktığı için her turda baştan listelenir.
  for (;;) {
    const { data, error } = await depo.list(kullaniciId, { limit: SAYFA });
    if (error) throw error;
    const dosyalar = data.filter((d) => d.id !== null).map((d) => `${kullaniciId}/${d.name}`);
    if (dosyalar.length === 0) break;
    const { error: silmeHatasi } = await depo.remove(dosyalar);
    if (silmeHatasi) throw silmeHatasi;
  }

  const { data, error } = await istemci.from('kullanicilar').delete().eq('id', kullaniciId).select('id');
  if (error) throw error;
  return data.length > 0;
}
