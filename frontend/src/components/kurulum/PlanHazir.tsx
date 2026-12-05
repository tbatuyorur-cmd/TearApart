import { BossCizim } from "@/components/Defter";
import { gunFarki, yerelTarih } from "@/lib/tarih";
import type { EklenenDers } from "./DerslerAdimi";
import { AnaButon } from "./ortak";

const SINAV_ADI: Record<string, string> = { vize: "vizesi", final: "finali", quiz: "quizi", odev: "ödevi" };

// Kurulumun son anı: plan hazır, bosslar sırada. Tek eylem: ilk vuruşa başla.
export function PlanHazir({ dersler, adimSayisi, basla }: { dersler: EklenenDers[]; adimSayisi: number; basla: () => void }) {
  const bugun = yerelTarih(new Date());
  const bosslar = dersler
    .flatMap((d) => d.sinavlar.map((s) => ({ ders: d.ad, tur: s.tur, kalan: gunFarki(bugun, s.tarih) })))
    .filter((b) => b.kalan >= 0)
    .sort((a, b) => a.kalan - b.kalan);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="-rotate-2 font-el text-2xl text-yesil">işte bu!</p>
        <h1 className="font-baslik text-[36px] leading-tight">Planın hazır</h1>
        <p className="mt-2 text-lg text-soluk">
          {adimSayisi > 0 ? `${adimSayisi} adım, her biri 15 dakika kadar. ` : ""}Sınav tarihlerine göre günlere böldüm.
        </p>
      </div>

      <section aria-labelledby="sirada" className="flex flex-col gap-3">
        <h2 id="sirada" className="font-baslik text-xl">
          Sıradaki bosslar
        </h2>
        {bosslar.map((b, i) => (
          <div
            key={`${b.ders}-${b.tur}`}
            className={`flex items-center gap-3 rounded-kart border-2 px-3 py-2 ${i === 0 ? "border-mercan bg-gok-acik" : "border-cizgi bg-yuzey"}`}
          >
            <BossCizim className={i === 0 ? "size-14 shrink-0" : "size-10 shrink-0"} />
            <div>
              <p className="font-bold">
                {b.ders} {SINAV_ADI[b.tur] ?? b.tur}
              </p>
              <p className="text-sm text-soluk">{b.kalan === 0 ? "bugün" : `${b.kalan} gün sonra`}</p>
            </div>
          </div>
        ))}
      </section>

      <AnaButon type="button" onClick={basla}>
        İlk vuruşa başla
      </AnaButon>
    </div>
  );
}
