// Kurulum ekranlarının ortak parçaları: başlık, metin alanı, onay kutusu, ana buton, hata kutusu.

import { BossCizim } from "@/components/Defter";

export function AdimBasligi({ sira, baslik, aciklama }: { sira: number; baslik: string; aciklama?: string }) {
  return (
    <div>
      <YolGostergesi sira={sira} />
      <h1 className="mt-4 font-baslik text-[32px] leading-tight">{baslik}</h1>
      {aciklama && <p className="mt-2 text-lg text-soluk">{aciklama}</p>}
    </div>
  );
}

// Kurulum bossa giden bir yol: 5 durak, geçilenler fosforlu, yolun sonunda boss.
export function YolGostergesi({ sira }: { sira: number }) {
  return (
    <div role="img" aria-label={`Adım ${sira} / 5`} className="flex items-center">
      {[1, 2, 3, 4, 5].map((n) => (
        <div key={n} className="flex flex-1 items-center">
          <span
            className={`grid size-7 shrink-0 place-items-center rounded-full border-2 text-xs font-bold ${
              n < sira
                ? "border-yesil bg-fosfor text-yesil"
                : n === sira
                  ? "border-yesil bg-yesil text-white"
                  : "border-dashed border-yesil-orta bg-yuzey text-soluk"
            }`}
          >
            {n}
          </span>
          <span className={`h-0.5 flex-1 ${n < sira ? "bg-yesil" : "border-t-2 border-dashed border-yesil-orta"}`} />
        </div>
      ))}
      <BossCizim className="size-9 shrink-0" />
    </div>
  );
}

export function Alan({
  id,
  etiket,
  deger,
  degisti,
  hata,
  not,
  ...input
}: {
  id: string;
  etiket: string;
  deger: string;
  degisti: (v: string) => void;
  hata?: string;
  not?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const aciklama = hata ?? not;
  return (
    <div>
      <label htmlFor={id} className="font-bold">
        {etiket}
      </label>
      <input
        {...input}
        id={id}
        value={deger}
        onChange={(e) => degisti(e.target.value)}
        aria-invalid={!!hata}
        aria-describedby={aciklama ? `${id}-not` : undefined}
        className={`mt-2 w-full rounded-kart border-2 bg-yuzey px-4 py-3 text-lg outline-none focus:border-yesil ${
          hata ? "border-hata" : "border-cizgi"
        }`}
      />
      {aciklama && (
        <p id={`${id}-not`} className={`mt-1.5 text-sm ${hata ? "text-hata" : "text-soluk"}`}>
          {aciklama}
        </p>
      )}
    </div>
  );
}

export function Onay({
  secili,
  degisti,
  kapali,
  children,
}: {
  secili: boolean;
  degisti: (v: boolean) => void;
  kapali?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label
      className={`flex items-start gap-3 text-sm leading-relaxed ${kapali ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
    >
      <input
        type="checkbox"
        checked={secili}
        disabled={kapali}
        onChange={(e) => degisti(e.target.checked)}
        className="mt-0.5 size-5 shrink-0 accent-yesil"
      />
      <span>{children}</span>
    </label>
  );
}

// Basılabilir seçim kutucuğu (gün, süre, önem). aria-pressed ile seçili durumu okunur.
export function Secim({
  secili,
  onClick,
  children,
  etiket,
}: {
  secili: boolean;
  onClick: () => void;
  children: React.ReactNode;
  etiket?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={secili}
      aria-label={etiket}
      onClick={onClick}
      className={`rounded-kart border-2 px-1 py-2.5 font-bold transition-colors ${
        secili ? "basilir border-yesil bg-fosfor text-yesil-koyu" : "border-cizgi bg-yuzey"
      }`}
    >
      {children}
    </button>
  );
}

export function AnaButon({
  mesgul,
  mesgulYazi = "Kaydediliyor…",
  children,
  ...buton
}: { mesgul?: boolean; mesgulYazi?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="submit"
      {...buton}
      aria-busy={mesgul}
      className="basilir w-full rounded-kart bg-yesil py-4 text-lg font-bold text-white"
    >
      {mesgul ? mesgulYazi : children}
    </button>
  );
}

export function HataKutusu({ mesaj }: { mesaj?: string }) {
  if (!mesaj) return null;
  return (
    <p role="alert" className="rounded-kart border border-hata bg-yuzey px-4 py-3 text-sm">
      {mesaj}
    </p>
  );
}

export const ALAN_SINIFI =
  "rounded-kart border-2 border-cizgi bg-yuzey px-3 py-2.5 outline-none focus:border-yesil";
