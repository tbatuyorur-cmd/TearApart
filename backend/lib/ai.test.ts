import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { AiHatasi, yapilandirilmis } from './ai.ts';
import { nesne, tam } from './sema.ts';

const SEMA = nesne({ sayi: tam(1, 3) });
const ISTEK = { ad: 'deneme', sistem: 's', icerik: [], sema: SEMA };

beforeEach(() => {
  process.env.OPENROUTER_API_KEY = 'test';
  process.env.ANA_MODEL = 'ana';
  process.env.YEDEK_MODEL = 'yedek';
});

// Sırayla verilen cevapları döndüren sahte fetch; hangi modele gidildiğini kaydeder.
function sahteGetir(cevaplar: (object | 'kopuk')[]) {
  const modeller: string[] = [];
  const getir = (async (_url: string, init: RequestInit) => {
    modeller.push(JSON.parse(init.body as string).model);
    const c = cevaplar.shift();
    if (c === 'kopuk') throw new TypeError('fetch failed');
    return new Response(JSON.stringify(c), { status: 'error' in (c as object) ? 400 : 200 });
  }) as typeof fetch;
  return { getir, modeller };
}
const icerik = (x: unknown) => ({ choices: [{ message: { content: JSON.stringify(x) } }] });

test('geçerli cevap ana modelden döner', async () => {
  const { getir, modeller } = sahteGetir([icerik({ sayi: 2 })]);
  assert.deepEqual(await yapilandirilmis(ISTEK, getir), { veri: { sayi: 2 }, model: 'ana' });
  assert.deepEqual(modeller, ['ana']);
});

test('şemaya uymayan cevap bir kez daha istenir', async () => {
  const { getir, modeller } = sahteGetir([icerik({ sayi: 5 }), icerik({ sayi: 3 })]);
  assert.equal((await yapilandirilmis<{ sayi: number }>(ISTEK, getir)).veri.sayi, 3);
  assert.deepEqual(modeller, ['ana', 'ana']);
});

test('ana model iki kez bozuk cevap verirse yedeğe geçilir', async () => {
  const { getir, modeller } = sahteGetir([icerik({ sayi: 9 }), { choices: [{ message: { content: 'düz yazı' } }] }, icerik({ sayi: 1 })]);
  assert.deepEqual(await yapilandirilmis(ISTEK, getir), { veri: { sayi: 1 }, model: 'yedek' });
  assert.deepEqual(modeller, ['ana', 'ana', 'yedek']);
});

test('sağlayıcı hatası ya da kopuk bağlantıda doğrudan yedeğe geçilir', async () => {
  const a = sahteGetir([{ error: { message: 'No endpoints found' } }, icerik({ sayi: 1 })]);
  assert.equal((await yapilandirilmis(ISTEK, a.getir)).model, 'yedek');
  assert.deepEqual(a.modeller, ['ana', 'yedek']);
  const b = sahteGetir(['kopuk', icerik({ sayi: 1 })]);
  assert.equal((await yapilandirilmis(ISTEK, b.getir)).model, 'yedek');
});

test('hepsi başarısızsa nedenleriyle AiHatasi', async () => {
  const { getir } = sahteGetir([{ error: { message: 'kota' } }, 'kopuk']);
  await assert.rejects(yapilandirilmis(ISTEK, getir), (e: Error) => e instanceof AiHatasi && /ana: kota/.test(e.message) && /yedek: bağlantı/.test(e.message));
});

test('anahtar yoksa istek atılmaz', async () => {
  delete process.env.OPENROUTER_API_KEY;
  const { getir, modeller } = sahteGetir([]);
  await assert.rejects(yapilandirilmis(ISTEK, getir), AiHatasi);
  assert.deepEqual(modeller, []);
});

test('demo: provada kaydedilen cevap sahnede ağsız döner, kayıt yoksa canlıya gidilir', async () => {
  const { mkdtemp, rm } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const klasor = await mkdtemp(join(tmpdir(), 'demo-'));
  process.env.DEMO_KLASORU = klasor;
  try {
    process.env.DEMO_KAYDET = 'true';
    const prova = sahteGetir([icerik({ sayi: 2 })]);
    await yapilandirilmis(ISTEK, prova.getir);
    delete process.env.DEMO_KAYDET;

    process.env.DEMO_MODE = 'true';
    const sahne = sahteGetir(['kopuk']); // ağ yok
    assert.deepEqual(await yapilandirilmis(ISTEK, sahne.getir), { veri: { sayi: 2 }, model: 'ana' });
    assert.deepEqual(sahne.modeller, []);

    const baska = sahteGetir([icerik({ sayi: 3 })]);
    assert.equal((await yapilandirilmis<{ sayi: number }>({ ...ISTEK, sistem: 'farklı' }, baska.getir)).veri.sayi, 3);
    assert.deepEqual(baska.modeller, ['ana']);
  } finally {
    delete process.env.DEMO_MODE;
    delete process.env.DEMO_KLASORU;
    await rm(klasor, { recursive: true });
  }
});
