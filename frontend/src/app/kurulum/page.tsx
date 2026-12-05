"use client";

import { useRouter } from "next/navigation";
import { kullaniciIdYaz } from "@/lib/kullanici";

// Yer tutucu: gerçek kurulum akışı (rıza, ders, PDF, konu düzeltme) #13'te.
export default function Kurulum() {
  const router = useRouter();

  function demoIleBasla() {
    kullaniciIdYaz("demo");
    router.push("/bugun");
  }

  return (
    <main className="flex flex-1 flex-col justify-end gap-6 px-6 pb-10">
      <div>
        <h1 className="font-baslik text-[40px] leading-tight font-semibold">TearApart</h1>
        <p className="mt-3 text-lg text-soluk">
          Dersini 15 dakikalık adımlara bölelim. Her seferinde yalnızca sıradakini göreceksin.
        </p>
      </div>
      <button
        onClick={demoIleBasla}
        className="rounded-kart bg-yesil py-4 text-lg font-bold text-white active:bg-yesil-koyu"
      >
        Demo ile başla
      </button>
    </main>
  );
}
