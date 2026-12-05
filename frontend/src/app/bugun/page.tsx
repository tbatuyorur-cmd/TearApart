"use client";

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

  return (
    <>
      <main className="flex flex-1 flex-col gap-5 px-6 pt-8 pb-6">
        {!veri && !hata && <p className="text-soluk">Bugünün planı hazırlanıyor…</p>}
        {hata && <p className="rounded-kart border border-cizgi bg-yuzey p-4">{hata}</p>}

        {veri?.plan_mesaji && <p className="rounded-kart bg-yesil-acik p-4 leading-relaxed">{veri.plan_mesaji}</p>}

        {veri?.dusuk_enerji && (
          <div className="rounded-kart bg-yesil-acik p-4 leading-relaxed">
            <p>Bugün hafif gidiyoruz. Planı yarıya indirdim, kalanları sonraki günlere yaydım.</p>
            <button disabled={mesgul} onClick={() => enerji(false)} className="mt-2 font-bold text-yesil-koyu underline">
              Normale dön
            </button>
          </div>
        )}

        <div className="relative">
          <Arena yol={yol} piyonRengi={piyonRengi} vurus={asama === "bitti"} />
          {asama === "bitti" && (
            <p className="anim-yuksel absolute top-14 right-6 font-baslik text-2xl font-semibold text-yesil">
              +{kazanc}
            </p>
          )}
        </div>

        {veri && !adim && (
          <section className="rounded-kart border border-cizgi bg-yuzey p-5">
            <h1 className="font-baslik text-[28px] leading-snug font-semibold">Bugünlük bu kadar.</h1>
            <p className="mt-2 text-soluk">Boss bekliyor; yarın kaldığın yerden devam.</p>
          </section>
        )}

        {adim && (
          <TozKart key={adim.id} dagil={asama === "bitti"}>
            <section className="rounded-kart border border-cizgi bg-yuzey p-5">
              <p className="text-sm text-soluk">
                Sıradaki adım · {adim.konu}
              </p>
              <h1 className="font-baslik mt-2 text-[26px] leading-snug font-semibold">{baslikAyir(adim.metin).baslik}</h1>
              <p className="mt-3 text-soluk">
                ~{adim.ai_tahmini_dk} dk · s. {adim.sayfalar}
                {baslikAyir(adim.metin).bitis && ` · ${baslikAyir(adim.metin).bitis}`}
              </p>

              {asama === "hazir" && <EgersePlani adimId={adim.id} />}

              {asama === "hazir" && (
                <button
                  onClick={() => setAsama("tahmin")}
                  className="mt-6 w-full rounded-kart bg-yesil py-4 text-lg font-bold text-white active:bg-yesil-koyu"
                >
                  Başla
                </button>
              )}

              {asama === "tahmin" && (
                <div className="mt-6">
                  <p className="font-bold">Sence kaç dakika sürer?</p>
                  <div className="mt-3 grid grid-cols-4 gap-2">
                    {[5, 10, 15, 20].map((dk) => (
                      <button
                        key={dk}
                        disabled={mesgul}
                        onClick={() => basla(dk)}
                        className="rounded-kart border-2 border-yesil-orta bg-yesil-acik py-3 text-lg font-bold text-yesil-koyu active:bg-yesil-orta"
                      >
                        {dk}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(asama === "calisiyor" || asama === "bitti") && basladi && (
                <div className="mt-6">
                  <Sayac basladi={basladi} />
                  <button
                    disabled={mesgul || asama === "bitti"}
                    onClick={bitir}
                    className="mt-4 w-full rounded-kart bg-yesil py-4 text-lg font-bold text-white active:bg-yesil-koyu"
                  >
                    Bitirdim
                  </button>
                  <button
                    disabled={mesgul || asama === "bitti"}
                    onClick={dagildi}
                    className="mt-2 w-full py-3 text-soluk underline-offset-4 active:underline"
                  >
                    Odağım dağıldı
                  </button>
                </div>
              )}

              {asama === "mola" && (
                <div className="mt-6">
                  <p className="leading-relaxed">
                    {molaDk} dakika mola. Su iç, pencereden bak. Hazır olunca buradayım.
                  </p>
                  <button
                    onClick={() => setAsama("calisiyor")}
                    className="mt-4 w-full rounded-kart border-2 border-yesil py-4 text-lg font-bold text-yesil"
                  >
                    Devam et
                  </button>
                </div>
              )}
            </section>
          </TozKart>
        )}
        {adim && !veri?.dusuk_enerji && asama === "hazir" && (
          <button disabled={mesgul} onClick={() => enerji(true)} className="py-2 text-soluk underline">
            Bugün enerjim düşük
          </button>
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
    <p className="text-center font-baslik text-5xl font-semibold tabular-nums" role="timer" aria-live="off">
      {mmss}
    </p>
  );
}
