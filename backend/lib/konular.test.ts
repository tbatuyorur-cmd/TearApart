import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KONULAR_SEMA, kirpilmis, konuListesiHatalari } from './konular.ts';
import { dogrula } from './sema.ts';

const K = 'de300000-0000-4000-8000-000000000001';
const S = '11111111-1111-4111-8111-111111111111';
const konu = (sira: number, ek = {}) => ({ ad: `Konu ${sira}`, sira, onem: 2, sinav_id: S, ...ek });

test('geçerli liste: id\'li ve id\'siz konular, sınavsız konu', () => {
  const govde = { kullanici_id: K, konular: [konu(1, { id: S }), konu(2), konu(3, { sinav_id: null })] };
  assert.deepEqual(dogrula(govde, KONULAR_SEMA), []);
  assert.deepEqual(konuListesiHatalari(govde.konular), []);
});

test('şema: boş liste, bozuk kimlik, önem aralığı, eksik alan', () => {
  assert.deepEqual(dogrula({ kullanici_id: K, konular: [] }, KONULAR_SEMA), ['$.konular: en az 1 öğe']);
  assert.deepEqual(dogrula({ kullanici_id: K, konular: [konu(1, { sinav_id: 'x' })] }, KONULAR_SEMA), ['$.konular[0].sinav_id: biçim hatalı']);
  assert.deepEqual(dogrula({ kullanici_id: K, konular: [konu(1, { onem: 4 })] }, KONULAR_SEMA), ['$.konular[0].onem: 4 > 3']);
  assert.deepEqual(dogrula({ konular: [{ ad: 'A', sira: 1, onem: 1 }] }, KONULAR_SEMA).sort(), [
    '$.konular[0].sinav_id: eksik', '$.kullanici_id: eksik',
  ]);
});

test('aynı konu ya da aynı sıra iki kez olamaz', () => {
  assert.deepEqual(konuListesiHatalari([konu(1, { id: S }), konu(2, { id: S })]), ['Aynı konu listede birden fazla kez var.']);
  assert.deepEqual(konuListesiHatalari([konu(1), konu(1)]), ['İki konunun sırası aynı olamaz.']);
});

test('konu adlarının boşlukları kırpılır', () => {
  assert.equal(kirpilmis([konu(1, { ad: '  Esneklik ' })])[0].ad, 'Esneklik');
});
