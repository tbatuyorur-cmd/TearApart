import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AI_SEMA, birlestir, bittiMi, EN_FAZLA_TUR, eksikAlanlar, SOHBET_SEMA } from './profilSohbet.ts';
import type { Mesaj, Profil } from './profilSohbet.ts';
import { dogrula } from './sema.ts';

const bos: Profil = { gunluk_dakika: null, uygun_gunler: null, verimli_saatler: null };

test('null güncelleme eski cevabı silmez; günler tekil ve sıralı, saatler sabit sırada', () => {
  const p1 = birlestir(bos, { gunluk_dakika: 45, uygun_gunler: [5, 1, 5], verimli_saatler: null });
  assert.deepEqual(p1, { gunluk_dakika: 45, uygun_gunler: [1, 5], verimli_saatler: null });
  const p2 = birlestir(p1, { gunluk_dakika: null, uygun_gunler: null, verimli_saatler: ['Gece (21-01)', 'Sabah (08-12)'] });
  assert.deepEqual(p2, { gunluk_dakika: 45, uygun_gunler: [1, 5], verimli_saatler: ['Sabah (08-12)', 'Gece (21-01)'] });
});

test('"fark etmez" ([]) cevap sayılır', () => {
  const p = { gunluk_dakika: 60, uygun_gunler: [1], verimli_saatler: [] };
  assert.deepEqual(eksikAlanlar(p), []);
  assert.equal(bittiMi(p, [{ rol: 'kullanici', metin: 'x' }]), true);
});

test('eksik alan varsa biter mi: yalnızca tur sınırında', () => {
  const tur = (n: number): Mesaj[] => Array.from({ length: n }, () => ({ rol: 'kullanici', metin: 'x' }));
  assert.equal(bittiMi(bos, tur(EN_FAZLA_TUR - 1)), false);
  assert.equal(bittiMi(bos, tur(EN_FAZLA_TUR)), true);
});

test('AI şeması: aralık dışı değer ve bilinmeyen saat reddedilir', () => {
  const iyi = { mesaj: 'Selam', hizli_cevaplar: ['30 dk'], guncellemeler: { ...bos, gunluk_dakika: 30 } };
  assert.deepEqual(dogrula(iyi, AI_SEMA), []);
  assert.equal(dogrula({ ...iyi, guncellemeler: { ...bos, gunluk_dakika: 900 } }, AI_SEMA).length, 1);
  assert.equal(dogrula({ ...iyi, guncellemeler: { ...bos, verimli_saatler: ['Öğlen'] } }, AI_SEMA).length, 1);
  assert.equal(dogrula({ ...iyi, guncellemeler: { gunluk_dakika: 30 } }, AI_SEMA).length, 2);
});

test('istek şeması: boş sohbet ve uzun mesaj reddedilir', () => {
  assert.deepEqual(dogrula({ mesajlar: [{ rol: 'kullanici', metin: 'merhaba' }], profil: bos }, SOHBET_SEMA), []);
  assert.equal(dogrula({ mesajlar: [], profil: bos }, SOHBET_SEMA).length, 1);
  assert.equal(dogrula({ mesajlar: [{ rol: 'kullanici', metin: 'a'.repeat(501) }], profil: bos }, SOHBET_SEMA).length, 1);
});
