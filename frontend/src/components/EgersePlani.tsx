"use client";

import { useState } from "react";
import { ORNEK_TETIKLEYICILER, egerseOku, egerseYaz, sonTetikleyici } from "@/lib/egerse";

// "Eğer …, o zaman bu adıma başlarım" planı. Kapalıyken tek satır; ekranın sahibi adım ve "Başla" kalır.
export function EgersePlani({ adimId }: { adimId: string }) {
  const [kayitli, setKayitli] = useState(() => egerseOku(adimId));
  const [acik, setAcik] = useState(false);
  const [taslak, setTaslak] = useState(() => kayitli ?? sonTetikleyici() ?? "");

  function kaydet(metin: string) {
    const t = metin.trim();
    if (!t) return;
    egerseYaz(adimId, t);
    setKayitli(t);
    setAcik(false);
  }

  if (!acik) {
    return kayitli ? (
      <p className="text-sm leading-relaxed">
        <span className="fosfor">
          Eğer {kayitli}, başlarım.
        </span>{" "}
        <button onClick={() => setAcik(true)} className="text-soluk underline underline-offset-4">
          Değiştir
        </button>
      </p>
    ) : (
      <button onClick={() => setAcik(true)} className="py-1 text-left text-sm text-yesil underline underline-offset-4">
        Ne olunca başlayacaksın?
      </button>
    );
  }

  const oneriler = [...new Set([sonTetikleyici(), ...ORNEK_TETIKLEYICILER].filter((x): x is string => !!x))];

  return (
    <form
      className="w-full rounded-kart border-2 border-cizgi bg-yuzey p-3"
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
          autoFocus
          className="min-w-0 flex-1 rounded-kart border-2 border-cizgi px-3 py-2 outline-none focus:border-yesil"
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
      <div className="mt-3 flex gap-5">
        <button type="submit" disabled={!taslak.trim()} className="font-bold text-yesil disabled:text-soluk">
          Kaydet
        </button>
        <button type="button" onClick={() => setAcik(false)} className="text-soluk">
          Vazgeç
        </button>
      </div>
    </form>
  );
}
