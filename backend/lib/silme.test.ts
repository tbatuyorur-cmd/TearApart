import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { SupabaseClient } from '@supabase/supabase-js';
import { kullaniciyiSil } from './silme.ts';

const K = 'de300000-0000-4000-8000-000000000001';

// Supabase istemcisinin kullandığımız kısmının sahtesi: depo + kullanicilar tablosu.
function sahte({ dosyaSayisi = 0, kullaniciVar = true, silmeHatasi = false } = {}) {
  let dosyalar = Array.from({ length: dosyaSayisi }, (_, i) => `${i}.pdf`);
  const kayit: string[] = [];
  const istemci = {
    storage: {
      from: (depo: string) => ({
        list: async (yol: string, { limit }: { limit: number }) => {
          kayit.push(`list ${depo}/${yol}`);
          return { data: [{ id: null, name: 'alt-klasor' }, ...dosyalar.slice(0, limit).map((name) => ({ id: name, name }))], error: null };
        },
        remove: async (yollar: string[]) => {
          kayit.push(`remove ${yollar.length}`);
          if (silmeHatasi) return { data: null, error: new Error('depo hatası') };
          dosyalar = dosyalar.filter((d) => !yollar.includes(`${K}/${d}`));
          return { data: [], error: null };
        },
      }),
    },
    from: (tablo: string) => ({
      delete: () => ({
        eq: (_: string, id: string) => ({
          select: async () => {
            kayit.push(`delete ${tablo} ${id}`);
            return { data: kullaniciVar ? [{ id }] : [], error: null };
          },
        }),
      }),
    }),
  };
  return { istemci: istemci as unknown as SupabaseClient, kayit };
}

test('PDF\'ler 100\'erli silinir, sonra kullanıcı silinir', async () => {
  const { istemci, kayit } = sahte({ dosyaSayisi: 230 });
  assert.equal(await kullaniciyiSil(istemci, K), true);
  assert.deepEqual(kayit, [
    `list belgeler/${K}`, 'remove 100',
    `list belgeler/${K}`, 'remove 100',
    `list belgeler/${K}`, 'remove 30',
    `list belgeler/${K}`, // yalnızca klasör kaldı: döngü biter
    `delete kullanicilar ${K}`,
  ]);
});

test('PDF\'i yoksa doğrudan kullanıcı silinir; kullanıcı yoksa false', async () => {
  const { istemci, kayit } = sahte({ kullaniciVar: false });
  assert.equal(await kullaniciyiSil(istemci, K), false);
  assert.deepEqual(kayit, [`list belgeler/${K}`, `delete kullanicilar ${K}`]);
});

test('PDF silinemezse veritabanına dokunulmaz', async () => {
  const { istemci, kayit } = sahte({ dosyaSayisi: 3, silmeHatasi: true });
  await assert.rejects(kullaniciyiSil(istemci, K), /depo hatası/);
  assert.ok(!kayit.some((k) => k.startsWith('delete')));
});
