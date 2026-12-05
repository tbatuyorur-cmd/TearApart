import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  KUPALAR,
  kupalar,
  adimPuani, gercekDakika, haftalikHedef, hazirlikYuzdesi, quizPuani, rozetler, tahminIsabeti, tahminOzeti, verimliSaat,
} from './oyun.ts';
import type { BitenAdim } from './oyun.ts';

// Türkiye saati = UTC+3. 2026-12-07 pazartesi.
const biten = (trZaman: string, ek: Partial<BitenAdim> = {}): BitenAdim => ({
  bittiAt: new Date(trZaman + '+03:00').toISOString(), planlananGun: null, dagildiSayisi: 0, tahminIsabeti: null, ...ek,
});
const hep = () => 0.99; // sürpriz çıkmaz
const hic = () => 0; // sürpriz çıkar

test('gerçek süre dakikaya yuvarlanır, en az 1', () => {
  assert.equal(gercekDakika('2026-12-07T10:00:00Z', '2026-12-07T10:14:40Z'), 15);
  assert.equal(gercekDakika('2026-12-07T10:00:00Z', '2026-12-07T10:00:05Z'), 1);
});

test('tahmin isabeti: tam isabet 1, iki kat sapma 0, tahmin yoksa null', () => {
  assert.equal(tahminIsabeti(15, 15), 1);
  assert.equal(tahminIsabeti(10, 12), 0.83);
  assert.equal(tahminIsabeti(30, 15), 0);
  assert.equal(tahminIsabeti(60, 15), 0);
  assert.equal(tahminIsabeti(null, 15), null);
});

test('adım puanı: taban 10, bonuslar ayrı', () => {
  assert.deepEqual(adimPuani({ tahminIsabeti: 0.5, dagildiSayisi: 0 }, hep), { puan: 10, bonus_puan: 0, bonuslar: [] });
  assert.deepEqual(adimPuani({ tahminIsabeti: 0.83, dagildiSayisi: 2 }, hep), {
    puan: 10, bonus_puan: 8, bonuslar: [{ neden: 'tahmin', puan: 5 }, { neden: 'toparlanma', puan: 3 }],
  });
  assert.equal(adimPuani({ tahminIsabeti: null, dagildiSayisi: 0 }, hic).bonus_puan, 10);
  assert.equal(adimPuani({ tahminIsabeti: 0.8, dagildiSayisi: 0 }, hep).bonus_puan, 5); // eşik dahil
});

test('quiz puanı doğru başına 2', () => {
  assert.equal(quizPuani(0), 0);
  assert.equal(quizPuani(3), 6);
});

test('haftalık hedef: pazartesiden bugüne farklı gün sayısı', () => {
  const bitenler = [
    biten('2026-12-06T22:00:00'), // pazar: geçen hafta
    biten('2026-12-07T09:00:00'),
    biten('2026-12-07T21:00:00'), // aynı gün, bir kez sayılır
    biten('2026-12-09T00:30:00'), // UTC'de 8'i, Türkiye'de 9'u
    biten('2026-12-11T10:00:00'), // bugünden sonra (sayılmaz)
  ];
  assert.deepEqual(haftalikHedef(bitenler, '2026-12-10', 4), { tamam_gun: 2, hedef_gun: 4 });
  assert.deepEqual(haftalikHedef(bitenler, '2026-12-06', 4), { tamam_gun: 1, hedef_gun: 4 }); // pazar: önceki hafta
});

test('hazırlık yüzdesi', () => {
  const a = (durum: string) => ({ durum });
  assert.equal(hazirlikYuzdesi([], []), 0);
  assert.equal(hazirlikYuzdesi([a('bitti'), a('bekliyor'), a('opsiyonel')], []), 50); // quiz yok: yalnızca adım
  assert.equal(
    hazirlikYuzdesi([a('bitti'), a('bitti'), a('bekliyor'), a('bekliyor')], [{ dogruMu: true }, { dogruMu: false }]),
    50, // 0,7 × 0,5 + 0,3 × 0,5
  );
  assert.equal(hazirlikYuzdesi([a('bitti')], [{ dogruMu: true }]), 100);
});

test('tahmin özeti: son 10 ortalaması ve 5\'erli trend', () => {
  assert.deepEqual(tahminOzeti([]), { simdi: null, trend: [] });
  const isabetler = [0.5, 0.5, 0.5, 0.5, 0.5, 0.7, 0.7, 0.7, 0.7, 0.7, 0.9, 0.9];
  assert.deepEqual(tahminOzeti(isabetler), { simdi: 0.68, trend: [0.5, 0.7, 0.9] });
  assert.equal(tahminOzeti(new Array(40).fill(0.6)).trend.length, 6);
});

test('verimli saat: en çok adım bitirilen 2 saatlik dilim', () => {
  assert.equal(verimliSaat([biten('2026-12-07T10:00:00'), biten('2026-12-07T11:00:00')]), null);
  assert.equal(verimliSaat([
    biten('2026-12-07T10:10:00'), biten('2026-12-08T11:50:00'), biten('2026-12-08T20:00:00'),
  ]), '10:00-12:00');
  assert.equal(verimliSaat([
    biten('2026-12-07T23:00:00'), biten('2026-12-08T22:10:00'), biten('2026-12-08T09:00:00'),
  ]), '22:00-00:00');
});

test('rozetler: kazanılanlar ve yenilik', () => {
  assert.deepEqual(rozetler([]), []);
  const simdi = new Date('2026-12-10T12:00:00+03:00');
  const bitenler = [
    biten('2026-12-07T09:00:00', { tahminIsabeti: 0.9 }), // ilk adım, sabah kuşu
    biten('2026-12-08T14:00:00', { tahminIsabeti: 0.85, dagildiSayisi: 1 }),
    biten('2026-12-10T11:00:00', { tahminIsabeti: 0.8, planlananGun: '2026-12-09' }), // geri dönüş, 3'lü isabet
  ];
  assert.deepEqual(rozetler(bitenler, simdi), [
    { kod: 'ilk_adim', ad: 'İlk adım', yeni: false },
    { kod: 'dagildi_ama_bitirdi', ad: 'Dağıldı ama bitirdi', yeni: false },
    { kod: 'geri_donus', ad: 'Geri dönüş', yeni: true },
    { kod: 'sabah_kusu', ad: 'Sabah kuşu', yeni: false },
    { kod: 'tahmin_ustasi', ad: 'Tahmin ustası', yeni: true },
  ]);
});

test('tahmin ustası üst üste 3 isabet ister; sıra bitiş zamanına göre', () => {
  const kod = (b: BitenAdim[]) => rozetler(b).map((r) => r.kod);
  const iyi = (t: string) => biten(t, { tahminIsabeti: 0.9 });
  assert.ok(!kod([iyi('2026-12-07T12:00:00'), biten('2026-12-07T13:00:00', { tahminIsabeti: 0.2 }), iyi('2026-12-07T14:00:00'), iyi('2026-12-07T15:00:00')]).includes('tahmin_ustasi'));
  assert.ok(kod([iyi('2026-12-07T15:00:00'), iyi('2026-12-07T12:00:00'), iyi('2026-12-07T13:00:00')]).includes('tahmin_ustasi'));
});

test('kupalar: eşik geçilince kazanılır, eşikler artan sırada', () => {
  assert.deepEqual(kupalar(0).filter((k) => k.kazanildi), []);
  assert.deepEqual(kupalar(150).filter((k) => k.kazanildi).map((k) => k.kod), ['bronz', 'gumus']);
  assert.equal(kupalar(99_999).every((k) => k.kazanildi), true);
  assert.ok(KUPALAR.every((k, i) => i === 0 || k.esik > KUPALAR[i - 1].esik));
});
