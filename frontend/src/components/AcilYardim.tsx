"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { kullaniciIdOku } from "@/lib/kullanici";
import type { PlanOnerisi, SohbetMesaji } from "@/lib/tipler";
import { ALAN_SINIFI } from "./kurulum/ortak";

const SELAM: SohbetMesaji = {
  rol: "asistan",
  metin: "Buradayım. Plan neden sana uymuyor, anlatır mısın? Birlikte düzeltelim.",
};
const ILK_CEVAPLAR = ["Bu hafta çok yoğunum", "Bugün enerjim yok", "Plan çok ağır geliyor", "Bazı günler müsait değilim"];
const GUN = ["", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

// Önerinin tek satırlık özeti; Uygula butonunun üstünde görünür.
function ozet(o: PlanOnerisi) {
  const parca: string[] = [];
  if (o.gunluk_dakika !== null) parca.push(`Günde ${o.gunluk_dakika} dk`);
  if (o.uygun_gunler !== null) parca.push(`Günler: ${o.uygun_gunler.map((g) => GUN[g]).join(", ")}`);
  if (o.haftalik_hedef_gun !== null) parca.push(`Haftada ${o.haftalik_hedef_gun} gün hedef`);
  if (o.bugun_hafif !== null) parca.push(o.bugun_hafif ? "Bugün hafif" : "Bugün normal");
  return parca.join(" · ");
}

// Acil Yardım: plan uymadığında Tilki'yle konuşup ayarları değiştirme. Sohbet metni kaydedilmez;
// Tilki'nin çıkardığı kısa alışkanlık notları saklanır ve sonraki sohbetlerde kullanılır.
export function AcilYardim() {
  const pencere = useRef<HTMLDialogElement>(null);
  const sonRef = useRef<HTMLDivElement>(null);
  const [mesajlar, setMesajlar] = useState<SohbetMesaji[]>([SELAM]);
  const [hizli, setHizli] = useState(ILK_CEVAPLAR);
  const [oneri, setOneri] = useState<PlanOnerisi | null>(null);
  const [uygulandi, setUygulandi] = useState(false);
  const [yazi, setYazi] = useState("");
  const [mesgul, setMesgul] = useState(false);
  const [hata, setHata] = useState<string>();

  useEffect(() => {
    sonRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [mesajlar, mesgul, oneri]);

  function ac() {
    setMesajlar([SELAM]);
    setHizli(ILK_CEVAPLAR);
    setOneri(null);
    setUygulandi(false);
    setHata(undefined);
    pencere.current?.showModal();
  }

  async function gonder(metin: string) {
    metin = metin.trim().slice(0, 500);
    if (!metin || mesgul) return;
    const yeni = [...mesajlar, { rol: "kullanici" as const, metin }];
    setMesajlar(yeni);
    setYazi("");
    setHizli([]);
    setOneri(null);
    setUygulandi(false);
    setHata(undefined);
    setMesgul(true);
    try {
      const c = await api.acilYardim(kullaniciIdOku() ?? "", yeni);
      setMesajlar([...yeni, { rol: "asistan", metin: c.mesaj }]);
      setHizli(c.hizli_cevaplar);
      setOneri(c.oneri);
    } catch (h) {
      setMesajlar(mesajlar); // cevap gelmediyse mesaj geri yazılır, tekrar gönderilebilir
      setYazi(metin);
      setHata((h as Error).message);
    } finally {
      setMesgul(false);
    }
  }

  async function uygula() {
    if (!oneri) return;
    setMesgul(true);
    setHata(undefined);
    try {
      await api.acilYardimUygula(kullaniciIdOku() ?? "", oneri);
      setUygulandi(true);
    } catch (h) {
      setHata((h as Error).message);
    } finally {
      setMesgul(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={ac}
        className="basilir self-start rounded-full border-2 border-yesil bg-mercan px-4 py-2 font-bold text-yesil-koyu"
      >
        Acil Yardım
      </button>

      <dialog
        ref={pencere}
        aria-labelledby="acil-baslik"
        className="m-auto w-[min(32rem,calc(100%-2rem))] overflow-hidden rounded-kart border-2 border-yesil bg-yuzey p-0 text-yazi backdrop:bg-black/40"
      >
        <header className="flex items-center gap-3 border-b-2 border-cizgi px-4 py-3">
          <Image src="/logo.webp" alt="" width={40} height={40} className="rounded-lg border-2 border-yesil" />
          <div className="min-w-0">
            <h2 id="acil-baslik" className="font-bold">
              Acil Yardım
            </h2>
            <p className="text-sm text-soluk">Planını birlikte düzeltelim</p>
          </div>
          <button type="button" onClick={() => pencere.current?.close()} className="ml-auto px-2 py-1 text-soluk underline">
            Kapat
          </button>
        </header>

        <div className="flex flex-col gap-4 p-4">
          <div role="log" aria-live="polite" aria-label="Sohbet" className="flex max-h-[50vh] flex-col gap-3 overflow-y-auto">
            {mesajlar.map((m, i) =>
              m.rol === "asistan" ? (
                <p key={i} className="max-w-[90%] self-start rounded-kart rounded-bl-sm bg-yesil-acik px-4 py-3 text-yesil-koyu">
                  <span className="sr-only">Tilki: </span>
                  {m.metin}
                </p>
              ) : (
                <p key={i} className="max-w-[85%] self-end rounded-kart rounded-br-sm bg-yesil px-4 py-3 text-white">
                  <span className="sr-only">Sen: </span>
                  {m.metin}
                </p>
              ),
            )}
            {mesgul && <p className="self-start font-el text-lg text-yesil">Tilki düşünüyor…</p>}
            {oneri && (
              <div className="flex flex-col gap-2 rounded-kart border-2 border-dashed border-yesil p-3">
                <p className="font-bold">{ozet(oneri)}</p>
                {uygulandi ? (
                  <p className="text-yesil">Planın güncellendi. Bugün ve Takvim yeni ayarla kuruluyor.</p>
                ) : (
                  <button type="button" onClick={uygula} disabled={mesgul} className="basilir rounded-kart bg-yesil px-4 py-2 font-bold text-white disabled:opacity-50">
                    Uygula
                  </button>
                )}
              </div>
            )}
            <div ref={sonRef} />
          </div>

          {hata && <p className="text-sm text-hata">{hata}</p>}

          {hizli.length > 0 && !mesgul && (
            <div className="flex flex-wrap gap-2">
              {hizli.map((h) => (
                <button key={h} type="button" onClick={() => gonder(h)} className="basilir rounded-full border-2 border-yesil bg-yuzey px-3 py-1.5 text-sm font-bold text-yesil">
                  {h}
                </button>
              ))}
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              gonder(yazi);
            }}
            className="flex gap-2"
          >
            <label htmlFor="acil-yazi" className="sr-only">
              Mesajın
            </label>
            <input
              id="acil-yazi"
              value={yazi}
              onChange={(e) => setYazi(e.target.value)}
              maxLength={500}
              autoComplete="off"
              placeholder="Ne oldu, anlat…"
              className={`${ALAN_SINIFI} min-w-0 flex-1`}
            />
            <button type="submit" disabled={mesgul || !yazi.trim()} className="basilir rounded-kart bg-yesil px-4 font-bold text-white disabled:opacity-50">
              Gönder
            </button>
          </form>
          <p className="text-xs text-soluk">
            Mesajların kaydedilmez. Tilki’nin senden öğrendiği kısa notlar planını kişiselleştirmek için saklanır; &quot;Verilerimi sil&quot; ile silinir.
          </p>
        </div>
      </dialog>
    </>
  );
}
