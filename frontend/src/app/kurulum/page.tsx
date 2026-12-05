"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BelgelerAdimi, type DersBelgeleri } from "@/components/kurulum/BelgelerAdimi";
import { DerslerAdimi, type EklenenDers } from "@/components/kurulum/DerslerAdimi";
import { KayitAdimi, type KayitBilgisi } from "@/components/kurulum/KayitAdimi";
import { KonularAdimi } from "@/components/kurulum/KonularAdimi";
import { MusaitlikAdimi } from "@/components/kurulum/MusaitlikAdimi";
import { ProfilSohbetAdimi } from "@/components/kurulum/ProfilSohbetAdimi";
import { DefterSayfasi } from "@/components/Defter";
import { PlanHazir } from "@/components/kurulum/PlanHazir";
import { api } from "@/lib/api";
import { AVATARLAR, avatarYaz } from "@/lib/avatar";
import { DEMO_KULLANICI_ID } from "@/lib/demoKurulum";
import { kullaniciIdYaz } from "@/lib/kullanici";
import type { SlaytCevabi, SohbetProfili, SyllabusCevabi } from "@/lib/tipler";

// Kurulum akışı (#13): kayıt + rıza → profil sohbeti (#49) ve müsaitlik onayı → dersler → PDF'ler → "Planın hazır" → /bugun.
// PDF'i olmayan ders varsa araya konu yazma girer; o derslerin adımlarını AI konu adından yazar (#55).
// kullanici_id ancak kurulum bitince tarayıcıya yazılır; yarıda kalırsa giriş ekranı kuruluma geri getirir.
// shortcut: ara durum yalnızca bellekte; sayfa yenilenirse kurulum baştan başlar. Sorun olursa sessionStorage'a taşı.
export default function Kurulum() {
  const router = useRouter();
  const [adim, setAdim] = useState(1);
  const [kayit, setKayit] = useState<KayitBilgisi | null>(null);
  const [kullaniciId, setKullaniciId] = useState<string | null>(null);
  // undefined: sohbet sürüyor; null: öğrenci formu seçti; profil: sohbet bitti, form onay ekranı olur.
  const [sohbetProfili, setSohbetProfili] = useState<SohbetProfili | null>();
  const [dersler, setDersler] = useState<EklenenDers[]>([]);
  const [belgeler, setBelgeler] = useState<Record<string, DersBelgeleri>>({});
  const [adimSayisi, setAdimSayisi] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [adim]);

  // Adımı olmayan konulara (ör. yalnızca syllabus yüklenmiş ders) adım yazdırır; adımı olana dokunmaz (#55).
  // Sonra "Planın hazır" ekranı: bosslar ve adım sayısı, ilk vuruş öğrencinin elinde.
  async function planiKur(id: string) {
    let toplam = Object.values(belgeler).reduce((t, b) => t + b.slaytlar.reduce((s, x) => s + x.adim, 0), 0);
    for (const d of dersler) toplam += (await api.adimlar(d.ders_id, id)).adim_sayisi;
    setAdimSayisi(toplam);
    setAdim(6);
  }

  function bitir(id: string, avatar: string) {
    avatarYaz(avatar);
    kullaniciIdYaz(id);
    router.push("/bugun");
  }

  async function belgeYukle(dersId: string, tur: "syllabus" | "slayt", dosya: File) {
    const cevap = await api.belge<SyllabusCevabi | SlaytCevabi>(dersId, tur, dosya);
    setBelgeler((b) => {
      const eski = b[dersId] ?? { slaytlar: [] };
      const yeni: DersBelgeleri = {
        ...eski,
        ...(tur === "syllabus"
          ? { syllabus: { dosya: dosya.name, konuSayisi: cevap.konular.length } }
          : { slaytlar: [...eski.slaytlar, { dosya: dosya.name, adim: (cevap as SlaytCevabi).adim_sayisi }] }),
        konular: cevap.konular, // her yükleme dersin güncel listesini döner (#45); konu ekranı son geleni gösterir
      };
      return { ...b, [dersId]: yeni };
    });
    return cevap;
  }

  // PDF'ten konu çıkmış derslerde konu ekranı atlanır; kalanların konusunu öğrenci yazar.
  const pdfsizDersler = dersler.filter((d) => !belgeler[d.ders_id]?.konular?.length);

  return (
    <DefterSayfasi>
      {adim === 1 && (
        <KayitAdimi
          ilk={kayit}
          devam={(k) => {
            setKayit(k);
            setAdim(2);
          }}
          demoyuAc={() => bitir(DEMO_KULLANICI_ID, AVATARLAR[0].kod)}
        />
      )}

      {adim === 2 && kayit && sohbetProfili === undefined && (
        <ProfilSohbetAdimi geri={() => setAdim(1)} formaGec={() => setSohbetProfili(null)} bitir={setSohbetProfili} />
      )}

      {adim === 2 && kayit && sohbetProfili !== undefined && (
        <MusaitlikAdimi
          ilk={sohbetProfili ?? undefined}
          geri={() => setSohbetProfili(undefined)}
          gonder={async (m) => {
            const { ad, eposta, sifre, riza_surumu } = kayit;
            const { kullanici_id } = await api.kayit({ ad, eposta, sifre, riza_surumu, ...m });
            setKullaniciId(kullanici_id);
            setAdim(3);
          }}
        />
      )}

      {adim === 3 && kullaniciId && (
        <DerslerAdimi
          dersler={dersler}
          dersEkle={async (ad, sinavlar) => {
            const c = await api.ders({ kullanici_id: kullaniciId, ad, sinavlar });
            setDersler((d) => [...d, { ders_id: c.ders_id, ad, sinavlar: c.sinavlar }]);
          }}
          devam={() => setAdim(4)}
        />
      )}

      {adim === 4 && kullaniciId && kayit && (
        <BelgelerAdimi
          dersler={dersler}
          belgeler={belgeler}
          yukle={belgeYukle}
          devam={async () => (pdfsizDersler.length ? setAdim(5) : planiKur(kullaniciId))}
        />
      )}

      {adim === 5 && kullaniciId && kayit && (
        <KonularAdimi
          dersler={pdfsizDersler}
          kaydet={async (listeler) => {
            for (const [dersId, konular] of Object.entries(listeler)) await api.konular(dersId, kullaniciId, konular);
            await planiKur(kullaniciId);
          }}
        />
      )}
      {adim === 6 && kullaniciId && kayit && (
        <PlanHazir dersler={dersler} adimSayisi={adimSayisi} basla={() => bitir(kullaniciId, kayit.avatar)} />
      )}
    </DefterSayfasi>
  );
}
