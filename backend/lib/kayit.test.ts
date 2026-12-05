import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KAYIT_SEMA, kayitSatiri } from './kayit.ts';
import { dogrula } from './sema.ts';

const temel = { ad: 'Ayşe Yılmaz', eposta: 'ayse@ornek.edu.tr', riza_surumu: 'v1' };

test('isim, e-posta ve rıza yeterli', () => {
  assert.deepEqual(dogrula(temel, KAYIT_SEMA), []);
});

test('isim ve e-posta zorunlu; takma_ad artık kabul edilmez', () => {
  assert.deepEqual(dogrula({ takma_ad: 'Ayşe', riza_surumu: 'v1' }, KAYIT_SEMA).sort(), [
    '$.ad: eksik', '$.eposta: eksik', '$.takma_ad: fazla alan',
  ]);
});

test('e-posta biçimi', () => {
  for (const e of ['ayse', 'ayse@', '@ornek.com', 'ayse@ornek', 'ay se@ornek.com', 'a@b@c.com']) {
    assert.deepEqual(dogrula({ ...temel, eposta: e }, KAYIT_SEMA), ['$.eposta: biçim hatalı'], e);
  }
  assert.deepEqual(dogrula({ ...temel, eposta: 'Ayse.Yilmaz+tear@std.yildiz.edu.tr' }, KAYIT_SEMA), []);
});

test('satır: boşluk kırpılır, e-posta küçük harfe, günler tekil ve sıralı', () => {
  assert.deepEqual(kayitSatiri({ ...temel, ad: '  Ayşe ', eposta: ' Ayse@Ornek.EDU.tr ', uygun_gunler: [5, 1, 5, 3] }), {
    ad: 'Ayşe', eposta: 'ayse@ornek.edu.tr', riza_surumu: 'v1', uygun_gunler: [1, 3, 5],
  });
});

test('e-postanın başında/sonunda boşluk kabul edilir ve kırpılır', () => {
  const govde = { ...temel, eposta: '  Ayse@Ornek.EDU.tr \t' };
  assert.deepEqual(dogrula(govde, KAYIT_SEMA), []);
  assert.equal(kayitSatiri(govde).eposta, 'ayse@ornek.edu.tr');
});
