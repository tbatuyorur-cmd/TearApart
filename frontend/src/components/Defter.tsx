import Image from "next/image";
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

// Sınav bossu: boğa. Görsel sola, yani kahramana bakıyor; aynalanmaz.
// Boyut className'den gelir (size-*, h-* w-*); animasyon (nefes, sarsılma) bu kaba uygulanır.
export function BossCizim({ className }: { className: string }) {
  return (
    <span aria-hidden="true" className={`relative inline-block ${className}`}>
      <Image src="/maskot/boss.webp" alt="" fill sizes="160px" className="object-contain" />
    </span>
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
