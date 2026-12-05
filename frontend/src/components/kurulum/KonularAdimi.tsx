"use client";

import { useState } from "react";
import type { Konu, Sinav } from "@/lib/tipler";
import { turAdi, type EklenenDers } from "./DerslerAdimi";
import { ALAN_SINIFI, AdimBasligi, AnaButon, HataKutusu, Secim } from "./ortak";

type Satir = Konu & { anahtar: string }; // anahtar: React listesi için, id'siz yeni konularda da var
const ONEM = [
  { d: 1, ad: "Az" },
  { d: 2, ad: "Orta" },
  { d: 3, ad: "Çok" },
] as const;

const anahtar = () => crypto.randomUUID();

// 5. adım: syllabus'tan çıkan konuları düzelt (ad, sıra, önem, sınav, sil, ekle). Her ders için
// bütün liste PUT /api/ders/:id/konular ile gider: id'li güncellenir, id'siz eklenir, listede olmayan silinir.
export function KonularAdimi({
  dersler,
  ilkKonular,
  kaydet,
}: {
  dersler: EklenenDers[];
  ilkKonular: Record<string, Konu[]>;
  kaydet: (listeler: Record<string, Konu[]>) => Promise<void>;
}) {
  const [listeler, setListeler] = useState<Record<string, Satir[]>>(() =>
    Object.fromEntries(
      Object.entries(ilkKonular).map(([id, l]) => [id, l.map((k) => ({ ...k, anahtar: anahtar() }))]),
    ),
  );
  const [hata, setHata] = useState<string>();
  const [mesgul, setMesgul] = useState(false);
  const konuluDersler = dersler.filter((d) => listeler[d.ders_id]);

  const guncelle = (dersId: string, f: (l: Satir[]) => Satir[]) => {
    setListeler((x) => ({ ...x, [dersId]: f(x[dersId]) }));
    setHata(undefined);
  };

  async function bitir(e: React.FormEvent) {
    e.preventDefault();
    if (mesgul) return;
    for (const d of konuluDersler) {
      const adlar = listeler[d.ders_id].map((k) => k.ad.trim().toLocaleLowerCase("tr"));
      if (adlar.some((a) => !a)) return setHata(`${d.ad}: adı boş kalan bir konu var.`);
      if (new Set(adlar).size !== adlar.length) return setHata(`${d.ad}: aynı konu iki kez yazılmış.`);
    }
    setMesgul(true);
    try {
      await kaydet(
        Object.fromEntries(
          konuluDersler.map((d) => [
            d.ders_id,
            listeler[d.ders_id].map((k, i) => ({ id: k.id, ad: k.ad.trim(), sira: i + 1, onem: k.onem, sinav_id: k.sinav_id })),
          ]),
        ),
      );
    } catch (h) {
      setHata((h as Error).message);
      setMesgul(false);
    }
  }

  return (
    <form onSubmit={bitir} noValidate className="flex flex-col gap-7">
      <AdimBasligi
        sira={5}
        baslik="Konuları kontrol et"
        aciklama="Yapay zekâ syllabus'tan bu konuları çıkardı. Yanlış olanı düzelt; son söz senin."
      />

      {konuluDersler.length === 0 && (
        <p className="rounded-kart bg-yesil-acik px-4 py-3">
          Syllabus eklemediğin için düzeltilecek konu yok. Sonra ekleyebilirsin.
        </p>
      )}

      {konuluDersler.map((d) => (
        <section key={d.ders_id} aria-labelledby={`konu-${d.ders_id}`} className="flex flex-col gap-3">
          <h2 id={`konu-${d.ders_id}`} className="text-lg font-bold">
            {d.ad}
          </h2>
          <ol className="flex flex-col gap-3">
            {listeler[d.ders_id].map((k, i, l) => (
              <KonuKarti
                key={k.anahtar}
                konu={k}
                sira={i + 1}
                sinavlar={d.sinavlar}
                ilk={i === 0}
                son={i === l.length - 1}
                degistir={(y) => guncelle(d.ders_id, (x) => x.map((z) => (z.anahtar === k.anahtar ? { ...z, ...y } : z)))}
                tasi={(yon) =>
                  guncelle(d.ders_id, (x) => {
                    const y = [...x];
                    [y[i], y[i + yon]] = [y[i + yon], y[i]];
                    return y;
                  })
                }
                sil={() => guncelle(d.ders_id, (x) => x.filter((z) => z.anahtar !== k.anahtar))}
              />
            ))}
          </ol>
          <button
            type="button"
            onClick={() =>
              guncelle(d.ders_id, (x) => [...x, { anahtar: anahtar(), ad: "", sira: x.length + 1, onem: 2, sinav_id: d.sinavlar[0]?.id ?? null }])
            }
            className="self-start text-sm font-bold text-yesil underline"
          >
            + Konu ekle
          </button>
        </section>
      ))}

      <HataKutusu mesaj={hata} />

      <AnaButon mesgul={mesgul} mesgulYazi="Planın kuruluyor…">
        Planımı kur
      </AnaButon>
    </form>
  );
}

function KonuKarti({
  konu,
  sira,
  sinavlar,
  ilk,
  son,
  degistir,
  tasi,
  sil,
}: {
  konu: Satir;
  sira: number;
  sinavlar: Sinav[];
  ilk: boolean;
  son: boolean;
  degistir: (k: Partial<Konu>) => void;
  tasi: (yon: -1 | 1) => void;
  sil: () => void;
}) {
  const ad = konu.ad || `${sira}. konu`;
  return (
    <li className="flex flex-col gap-3 rounded-kart border border-cizgi bg-yuzey p-3">
      <div className="flex items-center gap-2">
        <span className="w-5 shrink-0 text-center font-bold text-soluk">{sira}</span>
        <input
          aria-label={`${sira}. konunun adı`}
          value={konu.ad}
          maxLength={120}
          placeholder="Konu adı"
          onChange={(e) => degistir({ ad: e.target.value })}
          className={`${ALAN_SINIFI} min-w-0 flex-1`}
        />
        <button type="button" aria-label={`${ad} yukarı taşı`} onClick={() => tasi(-1)} disabled={ilk} className="px-1.5 text-lg text-soluk disabled:opacity-30">
          ↑
        </button>
        <button type="button" aria-label={`${ad} aşağı taşı`} onClick={() => tasi(1)} disabled={son} className="px-1.5 text-lg text-soluk disabled:opacity-30">
          ↓
        </button>
        <button type="button" aria-label={`${ad} sil`} onClick={sil} className="px-1.5 text-xl text-soluk">
          ×
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2 pl-7">
        <span className="text-sm text-soluk" id={`onem-${konu.anahtar}`}>
          Önem
        </span>
        <div role="group" aria-labelledby={`onem-${konu.anahtar}`} className="flex gap-1.5">
          {ONEM.map((o) => (
            <Secim key={o.d} secili={konu.onem === o.d} onClick={() => degistir({ onem: o.d })}>
              <span className="px-1.5 text-sm">{o.ad}</span>
            </Secim>
          ))}
        </div>
        {sinavlar.length > 0 && (
          <select
            aria-label={`${ad} hangi sınavda`}
            value={konu.sinav_id ?? ""}
            onChange={(e) => degistir({ sinav_id: e.target.value || null })}
            className={`${ALAN_SINIFI} py-2 text-sm`}
          >
            {sinavlar.map((s) => (
              <option key={s.id} value={s.id}>
                {turAdi(s.tur)}
              </option>
            ))}
            <option value="">Sınava bağlı değil</option>
          </select>
        )}
      </div>
    </li>
  );
}
