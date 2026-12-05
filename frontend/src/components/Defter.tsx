import type { ReactNode } from "react";

// Defter sayfası: kareli zemin body'de; burada pembe kenar çizgisi ve çizginin sağında akan içerik.
export function DefterSayfasi({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex flex-1 flex-col gap-6 pt-6 pr-5 pb-6 pl-10">
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-6 w-0.5 bg-kenar opacity-70" />
      {children}
    </main>
  );
}

// Sınav bossu: tükenmez çizgili, pembe fosforlu gövde. Bugün'de büyük, İlerleme'de küçük.
export function BossCizim({ className }: { className: string }) {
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

// Kupa: kazanılınca seviyenin renginde dolu, kazanılmayınca kesikli kontür.
export function KupaCizim({ renk, kazanildi, className }: { renk: string; kazanildi: boolean; className: string }) {
  const cizgi = kazanildi ? "var(--color-yesil)" : "var(--color-yesil-orta)";
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <g stroke={cizgi} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={kazanildi ? undefined : "3 3"}>
        <path d="M14 8h20v10c0 7-4.5 12-10 12S14 25 14 18z" fill={kazanildi ? renk : "none"} />
        <path d="M14 11H8c0 6 3 9 7 9M34 11h6c0 6-3 9-7 9" fill="none" />
        <path d="M24 30v7M16 42h16l-2-5H18z" fill={kazanildi ? renk : "none"} />
      </g>
    </svg>
  );
}

// Rozet: kurdeleli madalya. Kazanılınca fosforlu sarı.
export function RozetCizim({ kazanildi, className }: { kazanildi: boolean; className: string }) {
  const cizgi = kazanildi ? "var(--color-yesil)" : "var(--color-yesil-orta)";
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <g stroke={cizgi} strokeWidth="2.5" strokeLinejoin="round" strokeDasharray={kazanildi ? undefined : "3 3"}>
        <path d="M16 4l6 14M32 4l-6 14" fill="none" strokeLinecap="round" />
        <circle cx="24" cy="30" r="13" fill={kazanildi ? "var(--color-fosfor)" : "none"} />
        <path d="M24 23l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5-3.6-3.5 5-.7z" fill={kazanildi ? "var(--color-yesil)" : "none"} />
      </g>
    </svg>
  );
}
