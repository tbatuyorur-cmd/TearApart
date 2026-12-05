// Çalıştırma: node --test backend/lib/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planla, kisiselKatsayi } from './planlayici.ts';
import type { Adim, Ayarlar } from './planlayici.ts';

// 2026-12-07 pazartesi.
const HAFTA_ICI = [1, 2, 3, 4, 5];
const ayar = (degisen: Partial<Ayarlar> = {}): Ayarlar => ({
  bugun: '2026-12-07',
  gunlukDakika: 60, // %80 doluluk → günde 48 dk
  uygunGunler: [1, 2, 3, 4, 5, 6, 7],
  katsayi: 1,
  ...degisen,
});
const adim = (id: string, sira: number, dk = 15, degisen: Partial<Adim> = {}): Adim => ({
  id, sinavId: 'vize', sira, aiTahminiDk: dk, tur: 'oku', durum: 'bekliyor', ...degisen,
});
const vize = [{ id: 'vize', tarih: '2026-12-17' }];

test('sığan adımlar bugüne konur', () => {
  const s = planla([adim('a', 1), adim('b', 2), adim('c', 3)], vize, ayar());
  assert.deepEqual(s.yerlesim, { a: '2026-12-07', b: '2026-12-07', c: '2026-12-07' });
  assert.deepEqual(s.sigmayan, []);
  assert.equal(s.kacirilanVar, false);
});

test('kapasite dolunca ertesi güne taşar, syllabus sırası korunur', () => {
  const s = planla([adim('e', 5), adim('a', 1), adim('d', 4), adim('b', 2), adim('c', 3)], vize, ayar());
  assert.deepEqual(s.yerlesim, {
    a: '2026-12-07', b: '2026-12-07', c: '2026-12-07', d: '2026-12-08', e: '2026-12-08',
  });
});

test('günde en fazla 4 adım', () => {
  const adimlar = ['a', 'b', 'c', 'd', 'e', 'f'].map((id, i) => adim(id, i, 10));
  const s = planla(adimlar, vize, ayar({ gunlukDakika: 300 }));
  assert.equal(Object.values(s.yerlesim).filter((g) => g === '2026-12-07').length, 4);
  assert.equal(s.yerlesim.e, '2026-12-08');
});

test('müsait olmayan günler atlanır', () => {
  const s = planla([adim('a', 1)], vize, ayar({ bugun: '2026-12-05', uygunGunler: HAFTA_ICI }));
  assert.equal(s.yerlesim.a, '2026-12-07'); // cumartesi ve pazar atlandı
});

test('kişisel katsayı süreyi uzatır', () => {
  const s = planla([adim('a', 1), adim('b', 2)], vize, ayar({ katsayi: 2 })); // 30 + 30 > 48
  assert.deepEqual(s.yerlesim, { a: '2026-12-07', b: '2026-12-08' });
});

test('kapasiteden büyük adım boş bir güne tek başına konur', () => {
  const s = planla([adim('a', 1, 30), adim('b', 2)], vize, ayar({ gunlukDakika: 20 }));
  assert.deepEqual(s.yerlesim, { a: '2026-12-07', b: '2026-12-08' });
  assert.deepEqual(s.sigmayan, []);
});

test('normal adımlar sınavdan 2 gün önceye, tekrar adımı sınav öncesi güne kadar', () => {
  const sinav = [{ id: 'vize', tarih: '2026-12-10' }];
  const adimlar = [adim('t', 99, 15, { tur: 'tekrar' }), adim('a', 1), adim('b', 2), adim('c', 3), adim('d', 4)];
  const s = planla(adimlar, sinav, ayar({ gunlukDakika: 20 })); // günde 1 adım
  assert.deepEqual(s.yerlesim, { a: '2026-12-07', b: '2026-12-08', t: '2026-12-09' });
  assert.deepEqual(s.sigmayan, ['c', 'd']);
});

test('tekrar adımı erkenden konmaz', () => {
  const s = planla([adim('a', 1), adim('t', 99, 15, { tur: 'tekrar' })], vize, ayar());
  assert.equal(s.yerlesim.a, '2026-12-07');
  assert.equal(s.yerlesim.t, '2026-12-14'); // sınav 17'si; en erken 3 gün önce
});

test('sınavı yakın olan dersin adımları önce gelir', () => {
  const sinavlar = [{ id: 'istatistik', tarih: '2026-12-21' }, { id: 'vize', tarih: '2026-12-17' }];
  const adimlar = [
    adim('i1', 1, 30, { sinavId: 'istatistik' }),
    adim('m1', 1, 30),
  ];
  const s = planla(adimlar, sinavlar, ayar());
  assert.deepEqual(s.yerlesim, { m1: '2026-12-07', i1: '2026-12-08' });
});

test('kaçırılan gün fark edilir ve plan bugünden yeniden kurulur', () => {
  const s = planla([adim('a', 1, 15, { planlananGun: '2026-12-06' })], vize, ayar());
  assert.equal(s.kacirilanVar, true);
  assert.equal(s.yerlesim.a, '2026-12-07');
});

test('biten ve opsiyonel adımlar plana girmez', () => {
  const adimlar = [
    adim('a', 1, 15, { durum: 'bitti', planlananGun: '2026-12-01' }),
    adim('b', 2, 15, { durum: 'opsiyonel' }),
    adim('c', 3, 15, { durum: 'basladi' }),
  ];
  const s = planla(adimlar, vize, ayar());
  assert.deepEqual(s.yerlesim, { c: '2026-12-07' });
  assert.equal(s.kacirilanVar, false);
});

test('geçmiş sınavın adımları sığmayan olur', () => {
  const s = planla([adim('a', 1)], [{ id: 'vize', tarih: '2026-12-01' }], ayar());
  assert.deepEqual(s.yerlesim, {});
  assert.deepEqual(s.sigmayan, ['a']);
});

test('bilinmeyen sınav hata verir', () => {
  assert.throws(() => planla([adim('a', 1, 15, { sinavId: 'yok' })], vize, ayar()), /yok/);
});

test('kişisel katsayı: son 10 adımın medyanı, 0,5 ile 3 arası', () => {
  const b = (ai: number, gercek: number) => ({ aiTahminiDk: ai, gercekDk: gercek });
  assert.equal(kisiselKatsayi([b(10, 20), b(10, 20)]), 1); // 3'ten az veri
  assert.equal(kisiselKatsayi([b(10, 10), b(10, 30), b(10, 20)]), 2);
  assert.equal(kisiselKatsayi([b(10, 10), b(10, 20), b(10, 30), b(10, 40)]), 2.5);
  assert.equal(kisiselKatsayi([b(10, 100), b(10, 100), b(10, 100)]), 3);
  assert.equal(kisiselKatsayi([b(10, 1), b(10, 1), b(10, 1)]), 0.5);
  const eski = Array.from({ length: 5 }, () => b(10, 100));
  const yeni = Array.from({ length: 10 }, () => b(10, 15));
  assert.equal(kisiselKatsayi([...eski, ...yeni]), 1.5);
});

test('düşük enerji: bugün yarı kapasite ve en fazla 2 adım, kalanlar sonraki günlere; yarın normal', () => {
  const s = planla([adim('a', 1), adim('b', 2), adim('c', 3), adim('d', 4)], vize, ayar({ dusukEnerji: true }));
  assert.deepEqual(s.yerlesim, { a: '2026-12-07', b: '2026-12-08', c: '2026-12-08', d: '2026-12-08' }); // 24 dk; yarın 48
  const genis = planla(['a', 'b', 'c'].map((id, i) => adim(id, i, 10)), vize, ayar({ gunlukDakika: 300, dusukEnerji: true }));
  assert.equal(Object.values(genis.yerlesim).filter((g) => g === '2026-12-07').length, 2);
});
