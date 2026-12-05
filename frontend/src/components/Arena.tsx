import { Piyon } from "./Piyon";

type Yol = { ders: string; sinav: string; kalan_gun: number; kalan_adim: number; hazirlik_yuzdesi: number };

// Sınav = boss. Bossun canı sınava hazırlıkla azalır; biten her adım piyonun bir vuruşu.
export function Arena({ yol, piyonRengi, vurus }: { yol?: Yol; piyonRengi: string; vurus: boolean }) {
  if (!yol) return null;
  const can = 100 - yol.hazirlik_yuzdesi;
  const sinavAdi = yol.sinav.charAt(0).toLocaleUpperCase("tr-TR") + yol.sinav.slice(1);

  return (
    <section aria-label={`${yol.ders} ${yol.sinav} bossu`} className="rounded-kart border border-cizgi bg-yuzey px-5 pt-4 pb-3">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-bold">
          {yol.ders} {sinavAdi}
        </p>
        <p className="text-sm text-soluk">
          {yol.kalan_gun} gün · {yol.kalan_adim} adım
        </p>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-yesil-acik"
        role="meter"
        aria-label="Bossun kalan canı"
        aria-valuenow={can}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="h-full rounded-full bg-mercan transition-[width] duration-700 ease-out" style={{ width: `${can}%` }} />
      </div>

      <div className="relative mt-3 flex h-24 items-end justify-between border-b-2 border-cizgi px-2">
        <Piyon renk={piyonRengi} className={`h-16 w-12 ${vurus ? "anim-saldir" : ""}`} />
        <Boss className={`h-20 w-24 ${vurus ? "anim-sars" : "anim-nefes"}`} />
      </div>
    </section>
  );
}

function Boss({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 96 80" className={className} aria-hidden="true">
      <path d="M10 78C4 50 14 8 48 8s44 42 38 70z" fill="#7d8f80" />
      <path d="M26 30l14 6M70 30l-14 6" stroke="#1f2a22" strokeWidth="4" strokeLinecap="round" />
      <circle cx="35" cy="45" r="7" fill="#fff" />
      <circle cx="61" cy="45" r="7" fill="#fff" />
      <circle cx="36" cy="46" r="3.5" fill="#1f2a22" />
      <circle cx="60" cy="46" r="3.5" fill="#1f2a22" />
      <path d="M38 63q10-6 20 0" stroke="#1f2a22" strokeWidth="3.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}
