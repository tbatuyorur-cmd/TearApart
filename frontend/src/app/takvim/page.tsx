"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { AltMenu } from "@/components/AltMenu";
import { api, sahteMi } from "@/lib/api";
import { demo } from "@/lib/demo";
import { kullaniciIdOku } from "@/lib/kullanici";
import { gunAdi, gunEkle, gunFarki } from "@/lib/tarih";
import type { TakvimAdimi, TakvimCevabi } from "@/lib/tipler";

// Son görülen plan: plan değiştiyse bloklar eski yerlerinden yeni günlerine kayarak gösterilir.
const SON_PLAN = "tearapart.takvim.son";
const DERS_RENKLERI = ["bg-yesil-acik border-yesil-orta", "bg-gok-acik border-gok-orta"];

export default function Takvim() {
  const [takvim, setTakvim] = useState<TakvimCevabi | null>(null);
  const [plan, setPlan] = useState<TakvimAdimi[]>([]);
  const [kayan, setKayan] = useState(0);
  const [yenile, setYenile] = useState(0);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    let iptal = false;
    let zamanlayici: ReturnType<typeof setTimeout>;

    api.takvim(kullaniciIdOku() ?? "").then(
      (yeni) => {
        if (iptal) return;
        const onceki: TakvimAdimi[] | null = JSON.parse(localStorage.getItem(SON_PLAN) ?? "null");
        localStorage.setItem(SON_PLAN, JSON.stringify(yeni.adimlar));
        setTakvim(yeni);

        const eskiGun = new Map(onceki?.map((a) => [a.id, a.planlanan_gun]));
        const degisen = yeni.adimlar.filter((a) => eskiGun.has(a.id) && eskiGun.get(a.id) !== a.planlanan_gun).length;

        if (!onceki || degisen === 0 || !document.startViewTransition) {
          setPlan(yeni.adimlar);
          setKayan(degisen);
          return;
        }
        // Önce eski planı göster, bir an sonra yeni plana kaydır.
        const yeniIdler = new Set(yeni.adimlar.map((a) => a.id));
        setPlan(onceki.filter((a) => yeniIdler.has(a.id)));
        zamanlayici = setTimeout(() => {
          document.startViewTransition(() =>
            flushSync(() => {
              setPlan(yeni.adimlar);
              setKayan(degisen);
            }),
          );
        }, 700);
      },
      (e: Error) => setHata(e.message),
    );

    return () => {
      iptal = true;
      clearTimeout(zamanlayici);
    };
  }, [yenile]);

  const gunler = takvim ? gunAraligi(takvim) : [];
  const dersSirasi = takvim?.sinavlar.map((s) => s.ders) ?? [];

  return (
    <>
      <main className="flex flex-1 flex-col px-6 pt-8 pb-6">
        <h1 className="font-baslik text-[28px] font-semibold">Takvim</h1>
        <p className="mt-1 text-soluk">Yapamadığın gün olursa plan kendini yeniden kurar.</p>

        {hata && <p className="mt-4 rounded-kart border border-cizgi bg-yuzey p-4">{hata}</p>}

        <p aria-live="polite" className={kayan ? "mt-4 rounded-kart bg-yesil-acik p-4 leading-relaxed" : "sr-only"}>
          {kayan > 0 && `Plan yeniden kuruldu: ${kayan} görev yeni gününe kaydı. Sınavına hâlâ yetişiyorsun.`}
        </p>

        <ol className="mt-6 flex flex-col">
          {gunler.map((gun, gunSira) => {
            const adimlar = plan.filter((a) => a.planlanan_gun === gun);
            const sinavlar = takvim!.sinavlar.filter((s) => s.tarih === gun);
            const bugunMu = gun === takvim!.bugun;
            return (
              <li key={gun} className="grid grid-cols-[4.5rem_1fr] gap-3 border-t border-cizgi py-3">
                <p className={`pt-1 text-sm ${bugunMu ? "font-bold text-yesil" : "text-soluk"}`}>
                  {gunAdi(gun, takvim!.bugun)}
                </p>
                <div className="flex min-h-8 flex-col gap-2">
                  {sinavlar.map((s) => (
                    <p key={s.ders} className="rounded-kart border-2 border-mercan px-3 py-2 text-sm font-bold">
                      {s.ders} {s.tur} · boss savaşı
                    </p>
                  ))}
                  {adimlar.map((a, i) => (
                    <div
                      key={a.id}
                      style={{ viewTransitionName: `adim-${a.id}`, animationDelay: `${(gunSira * 2 + i) * 30}ms` }}
                      className={`anim-belir rounded-kart border px-3 py-2 ${DERS_RENKLERI[dersSirasi.indexOf(a.ders) % 2]}`}
                    >
                      <p className="line-clamp-2 text-sm leading-snug">{a.metin}</p>
                      <p className="mt-1 text-xs text-soluk">
                        {a.ders} · {a.ai_tahmini_dk} dk
                      </p>
                    </div>
                  ))}
                </div>
              </li>
            );
          })}
        </ol>

        {sahteMi && takvim && (
          <div className="mt-6 flex flex-col gap-2 border-t border-dashed border-cizgi pt-4">
            <p className="text-xs text-soluk">Demo kontrolleri</p>
            <button
              onClick={() => {
                demo.gunIleriSar();
                setYenile((n) => n + 1);
              }}
              className="rounded-kart border-2 border-cizgi bg-yuzey py-3 font-bold"
            >
              Bir gün ileri sar (bugünkü görevler yapılmadı)
            </button>
            <button
              onClick={() => {
                demo.sifirla();
                localStorage.removeItem(SON_PLAN);
                setYenile((n) => n + 1);
              }}
              className="py-2 text-sm text-soluk"
            >
              Demoyu sıfırla
            </button>
          </div>
        )}
      </main>
      <AltMenu />
    </>
  );
}

// Dünden son sınava kadar her gün (dün: kaçırılan görevlerin nereden kaydığı görünsün diye).
function gunAraligi(t: TakvimCevabi) {
  const son = t.sinavlar.reduce((m, s) => (s.tarih > m ? s.tarih : m), t.bugun);
  const ilk = gunEkle(t.bugun, -1);
  return Array.from({ length: gunFarki(ilk, son) + 1 }, (_, i) => gunEkle(ilk, i));
}
