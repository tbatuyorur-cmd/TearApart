"use client";

import { useEffect, useState } from "react";
import { AltMenu } from "@/components/AltMenu";
import { api } from "@/lib/api";
import { kullaniciIdOku } from "@/lib/kullanici";
import type { BugunCevabi } from "@/lib/tipler";

// İskelet: veri katmanının çalıştığını gösterir. Zamanlayıcı ve "Odağım dağıldı" #14'te.
export default function Bugun() {
  const [veri, setVeri] = useState<BugunCevabi | null>(null);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    api.bugun(kullaniciIdOku() ?? "").then(setVeri, (e: Error) => setHata(e.message));
  }, []);

  return (
    <>
      <main className="flex flex-1 flex-col gap-5 px-6 pt-10 pb-6">
        {hata && <p className="rounded-kart border border-cizgi bg-yuzey p-4">{hata}</p>}
        {!veri && !hata && <p className="text-soluk">Bugünün planı hazırlanıyor…</p>}

        {veri?.plan_mesaji && (
          <p className="rounded-kart bg-yesil-acik p-4 leading-relaxed">{veri.plan_mesaji}</p>
        )}

        {veri?.siradaki && (
          <section className="rounded-kart border border-cizgi bg-yuzey p-5">
            <p className="text-sm text-soluk">
              Sıradaki adım · {veri.siradaki.ders}
            </p>
            <h1 className="font-baslik mt-2 text-[28px] leading-snug font-semibold">
              {veri.siradaki.metin}
            </h1>
            <p className="mt-3 text-soluk">
              ~{veri.siradaki.ai_tahmini_dk} dk · Slayt {veri.siradaki.sayfalar}
            </p>
            <button className="mt-6 w-full rounded-kart bg-yesil py-4 text-lg font-bold text-white active:bg-yesil-koyu">
              Başla
            </button>
          </section>
        )}

        {veri && (
          <p className="text-soluk">
            Bugün {veri.bugun.length} adım, ~{veri.toplam_dk} dk
          </p>
        )}
      </main>
      <AltMenu />
    </>
  );
}
