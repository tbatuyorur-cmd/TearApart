"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

// Paylaşılabilir indirme linki (/indir). Uygulama PWA: Android/masaüstü Chrome'da tek tuşla kurulur,
// iPhone'da Safari'nin "Ana Ekrana Ekle" adımı gerekir (iOS kurulum penceresini sitelere açmıyor).
type KurulumIstegi = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export default function Indir() {
  const [istek, setIstek] = useState<KurulumIstegi | null>(null);
  const [durum, setDurum] = useState<"bekliyor" | "kuruldu" | "ios" | "elle">("bekliyor");

  useEffect(() => {
    // Platform yalnızca tarayıcıda bilinir; ilk çizimden hemen sonra belirlenir.
    const ilk = setTimeout(() => {
      if (window.matchMedia("(display-mode: standalone)").matches) setDurum("kuruldu");
      else if (/iphone|ipad|ipod/i.test(navigator.userAgent)) setDurum("ios");
    }, 0);
    const yakala = (e: Event) => {
      e.preventDefault();
      setIstek(e as KurulumIstegi);
    };
    const kuruldu = () => setDurum("kuruldu");
    window.addEventListener("beforeinstallprompt", yakala);
    window.addEventListener("appinstalled", kuruldu);
    // Tarayıcı birkaç saniyede kurulum izni vermezse (Firefox, eski Safari) elle yönergeyi göster.
    const zaman = setTimeout(() => setDurum((d) => (d === "bekliyor" ? "elle" : d)), 3000);
    return () => {
      window.removeEventListener("beforeinstallprompt", yakala);
      window.removeEventListener("appinstalled", kuruldu);
      clearTimeout(ilk);
      clearTimeout(zaman);
    };
  }, []);

  async function kur() {
    if (!istek) return;
    await istek.prompt();
    if ((await istek.userChoice).outcome === "accepted") setDurum("kuruldu");
    setIstek(null);
  }

  return (
    <main className="flex flex-1 flex-col items-center gap-6 px-6 py-12 text-center">
      <Image src="/logo.webp" alt="" width={112} height={112} priority className="rounded-2xl border-2 border-yesil" />
      <div>
        <h1 className="font-baslik text-[36px] leading-tight">TearApart</h1>
        <p className="mt-2 text-soluk">Dersleri gün gün küçük adımlara bölen akademik asistan</p>
      </div>

      {istek && durum !== "kuruldu" ? (
        <button onClick={kur} className="basilir w-full rounded-kart bg-yesil px-5 py-4 text-lg font-bold text-white">
          Uygulamayı indir
        </button>
      ) : durum === "kuruldu" ? (
        <p className="rounded-kart bg-yesil-acik px-4 py-3 font-bold text-yesil">Uygulama kurulu. Ana ekrandaki TearApart ikonundan açabilirsin.</p>
      ) : durum === "ios" ? (
        <ol className="w-full list-decimal space-y-2 rounded-kart bg-yesil-acik px-8 py-4 text-left">
          <li>Bu sayfayı <b>Safari</b>&apos;de aç.</li>
          <li>Alttaki <b>Paylaş</b> düğmesine (kare ve yukarı ok) dokun.</li>
          <li><b>Ana Ekrana Ekle</b>&apos;yi seç, sonra <b>Ekle</b>.</li>
        </ol>
      ) : durum === "elle" ? (
        <p className="rounded-kart bg-yesil-acik px-4 py-3 text-left">
          Tarayıcının menüsünden <b>Uygulamayı yükle</b> ya da <b>Ana ekrana ekle</b>&apos;yi seç. En kolayı Android&apos;de Chrome, iPhone&apos;da Safari.
        </p>
      ) : (
        <p className="text-soluk">Hazırlanıyor…</p>
      )}

      <Link href="/" className="font-bold text-yesil underline">
        Kurmadan tarayıcıda dene
      </Link>
    </main>
  );
}
