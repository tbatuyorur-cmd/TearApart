"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Piyon } from "@/components/Piyon";
import { api, sahteMi } from "@/lib/api";
import { AVATARLAR, avatarYaz } from "@/lib/avatar";
import { kullaniciIdYaz } from "@/lib/kullanici";
import { AYDINLATMA, RIZA_SURUMU, YURT_DISI_RIZA } from "@/lib/riza";

type Hatalar = { ad?: string; eposta?: string; riza?: string; genel?: string };

// Backend'deki kullanicilar_eposta_bicim kısıtıyla aynı kural (backend/lib/kayit.ts).
const EPOSTA = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
// shared/api-sozlesmesi.md'deki demo kullanıcısı; sahte modda demo.ts "demo" kimliğiyle çalışır.
const DEMO_ID = sahteMi ? "demo" : "de300000-0000-4000-8000-000000000001";

// Kayıt: isim + e-posta (şifresiz, #31) + piyon + aydınlatma ve açık rıza (ayrı, boş başlayan kutular). Ders ve PDF adımları #13'ün devamında.
export default function Kurulum() {
  const router = useRouter();
  const [secili, setSecili] = useState<string>(AVATARLAR[0].kod);
  const [ad, setAd] = useState("");
  const [eposta, setEposta] = useState("");
  const [okudum, setOkudum] = useState(false);
  const [yurtDisi, setYurtDisi] = useState(false);
  const [hatalar, setHatalar] = useState<Hatalar>({});
  const [gonderiliyor, setGonderiliyor] = useState(false);

  function bitir(kullaniciId: string) {
    avatarYaz(secili);
    kullaniciIdYaz(kullaniciId);
    router.push("/bugun");
  }

  async function kayitOl(e: React.FormEvent) {
    e.preventDefault();
    const isim = ad.trim();
    const posta = eposta.trim().toLowerCase();
    const yeni: Hatalar = {};
    if (!isim) yeni.ad = "Sana nasıl seslenelim? Adını yaz.";
    if (!posta) yeni.eposta = "E-posta adresini yaz.";
    else if (!EPOSTA.test(posta) || posta.length > 254) yeni.eposta = "Bu e-posta adresi geçerli görünmüyor.";
    if (!okudum || !yurtDisi) yeni.riza = "Devam etmek için iki kutuyu da işaretlemen gerekiyor.";
    setHatalar(yeni);
    if (Object.keys(yeni).length > 0 || gonderiliyor) return;

    setGonderiliyor(true);
    try {
      const { kullanici_id } = await api.kayit({ ad: isim, eposta: posta, riza_surumu: RIZA_SURUMU });
      bitir(kullanici_id);
    } catch (hata) {
      setHatalar({ genel: (hata as Error).message });
      setGonderiliyor(false);
    }
  }

  return (
    <main className="flex flex-1 flex-col gap-7 px-6 pt-12 pb-10">
      <div>
        <h1 className="font-baslik text-[40px] leading-tight font-semibold">TearApart</h1>
        <p className="mt-3 text-lg text-soluk">
          Dersini 15 dakikalık adımlara bölelim. Her adım, sınav bossuna bir vuruş.
        </p>
      </div>

      <form onSubmit={kayitOl} noValidate className="flex flex-col gap-7">
        <div className="flex flex-col gap-5">
          <Alan
            id="ad"
            etiket="Adın"
            deger={ad}
            degisti={(v) => {
              setAd(v);
              setHatalar((h) => ({ ...h, ad: undefined }));
            }}
            hata={hatalar.ad}
            maxLength={60}
            autoComplete="given-name"
            placeholder="Deniz"
          />
          <Alan
            id="eposta"
            etiket="E-posta adresin"
            deger={eposta}
            degisti={(v) => {
              setEposta(v);
              setHatalar((h) => ({ ...h, eposta: undefined }));
            }}
            hata={hatalar.eposta}
            not="Şifre istemiyoruz."
            type="email"
            maxLength={254}
            autoComplete="email"
            placeholder="deniz@ogrenci.edu.tr"
          />
        </div>

        <fieldset>
          <legend className="font-bold">Piyonunu seç</legend>
          <div className="mt-3 grid grid-cols-4 gap-3">
            {AVATARLAR.map((a) => (
              <button
                key={a.kod}
                type="button"
                aria-pressed={secili === a.kod}
                aria-label={a.ad}
                onClick={() => setSecili(a.kod)}
                className={`flex justify-center rounded-kart border-2 bg-yuzey py-3 transition-colors ${
                  secili === a.kod ? "border-yesil bg-yesil-acik" : "border-cizgi"
                }`}
              >
                <Piyon renk={a.renk} className="h-12 w-9" />
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3" aria-describedby={hatalar.riza ? "riza-hata" : undefined}>
          <legend className="font-bold">Verilerin</legend>
          <p className="mt-2 rounded-kart bg-yesil-acik px-4 py-3 text-sm">
            Planını ve sorularını bir yapay zekâ hazırlıyor. Son karar her zaman sende.
          </p>
          <details className="rounded-kart border border-cizgi bg-yuzey px-4 py-3 text-sm">
            <summary className="cursor-pointer font-bold">Aydınlatma metnini oku</summary>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-soluk">
              {AYDINLATMA.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </details>
          <Onay secili={okudum} degisti={setOkudum} temizle={() => setHatalar((h) => ({ ...h, riza: undefined }))}>
            Aydınlatma metnini okudum.
          </Onay>
          <Onay secili={yurtDisi} degisti={setYurtDisi} temizle={() => setHatalar((h) => ({ ...h, riza: undefined }))}>
            {YURT_DISI_RIZA}
          </Onay>
          {hatalar.riza && (
            <p id="riza-hata" className="text-sm text-hata">
              {hatalar.riza}
            </p>
          )}
        </fieldset>

        {hatalar.genel && (
          <p role="alert" className="rounded-kart border border-hata bg-yuzey px-4 py-3 text-sm">
            {hatalar.genel}
          </p>
        )}

        <div className="flex flex-col gap-3">
          <button
            type="submit"
            aria-busy={gonderiliyor}
            className="rounded-kart bg-yesil py-4 text-lg font-bold text-white active:bg-yesil-koyu"
          >
            {gonderiliyor ? "Hazırlanıyor…" : "Başla"}
          </button>
          <button type="button" onClick={() => bitir(DEMO_ID)} className="py-2 text-soluk underline">
            Kayıt olmadan demoyu dene
          </button>
        </div>
      </form>
    </main>
  );
}

function Alan({
  id,
  etiket,
  deger,
  degisti,
  hata,
  not,
  ...input
}: {
  id: string;
  etiket: string;
  deger: string;
  degisti: (v: string) => void;
  hata?: string;
  not?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const aciklama = hata ?? not;
  return (
    <div>
      <label htmlFor={id} className="font-bold">
        {etiket}
      </label>
      <input
        {...input}
        id={id}
        value={deger}
        onChange={(e) => degisti(e.target.value)}
        aria-invalid={!!hata}
        aria-describedby={aciklama ? `${id}-not` : undefined}
        className={`mt-2 w-full rounded-kart border-2 bg-yuzey px-4 py-3 text-lg outline-none focus:border-yesil ${
          hata ? "border-hata" : "border-cizgi"
        }`}
      />
      {aciklama && (
        <p id={`${id}-not`} className={`mt-1.5 text-sm ${hata ? "text-hata" : "text-soluk"}`}>
          {aciklama}
        </p>
      )}
    </div>
  );
}

function Onay({
  secili,
  degisti,
  temizle,
  children,
}: {
  secili: boolean;
  degisti: (v: boolean) => void;
  temizle: () => void;
  children: React.ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
      <input
        type="checkbox"
        checked={secili}
        onChange={(e) => {
          degisti(e.target.checked);
          temizle();
        }}
        className="mt-0.5 size-5 shrink-0 accent-yesil"
      />
      <span>{children}</span>
    </label>
  );
}
