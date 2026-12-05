// Bir dersin PDF parçaları arasında metne en yakın olanlar (#11, #7). Derste hiç parça yoksa AI'a gitmeden [] döner.
import { db } from './db.ts';
import { gomme, vektorMetni } from './rag.ts';
import type { Parca } from './rag.ts';

export async function enYakinParcalar(dersId: string, sorgu: string, adet: number): Promise<Parca[]> {
  const { count, error } = await db()
    .from('belge_parcalari')
    .select('id, belgeler!inner(ders_id)', { count: 'exact', head: true })
    .eq('belgeler.ders_id', dersId);
  if (error) throw error;
  if (!count) return [];

  const [vektor] = await gomme([sorgu]);
  const { data, error: aramaHatasi } = await db().rpc('parca_ara', { p_ders_id: dersId, p_sorgu: vektorMetni(vektor), p_adet: adet });
  if (aramaHatasi) throw aramaHatasi;
  return data ?? [];
}
