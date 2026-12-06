"use client";

import { useState } from "react";

// DEHB'de dikkati en çok içeriden gelen düşünceler dağıtır: kafadan çıkarıp yazmak, onu "unuturum" kaygısı olmadan bırakmayı sağlar.
// shortcut: düşünceler sadece bu tarayıcıda tutulur, cihazlar arası lazım olursa backend'e taşı.
const ANAHTAR = "tearapart.park";
type Dusunce = { metin: string; at: string };
const oku = (): Dusunce[] => JSON.parse(localStorage.getItem(ANAHTAR) ?? "[]");
const yaz = (l: Dusunce[]) => localStorage.setItem(ANAHTAR, JSON.stringify(l));

// Çalışırken: "Odağım dağıldı" yerine. Önce düşünceyi park ettirir; gerçekten toparlanamazsa eski mola/küçük adım akışı durur.
export function DusunceParki({ disabled, onToparlayamadim }: { disabled: boolean; onToparlayamadim: () => void }) {
  const [acik, setAcik] = useState(false);
  const [metin, setMetin] = useState("");
  const [parkEdildi, setParkEdildi] = useState(false);

  const parkEt = () => {
    if (!metin.trim()) return;
    yaz([...oku(), { metin: metin.trim(), at: new Date().toISOString() }]);
    setMetin("");
    setAcik(false);
    setParkEdildi(true);
  };

  if (!acik)
    return (
      <div className="mt-2 text-center">
        {parkEdildi && <p className="text-sm text-yesil" role="status">Park edildi. Adım bitince bakarsın, şimdi sayaca dön.</p>}
        <button
          disabled={disabled}
          onClick={() => { setAcik(true); setParkEdildi(false); }}
          className="w-full py-3 text-soluk underline underline-offset-4"
        >
          Aklıma bir şey takıldı
        </button>
      </div>
    );

  return (
    <div className="mt-3 rounded-kart border-2 border-yesil bg-yuzey p-3">
      <label htmlFor="park" className="font-bold">Kafandakini buraya bırak</label>
      <p className="text-sm text-soluk">Yapman gereken bir şey, bir merak, bir endişe… Yazınca kaybolmaz, sonra bakarsın.</p>
      <textarea
        id="park"
        autoFocus
        rows={3}
        value={metin}
        onChange={(e) => setMetin(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); parkEt(); } }}
        className="mt-2 w-full rounded-kart border-2 border-yesil/40 bg-transparent p-2"
      />
      <button
        disabled={!metin.trim()}
        onClick={parkEt}
        className="basilir mt-2 w-full rounded-kart bg-yesil py-3 font-bold text-white disabled:opacity-50"
      >
        Park et, işe dön
      </button>
      <button
        disabled={disabled}
        onClick={() => { setAcik(false); onToparlayamadim(); }}
        className="mt-1 w-full py-2 text-sm text-soluk underline underline-offset-4"
      >
        Yine de toparlayamıyorum
      </button>
    </div>
  );
}

// Molada ve adım aralarında: park edilen düşünceler. Bakılanı "Tamam" ile kaldırır.
export function ParkListesi() {
  const [liste, setListe] = useState<Dusunce[]>(() => (typeof window === "undefined" ? [] : oku()));
  if (liste.length === 0) return null;

  const kaldir = (i: number) => {
    const yeni = liste.filter((_, j) => j !== i);
    yaz(yeni);
    setListe(yeni);
  };

  return (
    <div className="mt-5">
      <p className="font-bold">Park ettiğin düşünceler ({liste.length})</p>
      <ul className="mt-2 space-y-2">
        {liste.map((d, i) => (
          <li key={d.at} className="flex items-start justify-between gap-3 rounded-kart border-2 border-yesil/40 p-2">
            <span className="min-w-0 break-words">{d.metin}</span>
            <button onClick={() => kaldir(i)} className="shrink-0 text-sm text-yesil underline underline-offset-4">
              Tamam
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
