"use client";

import { useState } from "react";
import type { SohbetProfili } from "@/lib/tipler";
import { AdimBasligi, AnaButon, HataKutusu, Secim } from "./ortak";

export type Musaitlik = { gunluk_dakika: number; uygun_gunler: number[]; verimli_saatler: string | null };

const DAKIKALAR = [30, 45, 60, 90, 120];
const GUNLER = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"]; // index + 1 = backend'deki gün (1 = pazartesi)
const GUN_ADLARI = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
const SAATLER = ["Sabah (08-12)", "Öğle (12-17)", "Akşam (17-21)", "Gece (21-01)"];

// 2. adım: günde kaç dakika, hangi günler, hangi saatler. "Kaydet" kayıtla birlikte tek istek gönderir.
// ilk: profil sohbetinden gelen değerler (#49); form o zaman sohbetin özeti ve onay ekranı olur.
export function MusaitlikAdimi({
  gonder,
  geri,
  ilk,
}: {
  gonder: (m: Musaitlik) => Promise<void>;
  geri: () => void;
  ilk?: SohbetProfili;
}) {
  const [dakika, setDakika] = useState(ilk?.gunluk_dakika ?? 60);
  const [gunler, setGunler] = useState<number[]>(ilk?.uygun_gunler ?? [1, 2, 3, 4, 5, 6, 7]);
  const [saatler, setSaatler] = useState<string[]>(ilk?.verimli_saatler ?? []);
  // Sohbetten listede olmayan bir süre gelebilir (ör. 50); seçilebilsin diye listeye eklenir.
  const dakikalar = DAKIKALAR.includes(dakika) ? DAKIKALAR : [...DAKIKALAR, dakika].sort((a, b) => a - b);
  const [hata, setHata] = useState<string>();
  const [mesgul, setMesgul] = useState(false);

  const degistir = <T,>(liste: T[], x: T) => (liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x]);

  async function kaydet(e: React.FormEvent) {
    e.preventDefault();
    if (mesgul) return;
    if (gunler.length === 0) return setHata("En az bir gün seç; plan o günlere yerleşecek.");
    setMesgul(true);
    setHata(undefined);
    try {
      await gonder({
        gunluk_dakika: dakika,
        uygun_gunler: [...gunler].sort((a, b) => a - b),
        verimli_saatler: saatler.length ? SAATLER.filter((s) => saatler.includes(s)).join(", ") : null,
      });
    } catch (h) {
      setHata((h as Error).message);
      setMesgul(false);
    }
  }

  return (
    <form onSubmit={kaydet} noValidate className="flex flex-col gap-8">
      <AdimBasligi
        sira={2}
        baslik={ilk ? "Doğru anlamış mıyım?" : "Ne zaman çalışabilirsin?"}
        aciklama={ilk ? "Sohbetten çıkardıklarım. Yanlışsa dokunup düzelt." : "Plan buna göre kurulur."}
      />

      <fieldset>
        <legend className="font-bold">Günde kaç dakika?</legend>
        <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: `repeat(${dakikalar.length}, minmax(0, 1fr))` }}>
          {dakikalar.map((d) => (
            <Secim key={d} secili={dakika === d} onClick={() => setDakika(d)} etiket={`${d} dakika`}>
              {d}
            </Secim>
          ))}
        </div>
        <p className="mt-1.5 text-sm text-soluk">Az başlamak sorun değil; 15 dakikalık adımlar halinde gelir.</p>
      </fieldset>

      <fieldset>
        <legend className="font-bold">Hangi günler?</legend>
        <div className="mt-3 grid grid-cols-7 gap-1.5">
          {GUNLER.map((g, i) => (
            <Secim key={g} secili={gunler.includes(i + 1)} onClick={() => { setGunler(degistir(gunler, i + 1)); setHata(undefined); }} etiket={GUN_ADLARI[i]}>
              <span className="text-sm">{g}</span>
            </Secim>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-bold">Kafan en iyi ne zaman çalışır?</legend>
        <p className="text-sm text-soluk">İsteğe bağlı, birden fazla seçebilirsin.</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {SAATLER.map((s) => (
            <Secim key={s} secili={saatler.includes(s)} onClick={() => setSaatler(degistir(saatler, s))}>
              {s}
            </Secim>
          ))}
        </div>
      </fieldset>

      <HataKutusu mesaj={hata} />

      <div className="flex flex-col gap-3">
        <AnaButon mesgul={mesgul} mesgulYazi="Hesabın açılıyor…">
          Devam
        </AnaButon>
        {!mesgul && (
          <button type="button" onClick={geri} className="py-2 text-soluk underline">
            Geri
          </button>
        )}
      </div>
    </form>
  );
}
