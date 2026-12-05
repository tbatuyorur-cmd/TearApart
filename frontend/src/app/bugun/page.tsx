"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AltMenu } from "@/components/AltMenu";
import { Arena } from "@/components/Arena";
import { EgersePlani } from "@/components/EgersePlani";
import { TozKart } from "@/components/TozKart";
import { api } from "@/lib/api";
import { AVATARLAR, avatarOku } from "@/lib/avatar";
import { kullaniciIdOku } from "@/lib/kullanici";
import type { BugunCevabi, DashboardCevabi, SiradakiAdim } from "@/lib/tipler";

// Eski uzun AI metinleri için: "Oku:" gibi öneki at, "(bitiş: …)" kısmını başlıktan ayır.
const baslikAyir = (metin: string) => {
  const m = metin.replace(/^\p{L}+:\s*/u, "").match(/^(.*?)\s*(\(bitiş:[^)]*\))?\.?$/u)!;
  return { baslik: m[1], bitis: m[2]?.slice(1, -1) };
};

type Asama = "hazir" | "tahmin" | "calisiyor" | "mola" | "bitti";

// Zamanlayıcı sayfa yenilense de sürsün diye başlama anı tarayıcıda tutulur.
const AKTIF = "tearapart.aktif";
const aktifOku = (): { id: string; basladi_at: string } | null => JSON.parse(localStorage.getItem(AKTIF) ?? "null");

const TOZ_SURESI_MS = 1800;

export default function Bugun() {
  const [veri, setVeri] = useState<BugunCevabi | null>(null);
  const [panel, setPanel] = useState<DashboardCevabi | null>(null);
  const [adim, setAdim] = useState<SiradakiAdim | null>(null);
  const [asama, setAsama] = useState<Asama>("hazir");
  const [basladi, setBasladi] = useState<string | null>(null);
  const [molaDk, setMolaDk] = useState(0);
  const [kazanc, setKazanc] = useState(0);
  const [piyonRengi, setPiyonRengi] = useState<string>(AVATARLAR[0].renk);
  const [mesgul, setMesgul] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const yukle = useCallback(async () => {
    const id = kullaniciIdOku() ?? "";
    try {
      const [b, d] = await Promise.all([api.bugun(id), api.dashboard(id)]);
      setVeri(b);
      setPanel(d);
      setAdim(b.siradaki);
      setPiyonRengi(avatarOku().renk);
      const aktif = aktifOku();
      if (aktif && aktif.id === b.siradaki?.id) {
        setBasladi(aktif.basladi_at);
        setAsama("calisiyor");
      } else {
        setAsama("hazir");
      }
    } catch (e) {
      setHata((e as Error).message);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- ilk veri yüklemesi
    yukle();
  }, [yukle]);

  // Butonlar sunucu cevabını beklerken ikinci kez basılmasın.
  async function islem(f: () => Promise<void>) {
    if (mesgul) return;
    setMesgul(true);
    setHata(null);
    try {
      await f();
    } catch (e) {
      setHata((e as Error).message);
    } finally {
      setMesgul(false);
    }
  }

  const basla = (tahminDk: number) =>
    islem(async () => {
      if (!adim) return;
      const { basladi_at } = await api.basla(adim.id, tahminDk);
      localStorage.setItem(AKTIF, JSON.stringify({ id: adim.id, basladi_at }));
      setBasladi(basladi_at);
      setAsama("calisiyor");
    });

  const bitir = () =>
    islem(async () => {
      if (!adim) return;
      const sonuc = await api.bitir(adim.id, basladi);
      localStorage.removeItem(AKTIF);
      setKazanc(sonuc.puan + sonuc.bonus_puan);
      setAsama("bitti");
      setTimeout(yukle, TOZ_SURESI_MS);
    });

  const dagildi = () =>
    islem(async () => {
      if (!adim) return;
      const sonuc = await api.dagildi(adim.id);
      if (sonuc.kucuk_adim) {
        // Küçük adım sunucuda kayıtlı ve /api/bugun onu sıradaki olarak döner; yenilemede kaybolmasın diye oradan okunur.
        localStorage.removeItem(AKTIF);
        await yukle();
      } else {
        setMolaDk(sonuc.mola_dk ?? 3);
        setAsama("mola");
      }
    });

  // Planı bugün için hafifletir/normale döndürür; sunucu yeni bugün planını döner.
  const enerji = (dusuk: boolean) =>
    islem(async () => {
      const b = await api.enerji(kullaniciIdOku() ?? "", dusuk);
      setVeri(b);
      setAdim(b.siradaki);
    });

  const yol = panel?.sinav_yollari.find((y) => y.ders === adim?.ders) ?? panel?.sinav_yollari[0];
  const baslik = adim ? baslikAyir(adim.metin) : { baslik: "", bitis: undefined };
  const kalan = veri?.bugun.filter((a) => a.durum !== "bitti") ?? [];

  return (
    <>
      {/* Defterin pembe kenar çizgisi; içerik çizginin sağında akar. */}
      <main className="relative flex flex-1 flex-col gap-6 pt-6 pr-5 pb-6 pl-10">
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-6 w-0.5 bg-kenar opacity-70" />

        <header className="flex items-center gap-3">
          <Image src="/logo.webp" alt="" width={44} height={44} className="-ml-1 shrink-0 rounded-lg border-2 border-yesil" priority />
          <div className="min-w-0">
            <h1 className="font-baslik text-xl leading-tight">
              {!veri
                ? "Bugün"
                : kalan.length === 0
                  ? "Bugünlük bu kadar"
                  : `Bugün ${kalan.length} adım · ~${veri.toplam_dk} dk`}
            </h1>
            {veri?.dusuk_enerji && <p className="text-sm text-soluk">Hafif gün: plan yarıya indi.</p>}
          </div>
        </header>

        {!veri && !hata && <p className="text-soluk">Bugünün planı hazırlanıyor…</p>}
        {hata && <p className="rounded-kart border-2 border-cizgi bg-yuzey p-4">{hata}</p>}

        {veri?.plan_mesaji && <p className="rounded-kart bg-yesil-acik px-4 py-3 leading-relaxed">{veri.plan_mesaji}</p>}

        {veri?.dusuk_enerji && (
          <div className="rounded-kart bg-yesil-acik px-4 py-3 leading-relaxed">
            <p>Bugün hafif gidiyoruz. Planı yarıya indirdim, kalanları sonraki günlere yaydım.</p>
            <button disabled={mesgul} onClick={() => enerji(false)} className="mt-1 font-bold text-yesil underline underline-offset-4">
              Normale dön
            </button>
          </div>
        )}

        <div className="relative">
          <Arena yol={yol} piyonRengi={piyonRengi} vurus={asama === "bitti"} />
          {asama === "bitti" && (
            <p className="anim-yuksel absolute top-16 right-4 font-el text-3xl text-yesil">+{kazanc}</p>
          )}
        </div>

        {veri && !adim && (
          <section>
            <h2 className="font-baslik text-[28px] leading-tight">Bugünlük bu kadar.</h2>
            <p className="mt-2 text-soluk">Boss bekliyor; yarın kaldığın yerden devam.</p>
          </section>
        )}

        {adim && (
          <TozKart key={adim.id} dagil={asama === "bitti"}>
            <section aria-labelledby="siradaki">
              <h2 id="siradaki" className="font-baslik text-[30px] leading-[1.12] text-balance">
                {baslik.baslik}
              </h2>
              <p className="mt-3 text-soluk">
                {adim.konu} · ~{adim.ai_tahmini_dk} dk{adim.sayfalar ? ` · s. ${adim.sayfalar}` : ""}
                {baslik.bitis && ` · ${baslik.bitis}`}
              </p>

              {asama === "hazir" && (
                <>
                  <button
                    onClick={() => setAsama("tahmin")}
                    className="basilir mt-5 w-full rounded-kart bg-yesil py-4 text-lg font-bold text-white"
                  >
                    Başla
                  </button>
                  <div className="mt-3 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                    <EgersePlani adimId={adim.id} />
                    {!veri?.dusuk_enerji && (
                      <button
                        disabled={mesgul}
                        onClick={() => enerji(true)}
                        className="py-1 text-sm text-soluk underline underline-offset-4"
                      >
                        Bugün enerjim düşük
                      </button>
                    )}
                  </div>
                </>
              )}

              {asama === "tahmin" && (
                <div className="mt-5">
                  <p className="font-bold">Sence kaç dakika sürer?</p>
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {[5, 10, 15, 20].map((dk) => (
                      <button
                        key={dk}
                        disabled={mesgul}
                        onClick={() => basla(dk)}
                        className="basilir rounded-kart border-2 border-yesil bg-yuzey py-3 text-lg font-bold text-yesil"
                      >
                        {dk}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(asama === "calisiyor" || asama === "bitti") && basladi && (
                <div className="mt-5">
                  <Sayac basladi={basladi} />
                  <button
                    disabled={mesgul || asama === "bitti"}
                    onClick={bitir}
                    className="basilir mt-4 w-full rounded-kart bg-yesil py-4 text-lg font-bold text-white"
                  >
                    Bitirdim
                  </button>
                  <button
                    disabled={mesgul || asama === "bitti"}
                    onClick={dagildi}
                    className="mt-2 w-full py-3 text-soluk underline underline-offset-4"
                  >
                    Odağım dağıldı
                  </button>
                </div>
              )}

              {asama === "mola" && (
                <div className="mt-5">
                  <p className="leading-relaxed">
                    {molaDk} dakika mola. Su iç, pencereden bak. Hazır olunca buradayım.
                  </p>
                  <button
                    onClick={() => setAsama("calisiyor")}
                    className="basilir mt-4 w-full rounded-kart border-2 border-yesil bg-yuzey py-4 text-lg font-bold text-yesil"
                  >
                    Devam et
                  </button>
                </div>
              )}
            </section>
          </TozKart>
        )}
      </main>
      <AltMenu />
    </>
  );
}

function Sayac({ basladi }: { basladi: string }) {
  const [simdi, setSimdi] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setSimdi(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const sn = Math.max(0, Math.floor((simdi - Date.parse(basladi)) / 1000));
  const mmss = `${String(Math.floor(sn / 60)).padStart(2, "0")}:${String(sn % 60).padStart(2, "0")}`;
  return (
    <p className="text-center font-baslik text-6xl tabular-nums text-yesil" role="timer" aria-live="off">
      {mmss}
    </p>
  );
}
