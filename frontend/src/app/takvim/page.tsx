"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { AltMenu } from "@/components/AltMenu";
import { BossCizim, DefterSayfasi } from "@/components/Defter";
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

  const satirlar = takvim ? satirlariKur(takvim, plan) : [];
  const dersSirasi = takvim?.sinavlar.map((s) => s.ders) ?? [];
  let blokSirasi = 0; // belirme gecikmesi yalnızca görünen bloklara göre: liste hemen dolu görünsün

  return (
    <>
      <DefterSayfasi>
        <header>
          <h1 className="font-baslik text-[28px] leading-tight">Takvim</h1>
          <p className="mt-1 text-soluk">Yapamadığın gün olursa plan kendini yeniden kurar.</p>
        </header>

        {hata && <p className="rounded-kart border-2 border-cizgi bg-yuzey p-4">{hata}</p>}

        <p aria-live="polite" className={kayan ? "rounded-kart bg-yesil-acik px-4 py-3 leading-relaxed" : "sr-only"}>
          {kayan > 0 && `Plan yeniden kuruldu: ${kayan} görev yeni gününe kaydı. Sınavına hâlâ yetişiyorsun.`}
        </p>

        {takvim && <HaftaSeridi takvim={takvim} plan={plan} />}

        <ol className="flex flex-col">
          {satirlar.map((satir) => {
            if (satir.tur === "bos") {
              return (
                <li key={`bos-${satir.ilk}`} className="border-t-2 border-dashed border-cizgi py-2 text-sm text-soluk">
                  {satir.gunSayisi === 1 ? "1 gün boş" : `${satir.gunSayisi} gün boş`}
                </li>
              );
            }
            const { gun, adimlar, sinavlar } = satir;
            const bugunMu = gun === takvim!.bugun;
            return (
              <li
                key={gun}
                id={`gun-${gun}`}
                className={`grid scroll-mt-4 grid-cols-[4.5rem_1fr] gap-3 border-t-2 border-cizgi py-3 ${
                  bugunMu ? "-mx-2 rounded-kart border-transparent bg-yesil-acik px-2" : ""
                }`}
              >
                <p className={`pt-1 text-sm ${bugunMu ? "font-bold text-yesil" : "text-soluk"}`}>
                  {gunAdi(gun, takvim!.bugun)}
                </p>
                <div className="flex min-h-8 flex-col gap-2">
                  {sinavlar.map((s) => (
                    <SinavAyraci key={s.ders} ders={s.ders} tur={s.tur} kalan={gunFarki(takvim!.bugun, gun)} />
                  ))}
                  {adimlar.map((a) => {
                    const tekrar = a.tur === "tekrar";
                    return (
                      <div
                        key={a.id}
                        style={{ viewTransitionName: `adim-${a.id}`, animationDelay: `${Math.min(blokSirasi++, 8) * 30}ms` }}
                        className={`anim-belir rounded-kart border-2 px-3 py-2 ${DERS_RENKLERI[dersSirasi.indexOf(a.ders) % 2]} ${
                          tekrar ? "border-dashed" : ""
                        }`}
                      >
                        <p className="line-clamp-2 text-sm leading-snug">{a.metin}</p>
                        <p className="mt-1 text-xs text-soluk">
                          {tekrar && <b className="text-yesil">Tekrar · </b>}
                          {a.ders} · {a.ai_tahmini_dk} dk
                        </p>
                      </div>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ol>

        {sahteMi && takvim && (
          <div className="flex flex-col gap-2 border-t-2 border-dashed border-cizgi pt-4">
            <p className="text-xs text-soluk">Demo kontrolleri</p>
            <button
              onClick={() => {
                demo.gunIleriSar();
                setYenile((n) => n + 1);
              }}
              className="basilir rounded-kart border-2 border-yesil bg-yuzey py-3 font-bold text-yesil"
            >
              Bir gün ileri sar (bugünkü görevler yapılmadı)
            </button>
            <button
              onClick={() => {
                demo.sifirla();
                localStorage.removeItem(SON_PLAN);
                setYenile((n) => n + 1);
              }}
              className="py-2 text-sm text-soluk underline underline-offset-4"
            >
              Demoyu sıfırla
            </button>
          </div>
        )}
      </DefterSayfasi>
      <AltMenu />
    </>
  );
}

type GunSatiri = { tur: "gun"; gun: string; adimlar: TakvimAdimi[]; sinavlar: TakvimCevabi["sinavlar"] };
type Satir = GunSatiri | { tur: "bos"; ilk: string; gunSayisi: number };

// Yalnızca dolu günler (adım ya da sınav) ve bugün; aradaki boş günler tek "N gün boş" satırına katlanır.
// Dün yalnızca üstünde adım varken görünür: kayma animasyonu eski yerinden başlasın diye.
function satirlariKur(t: TakvimCevabi, plan: TakvimAdimi[]): Satir[] {
  const son = [...t.sinavlar.map((s) => s.tarih), ...plan.map((a) => a.planlanan_gun)].reduce((m, g) => (g > m ? g : m), t.bugun);
  const ilk = gunEkle(t.bugun, -1);
  const satirlar: Satir[] = [];
  let bosIlk = "";
  let bosSayi = 0;
  for (let i = 0; i <= gunFarki(ilk, son); i++) {
    const gun = gunEkle(ilk, i);
    const adimlar = plan.filter((a) => a.planlanan_gun === gun);
    const sinavlar = t.sinavlar.filter((s) => s.tarih === gun);
    if (adimlar.length || sinavlar.length || gun === t.bugun) {
      if (bosSayi) satirlar.push({ tur: "bos", ilk: bosIlk, gunSayisi: bosSayi });
      bosSayi = 0;
      satirlar.push({ tur: "gun", gun, adimlar, sinavlar });
    } else if (gun > t.bugun) {
      if (!bosSayi) bosIlk = gun;
      bosSayi++;
    }
  }
  return satirlar;
}

const SINAV_ADI: Record<string, string> = { vize: "vizesi", final: "finali", quiz: "quizi", odev: "ödevi" };

// Sınav günü: takvimin dönüm noktası, boss ayracı.
function SinavAyraci({ ders, tur, kalan }: { ders: string; tur: string; kalan: number }) {
  return (
    <div className="flex items-center gap-3 rounded-kart border-2 border-mercan bg-gok-acik px-3 py-2">
      <BossCizim className="size-11 shrink-0" />
      <div>
        <p className="font-bold">
          {ders} {SINAV_ADI[tur] ?? tur}
        </p>
        <p className="font-el text-lg leading-tight text-yesil">
          {kalan === 0 ? "boss savaşı bugün!" : `boss savaşına ${kalan} gün`}
        </p>
      </div>
    </div>
  );
}

// Bu haftanın yükü tek bakışta: 7 gün, her gün planlanan dakika kadar fosforlu sütun; sınav günü pembe nokta.
// Bir güne dokununca liste o güne kayar.
function HaftaSeridi({ takvim, plan }: { takvim: TakvimCevabi; plan: TakvimAdimi[] }) {
  const gunler = Array.from({ length: 7 }, (_, i) => gunEkle(takvim.bugun, i));
  const dk = gunler.map((g) => plan.filter((a) => a.planlanan_gun === g).reduce((t, a) => t + a.ai_tahmini_dk, 0));
  const enFazla = Math.max(30, ...dk);
  return (
    <nav aria-label="Bu hafta" className="grid grid-cols-7 gap-1.5">
      {gunler.map((g, i) => {
        const sinav = takvim.sinavlar.some((s) => s.tarih === g);
        const bugunMu = i === 0;
        const ad = new Date(g + "T12:00:00").toLocaleDateString("tr-TR", { weekday: "short" });
        return (
          <a
            key={g}
            href={dk[i] || sinav || bugunMu ? `#gun-${g}` : undefined}
            aria-label={`${gunAdi(g, takvim.bugun)}: ${dk[i]} dakika${sinav ? ", sınav" : ""}`}
            className={`flex flex-col items-center gap-1 rounded-kart border-2 py-1.5 ${
              bugunMu ? "border-yesil bg-yuzey" : "border-transparent"
            }`}
          >
            <span className={`text-xs ${bugunMu ? "font-bold text-yesil" : "text-soluk"}`}>{ad}</span>
            <span className="flex h-12 w-5 items-end border-2 border-yesil-orta bg-yuzey">
              <span className="w-full bg-fosfor" style={{ height: `${(dk[i] / enFazla) * 100}%` }} />
            </span>
            <span className={`size-2 rounded-full ${sinav ? "bg-mercan" : "bg-transparent"}`} />
          </a>
        );
      })}
    </nav>
  );
}
