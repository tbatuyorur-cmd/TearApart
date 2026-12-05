import { test } from 'node:test';
import assert from 'node:assert/strict';
import { govdeOku, guvenli } from './http.ts';
import { nesne, metin } from './sema.ts';

const SEMA = nesne({ ad: metin({ minLength: 1 }) });
const istek = (govde: string) => new Request('http://x/api/test', { method: 'POST', body: govde });

test('geçerli gövde veri olarak döner', async () => {
  assert.deepEqual(await govdeOku(istek('{"ad":"Ayşe"}'), SEMA), { veri: { ad: 'Ayşe' } });
});

test('JSON olmayan gövde 400 döner', async () => {
  const g = await govdeOku(istek('ad=Ayşe'), SEMA);
  assert.ok('yanit' in g);
  assert.equal(g.yanit.status, 400);
  assert.deepEqual(await g.yanit.json(), { hata: 'İstek gövdesi geçerli JSON değil.' });
});

test('şemaya uymayan gövde 400 ve ayrıntı döner', async () => {
  const g = await govdeOku(istek('{"ad":"","yas":3}'), SEMA);
  assert.ok('yanit' in g);
  assert.equal(g.yanit.status, 400);
  assert.deepEqual((await g.yanit.json()).ayrintilar.sort(), ['$.ad: en az 1 karakter', '$.yas: fazla alan']);
});

test('beklenmeyen hata ayrıntı sızdırmadan 500 olur', async (t) => {
  t.mock.method(console, 'error', () => {});
  const yanit = await guvenli(async () => { throw new Error('gizli veritabanı ayrıntısı'); })(istek('{}'), undefined);
  assert.equal(yanit.status, 500);
  assert.doesNotMatch(JSON.stringify(await yanit.json()), /gizli/);
});
