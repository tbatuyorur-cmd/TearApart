import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bitir, dagildiKarari } from './adim.ts';
import type { AdimDurumu } from './adim.ts';

const adim = (ek: Partial<AdimDurumu> = {}): AdimDurumu => ({
  durum: 'basladi', basladi_at: '2026-12-07T10:00:00Z', kullanici_tahmini_dk: 10, dagildi_sayisi: 0, ust_adim_id: null, ...ek,
});
const surprizYok = () => 0.99;

test('bitir: süre, isabet, puan ve bonuslar', () => {
  const s = bitir(adim({ dagildi_sayisi: 1 }), new Date('2026-12-07T10:12:00Z'), surprizYok);
  assert.ok('cevap' in s);
  assert.deepEqual(s.cevap, { gercek_dk: 12, puan: 10, bonus_puan: 5 + 3, tahmin_isabeti: 0.83 });
  assert.deepEqual(s.guncelleme, { durum: 'bitti', bitti_at: '2026-12-07T10:12:00.000Z', puan: 10, bonus_puan: 8 });
});

test('bitir: tahmin yoksa isabet null, bonus yok', () => {
  const s = bitir(adim({ kullanici_tahmini_dk: null }), new Date('2026-12-07T10:30:00Z'), surprizYok);
  assert.ok('cevap' in s);
  assert.deepEqual(s.cevap, { gercek_dk: 30, puan: 10, bonus_puan: 0, tahmin_isabeti: null });
});

test('bitir: başlamamış ya da bitmiş adım hata', () => {
  assert.deepEqual(bitir(adim({ durum: 'bekliyor', basladi_at: null }), new Date()), { hata: 'Önce adımı başlat.' });
  assert.deepEqual(bitir(adim({ durum: 'bitti' }), new Date()), { hata: 'Bu adım zaten bitmiş.' });
});

test('dağıldı: ilk kez küçült, sonra mola; küçük adımda hep mola', () => {
  assert.equal(dagildiKarari(adim()), 'kucult');
  assert.equal(dagildiKarari(adim({ durum: 'bekliyor', basladi_at: null })), 'kucult');
  assert.equal(dagildiKarari(adim({ dagildi_sayisi: 1 })), 'mola');
  assert.equal(dagildiKarari(adim({ ust_adim_id: 'x' })), 'mola');
  assert.deepEqual(dagildiKarari(adim({ durum: 'bitti' })), { hata: 'Bu adım zaten bitmiş.' });
});
