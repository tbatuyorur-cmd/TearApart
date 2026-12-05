import { Piyon } from "./Piyon";

type Yol = { ders: string; sinav: string; kalan_gun: number; kalan_adim: number; hazirlik_yuzdesi: number };

// Sınav = boss, defter kenarına tükenmezle çizilmiş bir karalama. Bossun canı sınava hazırlıkla azalır;
// biten her adım piyonun bir vuruşu. Hasar notu el yazısıyla, karalama gibi.
export function Arena({ yol, piyonRengi, vurus }: { yol?: Yol; piyonRengi: string; vurus: boolean }) {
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
        <Piyon renk={piyonRengi} className={`h-16 w-12 ${vurus ? "anim-saldir" : ""}`} />
        {yol.hazirlik_yuzdesi > 0 && (
          <p aria-hidden className="absolute top-3 right-36 -rotate-6 font-el text-xl text-yesil">
            %{yol.hazirlik_yuzdesi} hasar!
          </p>
        )}
        <Boss className={`h-32 w-32 ${vurus ? "anim-sars" : "anim-nefes"}`} />
      </div>
    </section>
  );
}

// Tükenmez karalaması: tek mavi çizgi, pembe fosforlu gövde.
function Boss({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      <path d="M20 158C8 98 28 22 80 22s74 76 60 136" fill="var(--color-mercan)" fillOpacity="0.28" stroke="var(--color-yesil)" strokeWidth="3" strokeLinejoin="round" />
      <path d="M34 44l8-15 7 13M114 40l8-13 5 15" fill="none" stroke="var(--color-yesil)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M48 66l22 10M112 66l-22 10" stroke="var(--color-yesil)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="62" cy="88" r="10" fill="#fff" stroke="var(--color-yesil)" strokeWidth="3" />
      <circle cx="98" cy="88" r="10" fill="#fff" stroke="var(--color-yesil)" strokeWidth="3" />
      <circle cx="63" cy="90" r="4" fill="var(--color-yesil-koyu)" />
      <circle cx="97" cy="90" r="4" fill="var(--color-yesil-koyu)" />
      <path d="M64 120q16-10 32 0" fill="none" stroke="var(--color-yesil)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M30 130c10 4 20-2 28 3M104 136c8-5 18 1 26-3" fill="none" stroke="var(--color-yesil)" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}
