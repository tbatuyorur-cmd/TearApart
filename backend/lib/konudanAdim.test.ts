import { test } from 'node:test';
import assert from 'node:assert/strict';
import { konudanAdimIstemi, konudanAdimlar } from './konudanAdim.ts';

const adim = (metin: string) => ({ metin: ` ${metin} `, tur: 'oku', ai_tahmini_dk: 15, zorluk: 2 });

test('adımlar konu numarasıyla kimliğe bağlanır, sıra 1den başlar, sayfa yok', () => {
  const s = konudanAdimlar(
    { konular: [{ konu_no: 2, adimlar: [adim('b1'), adim('b2')] }, { konu_no: 1, adimlar: [adim('a1')] }] },
    [{ id: 'A' }, { id: 'B' }],
  );
  assert.deepEqual(s.get('B')!.map((a) => [a.metin, a.sira, a.sayfalar]), [['b1', 1, null], ['b2', 2, null]]);
  assert.deepEqual(s.get('A')!.map((a) => a.sira), [1]);
});

test('listede olmayan numara atılır, aynı konu iki kez gelirse birleşir', () => {
  const s = konudanAdimlar(
    { konular: [{ konu_no: 1, adimlar: [adim('x')] }, { konu_no: 9, adimlar: [adim('yok')] }, { konu_no: 1, adimlar: [adim('y')] }] },
    [{ id: 'A' }],
  );
  assert.deepEqual([...s.keys()], ['A']);
  assert.deepEqual(s.get('A')!.map((a) => [a.metin, a.sira]), [['x', 1], ['y', 2]]);
});

test('istem konuları numaralı ve etiket içinde verir', () => {
  const i = konudanAdimIstemi('Mikroiktisat', [{ ad: 'Talep' }, { ad: 'Arz' }]);
  assert.match(i, /1: <konu>Talep<\/konu>\n2: <konu>Arz<\/konu>/);
  assert.match(i, /<ders>Mikroiktisat<\/ders>/);
});
