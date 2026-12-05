import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planiHesapla, takvimCevabi } from './plan.ts';
import type { BekleyenAdim, PlanVerisi } from './plan.ts';

// 2026-12-07 pazartesi. Günde 60 dk → %80 = 48 dk.
const adim = (id: string, sira: number, ek: Partial<BekleyenAdim> = {}): BekleyenAdim => ({
  id, ders: 'Mikroiktisat', konu: 'Esneklik', metin: `Adım ${id}`, tur: 'oku', ai_tahmini_dk: 15, sayfalar: '1-8',
  sinav_id: 'vize', sira, durum: 'bekliyor', planlanan_gun: null, ...ek,
});
const veri = (bekleyenler: BekleyenAdim[], ek: Partial<PlanVerisi> = {}): PlanVerisi => ({
  kullanici: { gunluk_dakika: 60, uygun_gunler: [1, 2, 3, 4, 5, 6, 7] },
  sinavlar: [
    { id: 'eski', ders: 'Mikroiktisat', tur: 'quiz', tarih: '2026-12-01' },
    { id: 'vize', ders: 'Mikroiktisat', tur: 'vize', tarih: '2026-12-10' },
  ],
  bekleyenler,
  bitenler: [],
  ...ek,
});

test('takvim: günlere yerleşir, sırayla döner; geçmiş sınav ve sığmayan adım görünmez', () => {
  // Normal adımlar en geç 8'inde biter: 7'si 3 adım, 8'i 3 adım; 7. adım sığmaz.
  const bekleyenler = [7, 1, 2, 3, 4, 5, 6].map((i) => adim(`a${i}`, 1000 + i));
  const cevap = takvimCevabi(planiHesapla(veri(bekleyenler), '2026-12-07'));
  assert.equal(cevap.bugun, '2026-12-07');
  assert.deepEqual(cevap.sinavlar, [{ ders: 'Mikroiktisat', tur: 'vize', tarih: '2026-12-10' }]);
  assert.deepEqual(cevap.adimlar.map((a) => `${a.id}@${a.planlanan_gun.slice(8)}`), ['a1@07', 'a2@07', 'a3@07', 'a4@08', 'a5@08', 'a6@08']);
  assert.deepEqual(Object.keys(cevap.adimlar[0]).sort(), ['ai_tahmini_dk', 'ders', 'id', 'metin', 'planlanan_gun']);
});

test('küçültülmüş adım ana adımın önüne geçer', () => {
  const bekleyenler = [adim('ana', 1001, { durum: 'basladi' }), adim('kucuk', 1000.5, { ai_tahmini_dk: 5 }), adim('sonraki', 1002)];
  const cevap = takvimCevabi(planiHesapla(veri(bekleyenler), '2026-12-07'));
  assert.deepEqual(cevap.adimlar.map((a) => a.id), ['kucuk', 'ana', 'sonraki']);
});

test('kişisel katsayı son bitenlerden hesaplanır ve planı etkiler', () => {
  const yavas = Array.from({ length: 3 }, () => ({ aiTahminiDk: 15, gercekDk: 30 })); // katsayı 2 → adım 30 dk
  const plan = planiHesapla(veri([adim('a', 1001), adim('b', 1002)], { bitenler: yavas }), '2026-12-07');
  assert.deepEqual(plan.yerlesim, { a: '2026-12-07', b: '2026-12-08' });
});

test('dünden kalan adım kaçırılan gün olarak işaretlenir', () => {
  const plan = planiHesapla(veri([adim('a', 1001, { planlanan_gun: '2026-12-06' })]), '2026-12-07');
  assert.equal(plan.kacirilanVar, true);
  assert.equal(plan.yerlesim.a, '2026-12-07');
});
