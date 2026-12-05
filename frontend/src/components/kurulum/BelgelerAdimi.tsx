"use client";

import { useState } from "react";
import type { Konu, SlaytCevabi, SyllabusCevabi } from "@/lib/tipler";
import type { EklenenDers } from "./DerslerAdimi";
import { AdimBasligi, AnaButon, HataKutusu } from "./ortak";

const EN_BUYUK = 20 * 1024 * 1024; // sözleşme: en fazla 20 MB

export type DersBelgeleri = {
  syllabus?: { dosya: string; konuSayisi: number };
  slaytlar: { dosya: string; adim: number }[];
  konular?: Konu[]; // son yüklemenin döndürdüğü güncel liste
};

// 4. adım: her ders için syllabus (konuları çıkarır) ve slaytlar (adımları çıkarır).
// İşleme bir dakikaya kadar sürebilir: aynı anda tek yükleme, bekleme mesajı, iki kez basılamaz.
export function BelgelerAdimi({
  dersler,
  belgeler,
  yukle,
  devam,
}: {
  dersler: EklenenDers[];
  belgeler: Record<string, DersBelgeleri>;
  yukle: (dersId: string, tur: "syllabus" | "slayt", dosya: File) => Promise<SyllabusCevabi | SlaytCevabi>;
  devam: () => Promise<void>;
}) {
  const [isleniyor, setIsleniyor] = useState<{ dersId: string; dosya: string } | null>(null);
  const [hata, setHata] = useState<{ dersId: string; mesaj: string } | null>(null);
  const [kuruluyor, setKuruluyor] = useState(false);
  const [devamHatasi, setDevamHatasi] = useState<string>();

  async function ilerle() {
    if (kuruluyor) return;
    setKuruluyor(true);
    setDevamHatasi(undefined);
    try {
      await devam();
    } catch (h) {
      setDevamHatasi((h as Error).message);
      setKuruluyor(false);
    }
  }
  const syllabussuz = dersler.filter((d) => !belgeler[d.ders_id]?.syllabus);

  async function sec(dersId: string, tur: "syllabus" | "slayt", e: React.ChangeEvent<HTMLInputElement>) {
    const dosya = e.target.files?.[0];
    e.target.value = ""; // aynı dosya tekrar seçilebilsin
    if (!dosya || isleniyor) return;
    if (dosya.type !== "application/pdf" && !dosya.name.toLowerCase().endsWith(".pdf"))
      return setHata({ dersId, mesaj: "Yalnızca PDF dosyası yükleyebilirsin." });
    if (dosya.size > EN_BUYUK) return setHata({ dersId, mesaj: "Dosya 20 MB'tan büyük. Daha küçük bir PDF dene." });
    setHata(null);
    setIsleniyor({ dersId, dosya: dosya.name });
    try {
      await yukle(dersId, tur, dosya);
    } catch (h) {
      setHata({ dersId, mesaj: (h as Error).message });
    }
    setIsleniyor(null);
  }

  return (
    <div className="flex flex-col gap-7">
      <AdimBasligi
        sira={4}
        baslik="Ders PDF'leri"
        aciklama="Syllabus'tan konuları, slaytlardan 15 dakikalık adımları çıkaralım."
      />

      {dersler.map((d) => {
        const b = belgeler[d.ders_id] ?? { slaytlar: [] };
        const buDers = isleniyor?.dersId === d.ders_id;
        return (
          <section key={d.ders_id} aria-labelledby={`belge-${d.ders_id}`} className="flex flex-col gap-3 rounded-kart border border-cizgi bg-yuzey p-4">
            <h2 id={`belge-${d.ders_id}`} className="text-lg font-bold">
              {d.ad}
            </h2>

            <DosyaSatiri
              baslik="Syllabus"
              durum={b.syllabus ? `${b.syllabus.dosya} · ${b.syllabus.konuSayisi} konu bulundu` : undefined}
              buton={b.syllabus ? "Değiştir" : "Syllabus seç"}
              kapali={!!isleniyor}
              sec={(e) => sec(d.ders_id, "syllabus", e)}
            />
            <DosyaSatiri
              baslik="Slaytlar"
              durum={b.slaytlar.length ? b.slaytlar.map((s) => `${s.dosya} · ${s.adim} adım`).join("\n") : undefined}
              buton={b.slaytlar.length ? "Bir slayt daha" : "Slayt seç"}
              kapali={!!isleniyor}
              sec={(e) => sec(d.ders_id, "slayt", e)}
            />

            {buDers && (
              <p role="status" className="rounded-kart bg-yesil-acik px-4 py-3 text-sm">
                <span className="font-bold">{isleniyor.dosya}</span> okunuyor. Bu bir dakika kadar sürebilir; sayfayı kapatma.
              </p>
            )}
            {hata?.dersId === d.ders_id && <HataKutusu mesaj={hata.mesaj} />}
          </section>
        );
      })}

      {syllabussuz.length > 0 && !isleniyor && (
        <p className="text-sm text-soluk">
          PDF&apos;in yoksa sorun değil: o derslerin konu başlıklarını bir sonraki adımda yazarsın, adımları yapay zekâ çıkarır.
        </p>
      )}

      <HataKutusu mesaj={devamHatasi} />

      <AnaButon
        type="button"
        onClick={ilerle}
        disabled={!!isleniyor || kuruluyor}
        mesgul={!!isleniyor || kuruluyor}
        mesgulYazi={isleniyor ? "PDF okunuyor…" : "Planın kuruluyor…"}
      >
        Devam
      </AnaButon>
    </div>
  );
}

function DosyaSatiri({
  baslik,
  durum,
  buton,
  kapali,
  sec,
}: {
  baslik: string;
  durum?: string;
  buton: string;
  kapali: boolean;
  sec: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="font-bold">{baslik}</p>
        <p className="text-sm whitespace-pre-line break-words text-soluk">{durum ?? "Henüz yok"}</p>
      </div>
      <label
        className={`shrink-0 cursor-pointer rounded-kart border-2 px-3 py-2 text-sm font-bold focus-within:outline-2 focus-within:outline-yesil ${
          kapali ? "border-cizgi text-soluk" : "border-yesil text-yesil-koyu"
        }`}
      >
        {buton}
        <input type="file" accept="application/pdf,.pdf" onChange={sec} disabled={kapali} className="sr-only" />
      </label>
    </div>
  );
}
