"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Piyon } from "@/components/Piyon";
import { AVATARLAR, avatarYaz } from "@/lib/avatar";
import { kullaniciIdYaz } from "@/lib/kullanici";

// Gerçek kurulum akışı (rıza, ders, PDF, konu düzeltme) #13'te; şimdilik avatar seçimi + demo.
export default function Kurulum() {
  const router = useRouter();
  const [secili, setSecili] = useState<string>(AVATARLAR[0].kod);

  function demoIleBasla() {
    avatarYaz(secili);
    kullaniciIdYaz("demo");
    router.push("/bugun");
  }

  return (
    <main className="flex flex-1 flex-col justify-end gap-8 px-6 pb-10">
      <div>
        <h1 className="font-baslik text-[40px] leading-tight font-semibold">TearApart</h1>
        <p className="mt-3 text-lg text-soluk">
          Dersini 15 dakikalık adımlara bölelim. Her adım, sınav bossuna bir vuruş.
        </p>
      </div>

      <fieldset>
        <legend className="font-bold">Piyonunu seç</legend>
        <div className="mt-3 grid grid-cols-4 gap-3">
          {AVATARLAR.map((a) => (
            <button
              key={a.kod}
              type="button"
              aria-pressed={secili === a.kod}
              aria-label={a.ad}
              onClick={() => setSecili(a.kod)}
              className={`flex justify-center rounded-kart border-2 bg-yuzey py-3 transition-colors ${
                secili === a.kod ? "border-yesil bg-yesil-acik" : "border-cizgi"
              }`}
            >
              <Piyon renk={a.renk} className="h-12 w-9" />
            </button>
          ))}
        </div>
      </fieldset>

      <button
        onClick={demoIleBasla}
        className="rounded-kart bg-yesil py-4 text-lg font-bold text-white active:bg-yesil-koyu"
      >
        Demo ile başla
      </button>
    </main>
  );
}
