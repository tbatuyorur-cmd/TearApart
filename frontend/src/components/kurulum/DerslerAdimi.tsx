"use client";

import { useState } from "react";
import { gunAdi, yerelTarih } from "@/lib/tarih";
import type { Sinav, SinavTuru } from "@/lib/tipler";
import { ALAN_SINIFI, AdimBasligi, Alan, AnaButon, HataKutusu } from "./ortak";

export type EklenenDers = { ders_id: string; ad: string; sinavlar: Sinav[] };
type SinavSatiri = { tur: SinavTuru; tarih: string };

const TURLER: { kod: SinavTuru; ad: string }[] = [
  { kod: "vize", ad: "Vize" },
  { kod: "final", ad: "Final" },
  { kod: "quiz", ad: "Quiz" },
  { kod: "odev", ad: "Ödev" },
];
export const turAdi = (t: SinavTuru) => TURLER.find((x) => x.kod === t)?.ad ?? t;
const bosSinav = (): SinavSatiri => ({ tur: "vize", tarih: "" });

// 3. adım: ders adı + sınavları. Her ders ayrı POST /api/ders; birden fazla ders eklenebilir.
export function DerslerAdimi({
  dersler,
  dersEkle,
  devam,
}: {
  dersler: EklenenDers[];
  dersEkle: (ad: string, sinavlar: SinavSatiri[]) => Promise<void>;
  devam: () => void;
}) {
  const [ad, setAd] = useState("");
  const [sinavlar, setSinavlar] = useState<SinavSatiri[]>([bosSinav()]);
  const [hata, setHata] = useState<string>();
  const [adHata, setAdHata] = useState<string>();
  const [mesgul, setMesgul] = useState(false);
  const bugun = yerelTarih(new Date());

  const sinavDegistir = (i: number, s: Partial<SinavSatiri>) =>
    setSinavlar((l) => l.map((x, j) => (j === i ? { ...x, ...s } : x)));

  async function ekle(e: React.FormEvent) {
    e.preventDefault();
    if (mesgul) return;
    const isim = ad.trim();
    const dolu = sinavlar.filter((s) => s.tarih);
    setAdHata(isim ? undefined : "Dersin adını yaz.");
    if (!isim) return;
    if (dolu.length === 0) return setHata("En az bir sınavın tarihini gir; plan o tarihe göre kurulur.");
    setMesgul(true);
    setHata(undefined);
    try {
      await dersEkle(isim, dolu);
      setAd("");
      setSinavlar([bosSinav()]);
    } catch (h) {
      setHata((h as Error).message);
    }
    setMesgul(false);
  }

  return (
    <div className="flex flex-col gap-7">
      <AdimBasligi sira={3} baslik="Derslerin" aciklama="Sınavı yaklaşan dersleri ekle. Bir tane bile yeter." />

      {dersler.length > 0 && (
        <ul className="flex flex-col gap-2" aria-label="Eklenen dersler">
          {dersler.map((d) => (
            <li key={d.ders_id} className="rounded-kart border border-cizgi bg-yesil-acik px-4 py-3">
              <p className="font-bold">{d.ad}</p>
              <p className="text-sm text-soluk">
                {d.sinavlar.map((s) => `${turAdi(s.tur)} ${gunAdi(s.tarih, bugun)}`).join(" · ") || "Sınavlar kaydedildi"}
              </p>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={ekle} noValidate className="flex flex-col gap-5 rounded-kart border border-cizgi bg-yuzey p-4">
        <Alan
          id="ders-ad"
          etiket={dersler.length ? "Başka bir ders" : "Ders adı"}
          deger={ad}
          degisti={(v) => {
            setAd(v);
            setAdHata(undefined);
          }}
          hata={adHata}
          maxLength={80}
          placeholder="Mikroiktisat"
        />

        <fieldset className="flex flex-col gap-3">
          <legend className="font-bold">Sınavlar</legend>
          {sinavlar.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <select
                aria-label={`${i + 1}. sınavın türü`}
                value={s.tur}
                onChange={(e) => sinavDegistir(i, { tur: e.target.value as SinavTuru })}
                className={`${ALAN_SINIFI} w-28 shrink-0`}
              >
                {TURLER.map((t) => (
                  <option key={t.kod} value={t.kod}>
                    {t.ad}
                  </option>
                ))}
              </select>
              <input
                type="date"
                aria-label={`${i + 1}. sınavın tarihi`}
                value={s.tarih}
                min={bugun}
                onChange={(e) => {
                  sinavDegistir(i, { tarih: e.target.value });
                  setHata(undefined);
                }}
                className={`${ALAN_SINIFI} min-w-0 flex-1`}
              />
              {sinavlar.length > 1 && (
                <button
                  type="button"
                  aria-label={`${i + 1}. sınavı kaldır`}
                  onClick={() => setSinavlar((l) => l.filter((_, j) => j !== i))}
                  className="px-2 text-xl text-soluk"
                >
                  ×
                </button>
              )}
            </div>
          ))}
          {sinavlar.length < 10 && (
            <button
              type="button"
              onClick={() => setSinavlar((l) => [...l, { tur: "final", tarih: "" }])}
              className="self-start text-sm font-bold text-yesil underline"
            >
              + Sınav ekle
            </button>
          )}
        </fieldset>

        <HataKutusu mesaj={hata} />

        <button
          type="submit"
          aria-busy={mesgul}
          className="rounded-kart border-2 border-yesil py-3 font-bold text-yesil-koyu active:bg-yesil-acik"
        >
          {mesgul ? "Ekleniyor…" : "Dersi ekle"}
        </button>
      </form>

      {dersler.length > 0 && (
        <AnaButon type="button" onClick={devam}>
          Devam
        </AnaButon>
      )}
    </div>
  );
}
