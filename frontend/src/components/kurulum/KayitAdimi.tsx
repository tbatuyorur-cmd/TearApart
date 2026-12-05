"use client";

import Image from "next/image";
import { useState } from "react";
import { Piyon } from "@/components/Piyon";
import { AVATARLAR } from "@/lib/avatar";
import { AYDINLATMA, RIZA_SURUMU, YURT_DISI_NEDEN, YURT_DISI_RIZA } from "@/lib/riza";
import { Alan, AnaButon, Onay } from "./ortak";

// Backend'deki kullanicilar_eposta_bicim kısıtıyla aynı kural (backend/lib/kayit.ts).
const EPOSTA = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export type KayitBilgisi = { ad: string; eposta: string; sifre: string; riza_surumu: string; avatar: string };
type Hatalar = { ad?: string; eposta?: string; sifre?: string; riza?: string };

// 1. adım: isim + e-posta + şifre, piyon, aydınlatma ve açık rıza (ayrı, boş başlayan kutular).
// Backend'e burada gitmez: kayıt müsaitlikle birlikte tek istekte gönderilir (kullanıcıyı güncelleyen uç yok).
export function KayitAdimi({
  ilk,
  devam,
  demoyuAc,
}: {
  ilk: KayitBilgisi | null;
  devam: (k: KayitBilgisi) => void;
  demoyuAc: () => void;
}) {
  const [avatar, setAvatar] = useState<string>(ilk?.avatar ?? AVATARLAR[0].kod);
  const [ad, setAd] = useState(ilk?.ad ?? "");
  const [eposta, setEposta] = useState(ilk?.eposta ?? "");
  const [sifre, setSifre] = useState(ilk?.sifre ?? "");
  // Aydınlatma metni açılmadan "okudum" kutusu işaretlenemez.
  const [metniActi, setMetniActi] = useState(!!ilk);
  const [okudum, setOkudum] = useState(!!ilk);
  const [yurtDisi, setYurtDisi] = useState(!!ilk);
  const [hatalar, setHatalar] = useState<Hatalar>({});

  function gonder(e: React.FormEvent) {
    e.preventDefault();
    const isim = ad.trim();
    const posta = eposta.trim().toLowerCase();
    const yeni: Hatalar = {};
    if (!isim) yeni.ad = "Sana nasıl seslenelim? Adını yaz.";
    if (!posta) yeni.eposta = "E-posta adresini yaz.";
    else if (!EPOSTA.test(posta) || posta.length > 254) yeni.eposta = "Bu e-posta adresi geçerli görünmüyor.";
    if (sifre.length < 8) yeni.sifre = "Şifren en az 8 karakter olsun.";
    if (!okudum || !yurtDisi) yeni.riza = "Devam etmek için iki kutuyu da işaretlemen gerekiyor.";
    setHatalar(yeni);
    if (Object.keys(yeni).length === 0) devam({ ad: isim, eposta: posta, sifre, riza_surumu: RIZA_SURUMU, avatar });
  }

  const temizle = (alan: keyof Hatalar) => setHatalar((h) => ({ ...h, [alan]: undefined }));

  return (
    <>
      <div>
        <div className="flex items-center gap-3">
          <Image src="/logo.webp" alt="" width={72} height={72} priority className="-ml-2" />
          <h1 className="font-baslik text-[40px] leading-tight font-semibold">TearApart</h1>
        </div>
        <p className="mt-3 text-lg text-soluk">
          Dersini 15 dakikalık adımlara bölelim. Her adım, sınav bossuna bir vuruş.
        </p>
      </div>

      <form onSubmit={gonder} noValidate className="flex flex-col gap-7">
        <div className="flex flex-col gap-5">
          <Alan
            id="ad"
            etiket="Adın"
            deger={ad}
            degisti={(v) => {
              setAd(v);
              temizle("ad");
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
              temizle("eposta");
            }}
            hata={hatalar.eposta}
            type="email"
            maxLength={254}
            autoComplete="email"
            placeholder="deniz@ogrenci.edu.tr"
          />
          <Alan
            id="sifre"
            etiket="Şifren"
            deger={sifre}
            degisti={(v) => {
              setSifre(v);
              temizle("sifre");
            }}
            hata={hatalar.sifre}
            not="En az 8 karakter."
            type="password"
            minLength={8}
            maxLength={128}
            autoComplete="new-password"
          />
        </div>

        <fieldset>
          <legend className="font-bold">Piyonunu seç</legend>
          <div className="mt-3 grid grid-cols-4 gap-3">
            {AVATARLAR.map((a) => (
              <button
                key={a.kod}
                type="button"
                aria-pressed={avatar === a.kod}
                aria-label={a.ad}
                onClick={() => setAvatar(a.kod)}
                className={`flex justify-center rounded-kart border-2 bg-yuzey py-3 transition-colors ${
                  avatar === a.kod ? "border-yesil bg-yesil-acik" : "border-cizgi"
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
          <details
            onToggle={(e) => e.currentTarget.open && setMetniActi(true)}
            className="rounded-kart border border-cizgi bg-yuzey px-4 py-3 text-sm"
          >
            <summary className="cursor-pointer font-bold">Aydınlatma metnini oku</summary>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-soluk">
              {AYDINLATMA.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </details>
          <Onay
            secili={okudum}
            kapali={!metniActi}
            degisti={(v) => {
              setOkudum(v);
              temizle("riza");
            }}
          >
            Aydınlatma metnini okudum.
            {!metniActi && <span className="mt-1 block text-soluk">Önce yukarıdaki metni aç.</span>}
          </Onay>
          <Onay
            secili={yurtDisi}
            degisti={(v) => {
              setYurtDisi(v);
              temizle("riza");
            }}
          >
            {YURT_DISI_RIZA}
            <span className="mt-1 block text-soluk">{YURT_DISI_NEDEN}</span>
          </Onay>
          {hatalar.riza && (
            <p id="riza-hata" className="text-sm text-hata">
              {hatalar.riza}
            </p>
          )}
        </fieldset>

        <div className="flex flex-col gap-3">
          <AnaButon>Devam</AnaButon>
          <button type="button" onClick={demoyuAc} className="py-2 text-soluk underline">
            Kayıt olmadan demoyu dene
          </button>
        </div>
      </form>
    </>
  );
}
