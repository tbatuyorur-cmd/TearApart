import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dogrula, nesne, dizi, metin, tam, UUID, TARIH } from './sema.ts';

const ADIM = {
  type: 'object',
  properties: {
    metin: { type: 'string' },
    dk: { type: 'integer', minimum: 5, maximum: 20 },
    tur: { type: 'string', enum: ['oku', 'tekrar'] },
    tarih: { type: ['string', 'null'] },
  },
  required: ['metin', 'dk', 'tur', 'tarih'],
  additionalProperties: false,
};
const LISTE = { type: 'object', properties: { adimlar: { type: 'array', items: ADIM } }, required: ['adimlar'] };

test('uygun veri hatasız geçer', () => {
  assert.deepEqual(dogrula({ adimlar: [{ metin: 'Oku', dk: 15, tur: 'oku', tarih: null }] }, LISTE), []);
});

test('hatalar yoluyla raporlanır', () => {
  const h = dogrula({ adimlar: [{ metin: 3, dk: 30, tur: 'calis', fazla: 1 }] }, LISTE);
  assert.deepEqual(h.sort(), [
    '$.adimlar[0].dk: 30 > 20',
    '$.adimlar[0].fazla: fazla alan',
    '$.adimlar[0].metin: string bekleniyordu, integer geldi',
    '$.adimlar[0].tarih: eksik',
    '$.adimlar[0].tur: izinli değer değil (calis)',
  ]);
});

test('integer yerine ondalık ve dizi yerine nesne yakalanır', () => {
  assert.deepEqual(dogrula({ adimlar: {} }, LISTE), ['$.adimlar: array bekleniyordu, object geldi']);
  assert.deepEqual(dogrula(7.5, { type: 'integer' }), ['$: integer bekleniyordu, number geldi']);
  assert.deepEqual(dogrula(7, { type: 'number' }), []);
});

test('metin uzunluğu, biçim ve gerçek tarih kontrol edilir', () => {
  const S = nesne({ ad: metin({ minLength: 1, maxLength: 5 }), id: UUID, gun: TARIH });
  assert.deepEqual(dogrula({ ad: 'Ali', id: '41ba9ca1-47b9-414f-93bc-d92148f72816', gun: '2026-12-17' }, S), []);
  assert.deepEqual(dogrula({ ad: '   ', id: 'x', gun: '2026-02-30' }, S).sort(), [
    '$.ad: en az 1 karakter',
    '$.gun: YYYY-AA-GG biçiminde geçerli bir tarih değil',
    '$.id: biçim hatalı',
  ]);
  assert.deepEqual(dogrula({ ad: 'Çiğdemş', id: '41ba9ca1-47b9-414f-93bc-d92148f72816', gun: '17.12.2026' }, S).sort(), [
    '$.ad: en fazla 5 karakter',
    '$.gun: YYYY-AA-GG biçiminde geçerli bir tarih değil',
  ]);
});

test('dizi öğe sayısı ve isteğe bağlı alanlar', () => {
  const S = nesne({ gunler: dizi(tam(1, 7), { minItems: 1, maxItems: 7 }), not: metin() }, ['gunler']);
  assert.deepEqual(dogrula({ gunler: [1, 5] }, S), []);
  assert.deepEqual(dogrula({ gunler: [] }, S), ['$.gunler: en az 1 öğe']);
  assert.deepEqual(dogrula({ gunler: [8] }, S), ['$.gunler[0]: 8 > 7']);
});

test('geçersiz ay ve gün hata fırlatmadan reddedilir', () => {
  for (const t of ['2026-13-01', '2026-00-10', '2026-12-00', '2026-12-32']) {
    assert.deepEqual(dogrula(t, TARIH), ['$: YYYY-AA-GG biçiminde geçerli bir tarih değil'], t);
  }
});
