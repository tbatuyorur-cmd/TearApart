import { BossCizim } from "./Defter";
import type { Avatar } from "@/lib/avatar";
import { Maskot } from "./Maskot";

type Yol = { ders: string; sinav: string; kalan_gun: number; kalan_adim: number; hazirlik_yuzdesi: number };

// Sınav = boss, defter kenarına tükenmezle çizilmiş bir karalama. Bossun canı sınava hazırlıkla azalır;
// biten her adım maskotun bir vuruşu. Hasar notu el yazısıyla, karalama gibi.
// zafer: bugünün adımları bitti. Boss yenilip ağlar, maskot taç takıp zıplar; kim kazandı belli olsun.
export function Arena({ yol, maskot, vurus, zafer = false }: { yol?: Yol; maskot: Avatar; vurus: boolean; zafer?: boolean }) {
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
        <span className={`relative inline-block ${zafer ? "anim-zafer" : ""}`}>
          {zafer && (
            <>
              <Tac />
              {PARILTI.map((p, i) => (
                <span key={i} aria-hidden className="parilti text-xl" style={{ ...p, animationDelay: `${0.8 + i * 0.3}s` }}>
                  ✦
                </span>
              ))}
            </>
          )}
          <Maskot avatar={maskot} boyut={104} className={vurus && !zafer ? "anim-saldir" : ""} />
        </span>
        {zafer ? (
          <>
            <p aria-hidden className="anim-tac absolute top-1 left-28 -rotate-6 font-el text-2xl text-yesil">Kazandın!</p>
            <p aria-hidden className="anim-tac absolute right-2 top-0 rotate-6 font-el text-lg text-soluk">buaa…</p>
          </>
        ) : (
          yol.hazirlik_yuzdesi > 0 && (
            <p aria-hidden className="absolute top-3 right-36 -rotate-6 font-el text-xl text-yesil">
              %{yol.hazirlik_yuzdesi} hasar!
            </p>
          )
        )}
        <span className="relative inline-block">
          <BossCizim className={`h-32 w-32 ${zafer ? "anim-yenik" : vurus ? "anim-sars" : "anim-nefes"}`} />
          {zafer &&
            GOZ.map((g, i) => (
              <span key={i} aria-hidden className="gozyasi" style={{ ...g, animationDelay: `${1 + i * 0.45}s` }} />
            ))}
        </span>
        {zafer && <p className="sr-only">Bugünün bossunu yendin!</p>}
      </div>
    </section>
  );
}

// Gözyaşı başlangıçları: boss.webp'deki gözlerin yeri (128 px kutuda).
const GOZ = [
  { left: "38%", top: "40%" },
  { left: "60%", top: "40%" },
];
const PARILTI = [
  { left: "-10px", top: "10px" },
  { right: "-12px", top: "0px" },
  { left: "40%", top: "-28px" },
];

function Tac() {
  return (
    <svg viewBox="0 0 40 26" aria-hidden className="anim-tac absolute -top-6 left-1/2 z-10 w-12 -translate-x-1/2">
      <path
        d="M3 23 L6 6 L14 15 L20 3 L26 15 L34 6 L37 23 Z"
        fill="var(--color-fosfor)"
        stroke="var(--color-yesil-koyu)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="17" r="2.4" fill="var(--color-mercan)" />
    </svg>
  );
}
