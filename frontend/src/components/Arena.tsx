import { BossCizim } from "./Defter";
import type { Avatar } from "@/lib/avatar";
import { Maskot } from "./Maskot";

type Yol = { ders: string; sinav: string; kalan_gun: number; kalan_adim: number; hazirlik_yuzdesi: number };

// Sınav = boss, defter kenarına tükenmezle çizilmiş bir karalama. Bossun canı sınava hazırlıkla azalır;
// biten her adım maskotun bir vuruşu. Hasar notu el yazısıyla, karalama gibi.
export function Arena({ yol, maskot, vurus }: { yol?: Yol; maskot: Avatar; vurus: boolean }) {
  if (!yol) return null;
  const can = 100 - yol.hazirlik_yuzdesi;
  const sinavAdi = yol.sinav.charAt(0).toLocaleUpperCase("tr-TR") + yol.sinav.slice(1);

  return (
    <section aria-label={`${yol.ders} ${yol.sinav} bossu`}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-bold">
          {yol.ders} {sinavAdi}
        </h2>
        <p className="text-sm text-soluk">
          {yol.kalan_gun === 0 ? "bugün" : `${yol.kalan_gun} gün`} · {yol.kalan_adim} adım
        </p>
      </div>
      <div
        className="mt-2 h-4 border-2 border-yesil bg-yuzey"
        role="meter"
        aria-label="Bossun kalan canı"
        aria-valuenow={can}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full bg-mercan transition-[width] duration-700 ease-out" style={{ width: `${can}%` }} />
      </div>

      <div className="relative mt-2 flex h-36 items-end justify-between border-b-2 border-yesil">
        <Maskot avatar={maskot} boyut={104} className={vurus ? "anim-saldir" : ""} />
        {yol.hazirlik_yuzdesi > 0 && (
          <p aria-hidden className="absolute top-3 right-36 -rotate-6 font-el text-xl text-yesil">
            %{yol.hazirlik_yuzdesi} hasar!
          </p>
        )}
        <BossCizim className={`h-32 w-32 ${vurus ? "anim-sars" : "anim-nefes"}`} />
      </div>
    </section>
  );
}
