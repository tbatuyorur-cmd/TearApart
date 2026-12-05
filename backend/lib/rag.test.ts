import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { AiHatasi } from './ai.ts';
import { BOYUT, gomme, kaynaklariSuz, parcala, sayfaMetinleri, vektorMetni } from './rag.ts';

test('her dolu sayfa bir parça, boş sayfa atlanır, sayfa numarası korunur', () => {
  assert.deepEqual(parcala(['  Giriş\n metni ', '   ', 'Üçüncü']), [
    { sayfa_bas: 1, sayfa_bit: 1, metin: 'Giriş metni' },
    { sayfa_bas: 3, sayfa_bit: 3, metin: 'Üçüncü' },
  ]);
});

test('uzun sayfa 1500 karakteri geçmeyen parçalara bölünür, metin kaybolmaz', () => {
  const sayfa = Array.from({ length: 300 }, (_, i) => `Cümle ${i} burada.`).join(' ');
  const p = parcala([sayfa]);
  assert.ok(p.length > 1);
  assert.ok(p.every((x) => x.metin.length <= 1500 && x.sayfa_bas === 1));
  assert.equal(p.map((x) => x.metin).join(' '), sayfa);
});

// belge.test.ts ile aynı dosya: yalnızca batu'nun bilgisayarında var, başka yerde atlanır.
const DERS_NOTU = '/Users/tarikbatuyorur/Documents/antigravity/yöneylem2/END3991_Yoneylem_Arastirmasi_II_Ag_Modelleri_Ders_Notu.pdf';

test('gerçek PDF sayfa sayfa okunur', { skip: !existsSync(DERS_NOTU) }, async () => {
  const sayfalar = await sayfaMetinleri(new Uint8Array(readFileSync(DERS_NOTU)));
  assert.equal(sayfalar.length, 19);
  const parcalar = parcala(sayfalar);
  assert.ok(parcalar.length >= 19 && parcalar.every((p) => p.sayfa_bas >= 1 && p.sayfa_bas <= 19));
});

const vektor = (x: number) => Array(BOYUT).fill(x);

test('embedding: sıra index ile korunur, 64lük partilere bölünür', async () => {
  process.env.OPENROUTER_API_KEY = 'test';
  const partiler: number[] = [];
  const getir = (async (_u: string, init: RequestInit) => {
    const { input } = JSON.parse(init.body as string);
    partiler.push(input.length);
    const data = input.map((m: string, i: number) => ({ index: i, embedding: vektor(Number(m)) })).reverse();
    return new Response(JSON.stringify({ data }));
  }) as typeof fetch;
  const metinler = Array.from({ length: 70 }, (_, i) => String(i));
  const v = await gomme(metinler, getir);
  assert.deepEqual(partiler, [64, 6]);
  assert.deepEqual(v.map((x) => x[0]), [...Array(70).keys()]);
});

test('embedding: yanlış boyut ya da hata AiHatasi olur', async () => {
  process.env.OPENROUTER_API_KEY = 'test';
  const kisa = (async () => new Response(JSON.stringify({ data: [{ index: 0, embedding: [1, 2] }] }))) as unknown as typeof fetch;
  await assert.rejects(gomme(['a'], kisa), AiHatasi);
  const hatali = (async () => new Response(JSON.stringify({ error: { message: 'yok' } }), { status: 400 })) as unknown as typeof fetch;
  await assert.rejects(gomme(['a'], hatali), AiHatasi);
});

test('kaynak sayfalar: yalnızca verilen parçaların sayfaları, tekrarsız ve sıralı', () => {
  const parcalar = [
    { sayfa_bas: 4, sayfa_bit: 4, metin: '' },
    { sayfa_bas: 2, sayfa_bit: 2, metin: '' },
  ];
  assert.deepEqual(kaynaklariSuz([4, 9, 2, 4], parcalar), [2, 4]);
});

test('vektör pgvector biçiminde yazılır', () => {
  assert.equal(vektorMetni([0.5, -1]), '[0.5,-1]');
});
