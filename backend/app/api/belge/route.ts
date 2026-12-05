// POST /api/belge: PDF yükle ve işle (#4). multipart: ders_id, tur (syllabus | slayt), dosya.
// syllabus → {konular: [{id, ad, sira, onem, sinav_id}], sinavlar: [{tur, tarih, kapsam}]}; slayt → {adim_sayisi, konular} (konular: dersin güncel listesi).
// Sözleşme: shared/api-sozlesmesi.md
import { AiHatasi, pdfParcasi, yapilandirilmis } from '../../../lib/ai.ts';
import {
  BelgeHatasi, EN_BUYUK_BAYT, pdfSayfaSayisi, slaytAdimlari, slaytIstemi, SLAYT_SEMA, SYLLABUS_ISTEMI, SYLLABUS_SEMA, syllabusKonulari,
} from '../../../lib/belge.ts';
import type { SlaytCevabi, SyllabusCevabi } from '../../../lib/belge.ts';
import { db } from '../../../lib/db.ts';
import { gomme, parcala, sayfaMetinleri, vektorMetni } from '../../../lib/rag.ts';
import { guvenli, hata } from '../../../lib/http.ts';
import { dogrula, UUID } from '../../../lib/sema.ts';

export const maxDuration = 120; // AI bir PDF'i 3-10 sn'de okuyor; yedek modele geçiş için pay

type Konu = { id: string; ad: string; sira: number; onem: number; sinav_id: string | null; adimlar: { count: number }[] };
type Ders = { id: string; kullanici_id: string; sinavlar: { id: string; tur: string; tarih: string }[]; konular: Konu[] };

export const POST = guvenli(async (istek) => {
  let form: FormData;
  try {
    form = await istek.formData();
  } catch {
    return hata(400, 'Form verisi okunamadı.');
  }
  const dersId = String(form.get('ders_id') ?? '');
  const tur = String(form.get('tur') ?? '');
  const dosya = form.get('dosya');
  if (dogrula(dersId, UUID).length > 0) return hata(400, 'Ders kimliği geçerli değil.');
  if (tur !== 'syllabus' && tur !== 'slayt') return hata(400, "tur 'syllabus' ya da 'slayt' olmalı.");
  if (!(dosya instanceof File) || dosya.size === 0) return hata(400, 'PDF dosyası eksik.');
  if (dosya.size > EN_BUYUK_BAYT) return hata(413, "Dosya 20 MB'tan büyük.");

  const { data: ders, error: dersHatasi } = await db()
    .from('dersler')
    .select('id, kullanici_id, sinavlar(id, tur, tarih), konular(id, ad, sira, onem, sinav_id, adimlar(count))')
    .eq('id', dersId)
    .maybeSingle<Ders>();
  if (dersHatasi) throw dersHatasi;
  if (!ders) return hata(404, 'Ders bulunamadı.');

  const bayt = new Uint8Array(await dosya.arrayBuffer());
  let sayfaSayisi: number;
  try {
    sayfaSayisi = await pdfSayfaSayisi(bayt);
  } catch (e) {
    if (e instanceof BelgeHatasi) return hata(e.durum, e.message);
    throw e;
  }

  // Önce kayıt ve depo: işleme yarıda kalsa da dosya ve durumu bilinir.
  const belgeId = crypto.randomUUID();
  const yol = `${ders.kullanici_id}/${belgeId}.pdf`;
  const { error: kayitHatasi } = await db().from('belgeler').insert({ id: belgeId, ders_id: dersId, tur, dosya_yolu: yol });
  if (kayitHatasi) throw kayitHatasi;
  const { error: depoHatasi } = await db().storage.from('belgeler').upload(yol, bayt, { contentType: 'application/pdf' });
  if (depoHatasi) {
    await db().from('belgeler').delete().eq('id', belgeId);
    throw depoHatasi;
  }

  const durumYaz = (durum: 'hazir' | 'hata', hataMesaji: string | null = null) =>
    db().from('belgeler').update({ durum, hata_mesaji: hataMesaji }).eq('id', belgeId);

  // RAG parçaları (#11) AI işlemesiyle aynı anda yazılır. Başarısız olursa yükleme yine başarılı:
  // yalnızca Sor ekranı bu belgeden kaynak bulamaz.
  const ragIsi = parcalariKaydet(belgeId, bayt).catch((e) => console.error('[POST /api/belge] RAG parçaları', e));

  try {
    const pdf = pdfParcasi(dosya.name || 'belge.pdf', bayt);
    const cevap = tur === 'syllabus'
      ? await syllabusIsle(ders, pdf)
      : { adim_sayisi: await slaytIsle(ders, pdf, sayfaSayisi), konular: await dersKonulari(ders.id) };
    await ragIsi;
    await durumYaz('hazir');
    return Response.json(cevap);
  } catch (e) {
    await ragIsi; // sunucusuz ortamda yarım kalmasın
    await durumYaz('hata', (e as Error).message.slice(0, 500));
    if (e instanceof BelgeHatasi) return hata(e.durum, e.message);
    if (e instanceof AiHatasi) {
      console.error('[POST /api/belge]', e.message);
      return hata(502, 'Belgeyi şu an okuyamadım, birazdan tekrar dener misin?');
    }
    throw e;
  }
});

async function parcalariKaydet(belgeId: string, bayt: Uint8Array) {
  const parcalar = parcala(await sayfaMetinleri(bayt));
  if (parcalar.length === 0) return; // taranmış (yalnızca resim) PDF: metin yok
  const vektorler = await gomme(parcalar.map((p) => p.metin));
  const { error } = await db()
    .from('belge_parcalari')
    .insert(parcalar.map((p, i) => ({ ...p, belge_id: belgeId, embedding: vektorMetni(vektorler[i]) })));
  if (error) throw error;
}

// Syllabus: konular dersin konu listesi olur. Daha önce slayttan çıkmış, adımı olan konular korunur (listenin sonuna).
async function syllabusIsle(ders: Ders, pdf: object) {
  const { veri } = await yapilandirilmis<SyllabusCevabi>({
    ad: 'syllabus_cikar',
    sistem: SYLLABUS_ISTEMI,
    icerik: [{ type: 'text', text: 'Bu ders izlencesini işle.' }, pdf],
    sema: SYLLABUS_SEMA,
  });
  const yeniler = syllabusKonulari(veri, ders.sinavlar);
  const korunan = ders.konular
    .filter((k) => (k.adimlar[0]?.count ?? 0) > 0)
    .sort((a, b) => a.sira - b.sira)
    .map((k, i) => ({ id: k.id, ad: k.ad, sira: yeniler.length + i + 1, onem: k.onem, sinav_id: k.sinav_id }));

  const { error } = await db().rpc('konulari_degistir', {
    p_kullanici: ders.kullanici_id,
    p_ders: ders.id,
    p_konular: [...yeniler, ...korunan],
  });
  if (error?.code === 'TA409') throw new BelgeHatasi(409, 'Bu derste bitirdiğin adımlar var; konu listesi değiştirilemedi.');
  if (error) throw error;

  return { konular: await dersKonulari(ders.id), sinavlar: veri.sinavlar };
}

// Dersin güncel konu listesi. Slayt yeni konu açabildiği için iki cevapta da döner:
// konu düzeltme ekranı bütün listeyi gönderir, eksik konu adımlarıyla silinir.
async function dersKonulari(dersId: string) {
  const { data, error } = await db()
    .from('konular')
    .select('id, ad, sira, onem, sinav_id')
    .eq('ders_id', dersId)
    .order('sira');
  if (error) throw error;
  return data;
}

// Slaytlar: adımlar dersin konularına dağıtılır; karşılığı olmayan bölümler yeni konu olur.
async function slaytIsle(ders: Ders, pdf: object, sayfaSayisi: number) {
  const konular = [...ders.konular].sort((a, b) => a.sira - b.sira);
  const { veri } = await yapilandirilmis<SlaytCevabi>({
    ad: 'adimlara_bol',
    sistem: slaytIstemi(konular, sayfaSayisi),
    icerik: [{ type: 'text', text: 'Bu belgeyi adımlara böl.' }, pdf],
    sema: SLAYT_SEMA,
  });

  // Her konunun mevcut son adım sırası: yeni adımlar ondan sonra gelir.
  const sonSira: Record<string, number> = {};
  if (konular.length > 0) {
    const { data, error } = await db().from('adimlar').select('konu_id, sira').in('konu_id', konular.map((k) => k.id));
    if (error) throw error;
    for (const a of data ?? []) sonSira[a.konu_id] = Math.max(sonSira[a.konu_id] ?? 0, a.sira);
  }
  const { mevcut, yeni } = slaytAdimlari(veri, konular, sayfaSayisi, sonSira);

  // Yeni konular dersin en yakın sınavına bağlanır (öğrenci konu düzeltmede değiştirebilir).
  const ilkSinav = [...ders.sinavlar].sort((a, b) => a.tarih.localeCompare(b.tarih))[0]?.id ?? null;
  const enBuyukSira = konular.reduce((m, k) => Math.max(m, k.sira), 0);
  let yeniKonular: { id: string; ad: string }[] = [];
  if (yeni.size > 0) {
    const { data, error } = await db()
      .from('konular')
      .insert([...yeni.keys()].map((ad, i) => ({ ders_id: ders.id, ad, sira: enBuyukSira + i + 1, onem: 2, sinav_id: ilkSinav })))
      .select('id, ad');
    if (error) throw error;
    yeniKonular = data;
  }

  const satirlar = [
    ...[...mevcut].flatMap(([konuId, adimlar]) => adimlar.map((a) => ({ ...a, konu_id: konuId }))),
    ...yeniKonular.flatMap((k) => yeni.get(k.ad)!.map((a) => ({ ...a, konu_id: k.id }))),
  ].map((a) => ({ ...a, kullanici_id: ders.kullanici_id }));

  const { error } = await db().from('adimlar').insert(satirlar);
  if (error) {
    // Yarım iş kalmasın: bu yüklemede açılan boş konuları geri al.
    if (yeniKonular.length > 0) await db().from('konular').delete().in('id', yeniKonular.map((k) => k.id));
    throw error;
  }
  return satirlar.length;
}
