// OpenRouter'a yapılandırılmış (JSON şemalı) istek. Model testinin (docs/model-testi.md) dersleri:
// - strict şemayı her sağlayıcı uygulamıyor → cevap her zaman dogrula() ile kontrol edilir, bozuksa bir kez daha istenir.
// - Ana model (Ember) başarısız olursa yedek modelle (Haiku) denenir.
// - temperature gönderilmez: Haiku sağlayıcıları kabul etmiyor.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { dogrula } from './sema.ts';
import type { Sema } from './sema.ts';

export type AiIstegi = {
  ad: string; // şemanın adı, ör. syllabus_cikar
  sistem: string;
  icerik: unknown[]; // OpenRouter mesaj içeriği: metin ve dosya parçaları
  sema: Sema;
};

export class AiHatasi extends Error {}

type Getir = typeof fetch;

// Demo modu (#9): provada DEMO_KAYDET=true her başarılı AI cevabını dosyaya yazar; sahnede DEMO_MODE=true aynı istek
// (aynı çağrı adı, istem ve içerik; aynı PDF dahil) gelince cevabı dosyadan döndürür, internet gerekmez.
// Kayıt yoksa canlı AI'a gidilir ve günlüğe yazılır: provada eksik kalan adım görülür.
const KAYIT_KLASORU = () => process.env.DEMO_KLASORU || join(process.cwd(), 'demo-kayitlari');
export const demoAnahtari = (istek: AiIstegi) =>
  `${istek.ad}-${createHash('sha256').update(JSON.stringify([istek.ad, istek.sistem, istek.icerik])).digest('hex').slice(0, 16)}`;

export async function yapilandirilmis<T>(istek: AiIstegi, getir: Getir = fetch): Promise<{ veri: T; model: string }> {
  const dosya = () => join(KAYIT_KLASORU(), `${demoAnahtari(istek)}.json`);
  if (process.env.DEMO_MODE === 'true') {
    const kayit = await readFile(dosya(), 'utf8').then((m) => JSON.parse(m), () => null);
    if (kayit && dogrula(kayit.veri, istek.sema).length === 0) return kayit;
    console.warn(`[demo] kayıt yok, canlı AI'a gidiliyor: ${demoAnahtari(istek)}`);
  }
  const sonuc = await canliIstek<T>(istek, getir);
  if (process.env.DEMO_KAYDET === 'true') {
    await mkdir(KAYIT_KLASORU(), { recursive: true });
    await writeFile(dosya(), JSON.stringify(sonuc, null, 2));
  }
  return sonuc;
}

async function canliIstek<T>(istek: AiIstegi, getir: Getir): Promise<{ veri: T; model: string }> {
  const anahtar = process.env.OPENROUTER_API_KEY;
  if (!anahtar) throw new AiHatasi('OPENROUTER_API_KEY tanımlı değil.');
  const modeller = [process.env.ANA_MODEL, process.env.YEDEK_MODEL].filter((m): m is string => !!m);
  const sorunlar: string[] = [];

  for (const model of modeller) {
    for (let deneme = 1; deneme <= 2; deneme++) {
      let yanit: Response;
      try {
        yanit = await getir('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: { Authorization: `Bearer ${anahtar}`, 'Content-Type': 'application/json', 'X-Title': 'TearApart' },
          body: JSON.stringify({
            model,
            messages: [{ role: 'system', content: istek.sistem }, { role: 'user', content: istek.icerik }],
            response_format: { type: 'json_schema', json_schema: { name: istek.ad, strict: true, schema: istek.sema } },
            provider: { require_parameters: true },
          }),
          signal: AbortSignal.timeout(120_000),
        });
      } catch (e) {
        sorunlar.push(`${model}: bağlantı (${(e as Error).name})`);
        break; // bağlantı/zaman aşımı: aynı modeli tekrar deneme, yedeğe geç
      }
      const govde = await yanit.json().catch(() => ({}));
      if (!yanit.ok || govde.error) {
        sorunlar.push(`${model}: ${govde.error?.message ?? yanit.status}`);
        break;
      }
      try {
        const veri = JSON.parse(govde.choices?.[0]?.message?.content ?? '');
        const hatalar = dogrula(veri, istek.sema);
        if (hatalar.length === 0) return { veri: veri as T, model };
        sorunlar.push(`${model} deneme ${deneme}: şema (${hatalar.length} hata, ilki ${hatalar[0]})`);
      } catch {
        sorunlar.push(`${model} deneme ${deneme}: JSON değil`);
      }
    }
  }
  throw new AiHatasi(`${istek.ad} başarısız: ${sorunlar.join(' | ')}`);
}

// PDF'i OpenRouter mesaj parçasına çevirir (model PDF'i kendisi okur).
export const pdfParcasi = (dosyaAdi: string, bayt: Uint8Array) => ({
  type: 'file',
  file: { filename: dosyaAdi, file_data: `data:application/pdf;base64,${Buffer.from(bayt).toString('base64')}` },
});
