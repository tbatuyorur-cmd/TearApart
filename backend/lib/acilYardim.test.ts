import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AI_SEMA, guncelleme, oneriVarMi } from './acilYardim.ts';
import { dogrula } from './sema.ts';

const bos = { gunluk_dakika: null, uygun_gunler: null, haftalik_hedef_gun: null, bugun_hafif: null };

test('öneri satıra çevrilir: null alana dokunulmaz, günler tekil ve sıralı, bugün hafif = bugünün tarihi', () => {
  assert.equal(oneriVarMi(bos), false);
  assert.deepEqual(guncelleme(bos, '2026-12-06'), {});
  assert.deepEqual(guncelleme({ ...bos, gunluk_dakika: 30, uygun_gunler: [5, 1, 5], bugun_hafif: true }, '2026-12-06'), {
    gunluk_dakika: 30, uygun_gunler: [1, 5], dusuk_enerji_gun: '2026-12-06',
  });
  assert.deepEqual(guncelleme({ ...bos, bugun_hafif: false }, '2026-12-06'), { dusuk_enerji_gun: null });
});

test('AI şeması: aralık dışı ayar ve uzun not reddedilir', () => {
  const iyi = { mesaj: 'Anladım.', hizli_cevaplar: [], oneri: { ...bos, haftalik_hedef_gun: 3 }, notlar: null };
  assert.deepEqual(dogrula(iyi, AI_SEMA), []);
  assert.equal(dogrula({ ...iyi, oneri: { ...bos, haftalik_hedef_gun: 9 } }, AI_SEMA).length, 1);
  assert.equal(dogrula({ ...iyi, notlar: 'a'.repeat(601) }, AI_SEMA).length, 1);
});
