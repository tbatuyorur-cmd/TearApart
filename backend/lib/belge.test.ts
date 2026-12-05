import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { pdfSayfaSayisi, slaytAdimlari, slaytIstemi, SLAYT_SEMA, SYLLABUS_SEMA, syllabusKonulari } from './belge.ts';
import { dogrula } from './sema.ts';

const SINAVLAR = [
  { id: 'final', tur: 'final', tarih: '2027-01-15' },
  { id: 'vize2', tur: 'vize', tarih: '2026-12-20' },
  { id: 'vize1', tur: 'vize', tarih: '2026-12-10' },
];

test('syllabus: haftaya göre sıra, sınav türü en erken o tür sınava bağlanır, tekrar eden konu tek', () => {
  const ai = {
    konular: [
      { ad: 'Dinamik programlama', hafta: 13, onem: 2, sinav: 'final' },
      { ad: ' Dijkstra ', hafta: 3, onem: 3, sinav: 'vize' },
      { ad: 'Dijkstra', hafta: 4, onem: 3, sinav: 'vize' },
      { ad: 'Proje planlama', hafta: 9, onem: 3, sinav: 'quiz' }, // dersin quiz'i yok
      { ad: 'Ağlara giriş', hafta: 2, onem: 1, sinav: 'yok' },
    ],
    sinavlar: [],
  };
  assert.deepEqual(syllabusKonulari(ai, SINAVLAR), [
    { ad: 'Ağlara giriş', sira: 1, onem: 1, sinav_id: null },
    { ad: 'Dijkstra', sira: 2, onem: 3, sinav_id: 'vize1' },
    { ad: 'Proje planlama', sira: 3, onem: 3, sinav_id: null },
    { ad: 'Dinamik programlama', sira: 4, onem: 2, sinav_id: 'final' },
  ]);
});

test('şemalar: model testindeki Haiku hatası (zorluk 4) yakalanır', () => {
  const adim = { metin: 'Sayfa 1-2\'yi oku', tur: 'oku', ai_tahmini_dk: 15, zorluk: 4, sayfa_bas: 1, sayfa_bit: 2 };
  assert.deepEqual(dogrula({ bolumler: [{ konu_no: 1, konu_adi: '', adimlar: [adim] }] }, SLAYT_SEMA), ['$.bolumler[0].adimlar[0].zorluk: 4 > 3']);
  assert.deepEqual(dogrula({ konular: [{ ad: 'A', hafta: 2, onem: 3, sinav: 'vize' }], sinavlar: [{ tur: 'final', tarih: null, kapsam: 'final haftası' }] }, SYLLABUS_SEMA), []);
});

const adim = (bas: number, bit: number, metin = 'Oku ve yaz') => ({ metin, tur: 'oku', ai_tahmini_dk: 15, zorluk: 2, sayfa_bas: bas, sayfa_bit: bit });

test('slayt: mevcut konuya bağlanan, yeni konu, sayfa sınırı ve sıra devamı', () => {
  const konular = [{ id: 'k1', ad: 'Dijkstra' }, { id: 'k2', ad: 'Akış' }];
  const ai = {
    bolumler: [
      { konu_no: 1, konu_adi: '', adimlar: [adim(3, 5), adim(25, 21)] }, // 25-21: ters ve sınır dışı
      { konu_no: 0, konu_adi: 'Sınav tuzakları', adimlar: [adim(18, 18)] },
      { konu_no: 7, konu_adi: 'Sınav tuzakları', adimlar: [adim(19, 19)] }, // olmayan konu no → ada göre yeni konu
      { konu_no: 1, konu_adi: '', adimlar: [adim(6, 7)] },
    ],
  };
  const { mevcut, yeni } = slaytAdimlari(ai, konular, 19, { k1: 4 });
  assert.deepEqual(mevcut.get('k1')!.map((a) => `${a.sira}:${a.sayfalar}`), ['5:3-5', '6:19', '7:6-7']);
  assert.equal(mevcut.has('k2'), false);
  assert.deepEqual([...yeni.keys()], ['Sınav tuzakları']);
  assert.deepEqual(yeni.get('Sınav tuzakları')!.map((a) => `${a.sira}:${a.sayfalar}`), ['1:18', '2:19']);
});

test('slayt istemi: konu listesi ve sayfa sayısı istemde', () => {
  assert.match(slaytIstemi([{ ad: 'Dijkstra' }], 19), /1: Dijkstra[\s\S]*PDF 19 sayfa[\s\S]*1-19/);
  assert.match(slaytIstemi([], 5), /henüz konu listesi yok/);
});

const DERS_NOTU = '/Users/tarikbatuyorur/Documents/antigravity/yöneylem2/END3991_Yoneylem_Arastirmasi_II_Ag_Modelleri_Ders_Notu.pdf';

test('PDF okuma: bozuk dosya 400; gerçek ders notu varsa sayfa sayısı', async () => {
  await assert.rejects(pdfSayfaSayisi(new TextEncoder().encode('pdf değil')), (e: Error & { durum?: number }) => e.durum === 400);
  if (existsSync(DERS_NOTU)) assert.equal(await pdfSayfaSayisi(new Uint8Array(readFileSync(DERS_NOTU))), 19);
});
