"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import type { SohbetMesaji, SohbetProfili } from "@/lib/tipler";
import { ALAN_SINIFI, AdimBasligi, AnaButon, HataKutusu } from "./ortak";

const SELAM: SohbetMesaji = {
  rol: "asistan",
  metin: "Merhaba! Planını sana göre kurmak için birkaç kısa soru soracağım. Günde kaç dakika ders çalışabilirsin?",
};
const ILK_CEVAPLAR = ["30 dk", "1 saat", "2 saat"];
const BOS: SohbetProfili = { gunluk_dakika: null, uygun_gunler: null, verimli_saatler: null };

// 2. adım (#49): form yerine sohbet. Sohbet metni kaydedilmez; bitince profil müsaitlik formuna dolu gelir, öğrenci onaylar.
export function ProfilSohbetAdimi({
  bitir,
  formaGec,
  geri,
}: {
  bitir: (p: SohbetProfili) => void;
  formaGec: () => void;
  geri: () => void;
}) {
  const [mesajlar, setMesajlar] = useState<SohbetMesaji[]>([SELAM]);
  const [hizli, setHizli] = useState(ILK_CEVAPLAR);
  const [profil, setProfil] = useState(BOS);
  const [bitti, setBitti] = useState(false);
  const [yazi, setYazi] = useState("");
  const [mesgul, setMesgul] = useState(false);
  const [hata, setHata] = useState<string>();
  const sonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    sonRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [mesajlar, mesgul]);

  async function gonder(metin: string) {
    metin = metin.trim().slice(0, 500);
    if (!metin || mesgul || bitti) return;
    const yeni = [...mesajlar, { rol: "kullanici" as const, metin }];
    setMesajlar(yeni);
    setYazi("");
    setHizli([]);
    setHata(undefined);
    setMesgul(true);
    try {
      const c = await api.profilSohbet(yeni, profil);
      setMesajlar([...yeni, { rol: "asistan", metin: c.mesaj }]);
      setHizli(c.hizli_cevaplar);
      setProfil(c.profil);
      setBitti(c.bitti);
    } catch (h) {
      setMesajlar(mesajlar); // cevap gelmediyse mesaj geri yazılır, tekrar gönderilebilir
      setYazi(metin);
      setHata((h as Error).message);
    } finally {
      setMesgul(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <AdimBasligi sira={2} baslik="Seni tanıyalım" aciklama="Plan buna göre kurulur. Birkaç kısa soru, bir dakika sürmez." />

      <section aria-label="Tilkiyle sohbet" className="overflow-hidden rounded-kart border-2 border-yesil bg-yuzey">
        <header className="flex items-center gap-3 border-b-2 border-cizgi px-4 py-3">
          <Image src="/logo.webp" alt="" width={44} height={44} className="rounded-lg border-2 border-yesil" />
          <div>
            <p className="font-bold">Tilki</p>
            <p className="text-sm text-soluk">TearApart asistanı</p>
          </div>
          <span className="ml-auto rounded-full border-2 border-yesil-orta px-2 py-0.5 text-xs font-bold text-yesil">Yapay zekâ</span>
        </header>
        <div className="flex flex-col gap-4 p-4">
          <div role="log" aria-live="polite" aria-label="Sohbet" className="flex max-h-[45vh] flex-col gap-3 overflow-y-auto">
            {mesajlar.map((m, i) =>
              m.rol === "asistan" ? (
                <div key={i} className="flex max-w-[90%] items-end gap-2 self-start">
                  <Image src="/logo.webp" alt="" width={28} height={28} className="shrink-0 rounded-md border border-yesil" />
                  <p className="rounded-kart rounded-bl-sm bg-yesil-acik px-4 py-3 text-yesil-koyu">
                    <span className="sr-only">Tilki: </span>
                    {m.metin}
                  </p>
                </div>
              ) : (
                <p key={i} className="max-w-[85%] self-end rounded-kart rounded-br-sm bg-yesil px-4 py-3 text-white">
                  <span className="sr-only">Sen: </span>
                  {m.metin}
                </p>
              ),
            )}
            {mesgul && <p className="self-start pl-9 font-el text-lg text-yesil">Tilki düşünüyor…</p>}
            <div ref={sonRef} />
          </div>

          <HataKutusu mesaj={hata} />


          {bitti ? (
            <AnaButon type="button" onClick={() => bitir(profil)}>
              Özeti gör
            </AnaButon>
          ) : (
            <>
              {hizli.length > 0 && !mesgul && (
                <div className="flex flex-wrap gap-2">
                  {hizli.map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => gonder(h)}
                      className="basilir rounded-full border-2 border-yesil bg-yuzey px-4 py-2 font-bold text-yesil"
                    >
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
                <label htmlFor="sohbet-yazi" className="sr-only">
                  Cevabın
                </label>
                <input
                  id="sohbet-yazi"
                  value={yazi}
                  onChange={(e) => setYazi(e.target.value)}
                  maxLength={500}
                  autoComplete="off"
                  placeholder="Cevabını yaz…"
                  className={`${ALAN_SINIFI} min-w-0 flex-1 text-lg`}
                />
                <button type="submit" disabled={mesgul || !yazi.trim()} className="basilir rounded-kart bg-yesil px-5 font-bold text-white disabled:opacity-50">
                  Gönder
                </button>
              </form>
              <p className="text-sm text-soluk">
                Sadece çalışma saatlerini konuşuyoruz. Mesajların kaydedilmez.
              </p>
            </>
          )}

        </div>
      </section>

      <div className="flex justify-between">
        <button type="button" onClick={geri} className="py-2 text-soluk underline">
          Geri
        </button>
        {!bitti && (
          <button type="button" onClick={formaGec} className="py-2 text-soluk underline">
            Formla doldurmak istiyorum
          </button>
        )}
      </div>
    </div>
  );
}
