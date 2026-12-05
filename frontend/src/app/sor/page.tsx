"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { dersleriOku, type DersOzeti } from "@/lib/dersler";

type Mesaj =
  | { kim: "ben"; metin: string }
  | { kim: "yz"; metin: string; sayfalar: (number | string)[] }
  | { kim: "destek" }
  | { kim: "hata"; metin: string; soru: string };

const ONERILER = ["Bunu bir örnekle anlatır mısın?", "Talep esnekliği ne demek?", "Bu konudan sınavda ne sorulur?"];
const EN_UZUN = 500;

// Güvenlik sınırı (uygulama-akisi.md §8): umutsuzluk/tükenmişlik ifadesinde AI'ye gönderilmez, destek kartı gösterilir.
// shortcut: basit kelime listesi; gerçek kullanıcıya açılmadan backend'de sınıflandırıcıya taşınmalı.
const ZOR_AN = /intihar|kendimi öldür|ölmek istiyorum|yaşamak istemiyorum|dayanamıyorum|umudum yok|umutsuz|her şey anlamsız|tükendim/i;

// Sor ekranı (#42): öğrenci takıldığı yeri sorar, AI yalnızca o dersin PDF'lerinden kısa cevap verir (POST /api/anlat, #11).
// Her soru bağımsız gider (sözleşmede geçmiş yok); geçmiş yalnızca ekranda, sayfa yenilenince silinir.
export default function Sor() {
  const [dersler, setDersler] = useState<DersOzeti[]>([]);
  const [dersId, setDersId] = useState<string>();
  const [mesajlar, setMesajlar] = useState<Mesaj[]>([]);
  const [yazi, setYazi] = useState("");
  const [bekliyor, setBekliyor] = useState(false);
  const sonRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = dersleriOku();
    const istenen = new URLSearchParams(location.search).get("ders");
    setDersler(d);
    setDersId((d.find((x) => x.ad === istenen) ?? d[0])?.ders_id);
  }, []);

  useEffect(() => {
    sonRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mesajlar, bekliyor]);

  async function sor(soru: string) {
    soru = soru.trim();
    if (!soru || bekliyor || !dersId) return;
    setYazi("");
    setMesajlar((m) => [...m.filter((x) => x.kim !== "hata"), { kim: "ben", metin: soru }]);
    if (ZOR_AN.test(soru)) return setMesajlar((m) => [...m, { kim: "destek" }]);
    setBekliyor(true);
    try {
      const c = await api.anlat(dersId, soru);
      setMesajlar((m) => [...m, { kim: "yz", metin: c.cevap, sayfalar: c.kaynak_sayfalar }]);
    } catch (h) {
      setMesajlar((m) => [...m, { kim: "hata", metin: (h as Error).message, soru }]);
    }
    setBekliyor(false);
  }

  const tekrarDene = (soru: string) => {
    setMesajlar((m) => m.filter((x) => x.kim !== "hata").slice(0, -1)); // son "ben" mesajı yeniden eklenecek
    sor(soru);
  };

  return (
    <main className="flex min-h-dvh flex-1 flex-col">
      <header className="sticky top-0 z-10 flex flex-col gap-3 border-b border-cizgi bg-zemin px-6 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <Link href="/bugun" className="text-soluk">
            ← Bugün
          </Link>
          <span className="rounded-full bg-yesil-acik px-2.5 py-0.5 text-xs font-bold text-yesil-koyu">Yapay zekâ</span>
        </div>
        <h1 className="font-baslik text-[32px] leading-tight font-semibold">Sor</h1>
        {dersler.length > 1 && (
          <div role="group" aria-label="Hangi ders" className="flex gap-2 overflow-x-auto">
            {dersler.map((d) => (
              <button
                key={d.ders_id}
                type="button"
                aria-pressed={dersId === d.ders_id}
                onClick={() => setDersId(d.ders_id)}
                className={`shrink-0 rounded-full border-2 px-3 py-1 text-sm font-bold ${
                  dersId === d.ders_id ? "border-yesil bg-yesil-acik text-yesil-koyu" : "border-cizgi bg-yuzey text-soluk"
                }`}
              >
                {d.ad}
              </button>
            ))}
          </div>
        )}
      </header>

      <div className="flex flex-1 flex-col gap-4 px-6 py-5" aria-live="polite">
        {dersler.length === 0 && (
          <p className="rounded-kart border border-cizgi bg-yuzey p-4">
            Soru sorabilmek için önce bir ders ve PDF eklemen gerekiyor.{" "}
            <Link href="/kurulum" className="font-bold text-yesil underline">
              Ders ekle
            </Link>
          </p>
        )}

        {dersler.length > 0 && mesajlar.length === 0 && (
          <div className="flex flex-col gap-3">
            <p className="text-lg text-soluk">
              Takıldığın yeri yaz. Cevabı yalnızca bu dersin PDF&apos;lerinden, kısa ve sade veririm.
            </p>
            {ONERILER.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => sor(o)}
                className="rounded-kart border-2 border-cizgi bg-yuzey px-4 py-3 text-left active:bg-yesil-acik"
              >
                {o}
              </button>
            ))}
          </div>
        )}

        {mesajlar.map((m, i) => (
          <Balon key={i} mesaj={m} tekrarDene={tekrarDene} />
        ))}

        {bekliyor && (
          <p role="status" className="self-start rounded-kart border border-cizgi bg-yuzey px-4 py-3 text-soluk">
            PDF&apos;lerine bakıyorum…
          </p>
        )}
        <div ref={sonRef} className="scroll-mb-24" />
      </div>

      {dersler.length > 0 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sor(yazi);
          }}
          className="sticky bottom-0 flex items-end gap-2 border-t border-cizgi bg-yuzey px-4 py-3"
        >
          <label htmlFor="soru" className="sr-only">
            Sorun
          </label>
          <textarea
            id="soru"
            value={yazi}
            onChange={(e) => setYazi(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                sor(yazi);
              }
            }}
            maxLength={EN_UZUN}
            rows={Math.min(4, yazi.split("\n").length)}
            placeholder="Talep esnekliğini anlamadım"
            className="min-w-0 flex-1 resize-none rounded-kart border-2 border-cizgi bg-zemin px-3 py-2.5 outline-none focus:border-yesil"
          />
          <button
            type="submit"
            aria-busy={bekliyor}
            className="shrink-0 rounded-kart bg-yesil px-4 py-3 font-bold text-white active:bg-yesil-koyu"
          >
            Sor
          </button>
        </form>
      )}
    </main>
  );
}

function Balon({ mesaj, tekrarDene }: { mesaj: Mesaj; tekrarDene: (soru: string) => void }) {
  if (mesaj.kim === "ben")
    return (
      <p className="max-w-[85%] self-end rounded-kart bg-yesil px-4 py-3 whitespace-pre-line text-white">{mesaj.metin}</p>
    );

  if (mesaj.kim === "hata")
    return (
      <div role="alert" className="self-start rounded-kart border border-hata bg-yuzey px-4 py-3 text-sm">
        {mesaj.metin}{" "}
        <button type="button" onClick={() => tekrarDene(mesaj.soru)} className="font-bold text-yesil underline">
          Tekrar dene
        </button>
      </div>
    );

  if (mesaj.kim === "destek")
    return (
      <div className="self-start rounded-kart border-2 border-yesil-orta bg-yesil-acik px-4 py-3 leading-relaxed">
        <p className="font-bold">Bunu yazdığın için teşekkürler. Şu an ders bir kenarda kalabilir.</p>
        <p className="mt-2">
          Kendini böyle hissettiğinde yalnız kalmak zorunda değilsin. Üniversitenin psikolojik danışma merkezi ücretsiz ve
          gizli görüşme sunuyor; güvendiğin biriyle konuşmak da iyi gelebilir.
        </p>
        <p className="mt-2">
          Kendine zarar verme düşüncen varsa hemen <a href="tel:112" className="font-bold underline">112</a>&apos;yi ara.
        </p>
      </div>
    );

  const kaynakli = mesaj.sayfalar.length > 0;
  return (
    <div className="max-w-[90%] self-start rounded-kart border border-cizgi bg-yuzey px-4 py-3">
      <p className="leading-relaxed whitespace-pre-line">{mesaj.metin}</p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
        <span className="font-bold text-soluk">YZ ile üretildi</span>
        {kaynakli ? (
          mesaj.sayfalar.map((s) => (
            <span key={s} className="rounded-full bg-yesil-acik px-2 py-0.5 font-bold text-yesil-koyu">
              s. {s}
            </span>
          ))
        ) : (
          <span className="rounded-full border border-cizgi px-2 py-0.5 text-soluk">Kaynak bulunamadı, emin değilim</span>
        )}
      </div>
    </div>
  );
}
