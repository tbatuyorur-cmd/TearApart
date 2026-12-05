"use client";

import { useState } from "react";
import { ORNEK_TETIKLEYICILER, egerseOku, egerseYaz, sonTetikleyici } from "@/lib/egerse";

// Adım kartında: başlamadan önce "Eğer …, o zaman bu adıma başlarım" planı.
export function EgersePlani({ adimId }: { adimId: string }) {
  const [kayitli, setKayitli] = useState(() => egerseOku(adimId));
  const [duzenle, setDuzenle] = useState(false);
  const [taslak, setTaslak] = useState(() => kayitli ?? sonTetikleyici() ?? "");

  function kaydet(metin: string) {
    const t = metin.trim();
    if (!t) return;
    egerseYaz(adimId, t);
    setKayitli(t);
    setDuzenle(false);
  }

  if (kayitli && !duzenle) {
    return (
      <p className="mt-4 rounded-kart bg-yesil-acik p-3 leading-relaxed">
        <b>Eğer</b> {kayitli}, <b>o zaman</b> bu adıma başlarım.{" "}
        <button onClick={() => setDuzenle(true)} className="text-sm text-soluk underline underline-offset-4">
          Değiştir
        </button>
      </p>
    );
  }

  const oneriler = [...new Set([sonTetikleyici(), ...ORNEK_TETIKLEYICILER].filter((x): x is string => !!x))];

  return (
    <form
      className="mt-4 rounded-kart border border-cizgi p-3"
      onSubmit={(e) => {
        e.preventDefault();
        kaydet(taslak);
      }}
    >
      <label htmlFor={`egerse-${adimId}`} className="font-bold">
        Ne olunca başlayacaksın?
      </label>
      <div className="mt-2 flex items-center gap-2">
        <span>Eğer</span>
        <input
          id={`egerse-${adimId}`}
          value={taslak}
          onChange={(e) => setTaslak(e.target.value)}
          placeholder="ailemle konuşursam"
          maxLength={80}
          className="min-w-0 flex-1 rounded-kart border border-cizgi px-3 py-2"
        />
      </div>
      <p className="mt-1 text-sm text-soluk">…o zaman bu adıma başlarım.</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {oneriler.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => kaydet(o)}
            className="rounded-full border border-yesil-orta bg-yesil-acik px-3 py-1 text-sm text-yesil-koyu"
          >
            {o}
          </button>
        ))}
      </div>
      <button type="submit" disabled={!taslak.trim()} className="mt-3 font-bold text-yesil disabled:text-soluk">
        Kaydet
      </button>
    </form>
  );
}
