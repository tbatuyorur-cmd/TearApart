"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { AcilYardim } from "@/components/AcilYardim";
import { AltMenu } from "@/components/AltMenu";
import { BossCizim, DefterSayfasi, KupaCizim, RozetCizim } from "@/components/Defter";
import { api } from "@/lib/api";
import { kullaniciIdOku, yerelVeriyiSil } from "@/lib/kullanici";
import type { DashboardCevabi, Kupa } from "@/lib/tipler";

// Backend'deki rozetlerin tamamı (backend/lib/oyun.ts). Cevap yalnızca kazanılanları döner;
// kazanılmayanlar soluk gösterilir ki öğrenci neyin peşinde olduğunu görsün.
const ROZETLER: { kod: string; ad: string; nasil: string }[] = [
  { kod: "ilk_adim", ad: "İlk adım", nasil: "İlk adımını bitir" },
  { kod: "dagildi_ama_bitirdi", ad: "Dağıldı ama bitirdi", nasil: "\"Yine de toparlayamıyorum\" dedikten sonra adımı bitir" },
  { kod: "geri_donus", ad: "Geri dönüş", nasil: "Kaçırdığın bir adımı sonraki günlerde bitir" },
  { kod: "sabah_kusu", ad: "Sabah kuşu", nasil: "Sabah erken bir adım bitir" },
  { kod: "tahmin_ustasi", ad: "Tahmin ustası", nasil: "Üst üste 3 adımda süreyi isabetli tahmin et" },
];
const SINAV_ADI: Record<string, string> = { vize: "Vize", final: "Final", quiz: "Quiz", odev: "Ödev" };
const yuzde = (x: number) => `%${Math.round(x * 100)}`;

// Serüven (eski adıyla İlerleme, #16): rapor değil kutlama. Sıra: seviye (kupa + puan + bar) → sınav bossları → bu hafta ve rozetler → veriler.
// Bilerek yok: sıralama tablosu, puan kaybı, sıfırlanan seri (uygulama-akisi.md §7).
export default function Ilerleme() {
  const [veri, setVeri] = useState<DashboardCevabi | null>(null);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    api.dashboard(kullaniciIdOku() ?? "").then(setVeri, (h: Error) => setHata(h.message));
  }, []);

  return (
    <>
      <DefterSayfasi>
        <div className="flex items-center justify-between gap-3">
          <h1 className="font-baslik text-[28px] leading-tight">Serüven</h1>
          <AcilYardim />
        </div>
        {!veri && !hata && <p className="text-soluk">Hazırlanıyor…</p>}
        {hata && <p className="rounded-kart border-2 border-cizgi bg-yuzey p-4">{hata}</p>}
        {veri && <Panel veri={veri} />}
        <Verilerim />
      </DefterSayfasi>
      <AltMenu />
    </>
  );
}

function Panel({ veri }: { veri: DashboardCevabi }) {
  return (
    <>
      <Seviye puan={veri.odak_puani} kupalar={veri.kupalar} hafta={veri.hafta} />

      <section aria-labelledby="bosslar" className="flex flex-col gap-3">
        <h2 id="bosslar" className="font-baslik text-xl">
          Sınav bossları
        </h2>
        {veri.sinav_yollari.length === 0 && <p className="text-soluk">Yaklaşan sınav yok.</p>}
        {veri.sinav_yollari.map((y) => (
          <BossKarti key={`${y.ders}-${y.sinav}`} yol={y} />
        ))}
      </section>

      <BuHafta hafta={veri.hafta} />

      <section aria-label="Tahmin ve verim" className="grid grid-cols-2 gap-3">
        <div className="rounded-kart border-2 border-cizgi bg-yuzey p-4">
          <h2 className="text-sm text-soluk">Tahmin isabetin</h2>
          {veri.tahmin_isabeti.simdi == null ? (
            <p className="mt-1 text-sm">Adıma başlarken süre tahmin et; birkaç adımda burada görünür.</p>
          ) : (
            <>
              <p className="mt-1 font-baslik text-2xl">
                {yuzde(veri.tahmin_isabeti.simdi)}
                <Yon trend={veri.tahmin_isabeti.trend} />
              </p>
              <Kivrim trend={veri.tahmin_isabeti.trend} />
            </>
          )}
        </div>
        <div className="rounded-kart border-2 border-cizgi bg-yuzey p-4">
          <h2 className="text-sm text-soluk">En verimli saatin</h2>
          {veri.verimli_saat ? (
            <p className="mt-1 font-baslik text-xl whitespace-nowrap">{veri.verimli_saat}</p>
          ) : (
            <p className="mt-1 text-sm">3 adım bitirince çıkar.</p>
          )}
        </div>
      </section>

      <Rozetler kazanilan={veri.rozetler} />
    </>
  );
}

// Seviyelerin kupa rengi. Puan hiç düşmediği için kupa da kaybedilmez.
const KUPA_RENGI: Record<string, string> = {
  bronz: "#d49a62",
  gumus: "#c9d3e6",
  altin: "#ffd43b",
  platin: "#a6e3f2",
  elmas: "#8fb6ff",
  efsane: "#ff6fb5",
};

// Seviye: son kazanılan kupa büyük, puan büyük, altında sıradaki kupaya giden fosforlu bar; tilki yorum yapar.
function Seviye({ puan, kupalar, hafta }: { puan: number; kupalar: Kupa[]; hafta: DashboardCevabi["hafta"] }) {
  const sonraki = kupalar.find((k) => !k.kazanildi);
  const onceki = kupalar.filter((k) => k.kazanildi).at(-1);
  const alt = onceki?.esik ?? 0;
  const oran = sonraki ? Math.min(1, (puan - alt) / (sonraki.esik - alt)) : 1;
  const [dolu, setDolu] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setDolu(oran), 50); // açılışta bar boştan dolsun
    return () => clearTimeout(t);
  }, [oran]);
  const yorum =
    hafta.tamam_gun >= hafta.hedef_gun
      ? "Bu hafta hedefin tamam, harikaydın!"
      : hafta.tamam_gun > 0
        ? `Bu hafta ${hafta.tamam_gun} gün çalıştın, devam!`
        : "İlk adımla kupalar gelmeye başlar.";

  return (
    <section aria-labelledby="seviye">
      <div className="flex items-center gap-4">
        <KupaCizim
          renk={onceki ? KUPA_RENGI[onceki.kod] : "none"}
          kazanildi={!!onceki}
          className="size-24 shrink-0"
        />
        <div className="min-w-0">
          <h2 id="seviye" className="font-baslik text-2xl leading-tight">
            {onceki ? onceki.ad : "İlk kupana doğru"}
          </h2>
          <p className="mt-1">
            <span className="font-baslik text-4xl tabular-nums">{puan.toLocaleString("tr-TR")}</span>{" "}
            <span className="text-soluk">odak puanı</span>
          </p>
        </div>
      </div>
      <div
        role="meter"
        aria-label={sonraki ? `${sonraki.ad} yolunda` : "Bütün kupalar kazanıldı"}
        aria-valuemin={alt}
        aria-valuemax={sonraki?.esik ?? puan}
        aria-valuenow={puan}
        className="mt-4 h-5 border-2 border-yesil bg-yuzey"
      >
        <div className="h-full bg-fosfor transition-[width] duration-1000 ease-out" style={{ width: `${dolu * 100}%` }} />
      </div>
      <p className="mt-2 text-sm text-soluk">
        {sonraki ? `${sonraki.ad}: ${sonraki.esik - puan} puan kaldı` : "Bütün kupalar senin!"}
      </p>
      <ul className="mt-3 grid grid-cols-6 gap-1 text-center">
        {kupalar.map((k) => (
          <li key={k.kod} title={`${k.ad} · ${k.esik} puan`}>
            <KupaCizim renk={KUPA_RENGI[k.kod]} kazanildi={k.kazanildi} className="mx-auto size-9" />
            <span className={`block text-xs tabular-nums ${k.kazanildi ? "font-bold" : "text-soluk"}`}>{k.esik}</span>
            <span className="sr-only">
              {k.ad}, {k.kazanildi ? "kazanıldı" : "henüz değil"}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center gap-3">
        <Image src="/logo.webp" alt="" width={36} height={36} className="shrink-0 rounded-lg border-2 border-yesil" />
        <p className="-rotate-1 font-el text-xl text-yesil">{yorum}</p>
      </div>
    </section>
  );
}

// Her sınav bir boss kartı: küçük boss, pembe can şeridi (100 - hazırlık), kalan gün ve adım.
function BossKarti({ yol }: { yol: DashboardCevabi["sinav_yollari"][number] }) {
  const can = 100 - yol.hazirlik_yuzdesi;
  return (
    <div className="flex items-center gap-3 rounded-kart border-2 border-cizgi bg-yuzey p-3">
      <BossCizim className="size-16 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="truncate font-bold">
            {yol.ders} <span className="font-normal text-soluk">· {SINAV_ADI[yol.sinav] ?? yol.sinav}</span>
          </h3>
          <p className="shrink-0 font-el text-lg text-yesil">%{yol.hazirlik_yuzdesi} hasar</p>
        </div>
        <div
          role="meter"
          aria-label={`${yol.ders} bossunun kalan canı`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={can}
          className="mt-1.5 h-3 border-2 border-yesil bg-yuzey"
        >
          <div className="h-full bg-mercan" style={{ width: `${can}%` }} />
        </div>
        <p className="mt-1.5 text-sm text-soluk">
          {yol.kalan_gun === 0 ? "Sınav bugün" : `${yol.kalan_gun} gün kaldı`} · {yol.kalan_adim} adım
        </p>
      </div>
    </div>
  );
}

// Bu hafta: hedef gün kadar defter kutucuğu; çalışılan günler fosforla işaretli. Hiçbir şey sıfırlanmaz.
function BuHafta({ hafta }: { hafta: DashboardCevabi["hafta"] }) {
  const { tamam_gun, hedef_gun } = hafta;
  const tamam = tamam_gun >= hedef_gun;
  return (
    <section aria-labelledby="hafta">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="hafta" className="font-baslik text-xl">
          Bu hafta
        </h2>
        <p className="text-sm text-soluk">
          {tamam_gun}/{hedef_gun} gün
        </p>
      </div>
      <ul className="mt-3 flex gap-2" aria-label={`Bu hafta ${hedef_gun} günden ${Math.min(tamam_gun, hedef_gun)}'i tamam`}>
        {Array.from({ length: Math.max(hedef_gun, tamam_gun) }, (_, i) => (
          <li
            key={i}
            className={`grid size-10 place-items-center rounded-md border-2 ${
              i < tamam_gun ? "border-yesil bg-fosfor" : "border-dashed border-yesil-orta bg-yuzey"
            }`}
          >
            {i < tamam_gun && (
              <svg viewBox="0 0 20 20" className="size-6" aria-hidden="true">
                <path d="M4 10.5l4 4 8-9" fill="none" stroke="var(--color-yesil)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-soluk">
        {tamam
          ? "Haftalık hedefin tamam. Bundan sonrası bonus."
          : "Bir gün kaçırırsan hiçbir şey sıfırlanmaz; hafta boyunca tamamlarsın."}
      </p>
    </section>
  );
}

// Rozetler: küçük ızgara; birine dokununca nasıl kazanıldığı altta açılır. Yeni olan fosfor noktayla belli.
function Rozetler({ kazanilan }: { kazanilan: DashboardCevabi["rozetler"] }) {
  const harita = new Map(kazanilan.map((r) => [r.kod, r]));
  const [secili, setSecili] = useState<string | null>(null);
  const acik = ROZETLER.find((r) => r.kod === secili);

  return (
    <section aria-labelledby="rozetler">
      <h2 id="rozetler" className="font-baslik text-xl">
        Rozetler <span className="text-base font-normal text-soluk">· {harita.size}/{ROZETLER.length}</span>
      </h2>
      <ul className="mt-3 grid grid-cols-5 gap-2">
        {ROZETLER.map((r) => {
          const k = harita.get(r.kod);
          return (
            <li key={r.kod}>
              <button
                type="button"
                aria-pressed={secili === r.kod}
                onClick={() => setSecili(secili === r.kod ? null : r.kod)}
                className={`relative flex w-full flex-col items-center rounded-kart border-2 py-2 ${
                  secili === r.kod ? "border-yesil bg-yuzey" : "border-transparent"
                }`}
              >
                <RozetCizim kazanildi={!!k} className="size-11" />
                <span className="sr-only">
                  {r.ad}
                  {k ? (k.yeni ? ", yeni kazanıldı" : ", kazanıldı") : ", henüz değil"}
                </span>
                {k?.yeni && <span aria-hidden className="absolute top-1 right-2 size-3 rounded-full border-2 border-yesil bg-mercan" />}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 min-h-[3rem] text-sm leading-relaxed" aria-live="polite">
        {acik ? (
          <>
            <b>{acik.ad}</b>
            {harita.get(acik.kod)?.yeni && " · yeni"}: {acik.nasil}
          </>
        ) : (
          <span className="text-soluk">Ne olduğunu görmek için bir rozete dokun.</span>
        )}
      </p>
    </section>
  );
}

function Yon({ trend }: { trend: number[] }) {
  if (trend.length < 2) return null;
  const fark = trend.at(-1)! - trend[0];
  if (Math.abs(fark) < 0.02) return null;
  return (
    <span className="ml-1.5 text-base font-bold text-yesil">
      {fark > 0 ? "↑" : "↓"}
      <span className="sr-only">{fark > 0 ? " yükseliyor" : " düşüyor"}</span>
    </span>
  );
}

// Tahmin isabeti eğilimi: soluk çizgi, son nokta vurgulu. Her noktanın değeri üstüne gelince görünür; liste ekran okuyucuya.
function Kivrim({ trend }: { trend: number[] }) {
  if (trend.length < 2) return null;
  const G = 100;
  const Y = 28;
  const x = (i: number) => 4 + (i * (G - 8)) / (trend.length - 1);
  // Eğilim görünsün diye ölçek verinin aralığına göre (en az 20 puanlık pencere).
  const alt = Math.max(0, Math.min(...trend) - 0.05);
  const ust = Math.min(1, Math.max(Math.max(...trend) + 0.05, alt + 0.2));
  const y = (v: number) => 4 + ((ust - v) / (ust - alt)) * (Y - 8);
  return (
    <>
      <svg viewBox={`0 0 ${G} ${Y}`} className="mt-2 h-8 w-full overflow-visible" aria-hidden>
        <polyline
          points={trend.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
          fill="none"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="stroke-soluk"
        />
        {trend.map((v, i) => (
          <g key={i}>
            <circle cx={x(i)} cy={y(v)} r="8" fill="transparent">
              <title>{`${i + 1}. dönem: ${yuzde(v)}`}</title>
            </circle>
            {i === trend.length - 1 && <circle cx={x(i)} cy={y(v)} r="3.5" className="fill-yesil" />}
          </g>
        ))}
      </svg>
      <p className="sr-only">Eğilim: {trend.map(yuzde).join(", ")}</p>
    </>
  );
}

// KVKK md. 5 (rızayı geri alma) ve md. 7/11 (silme). Uygulama rıza olmadan plan kuramadığı için
// rızayı geri almak da hesabı siler; kullanıcıya bu açıkça söylenir.
const ONAY_METNI = {
  riza: "Planı yurt dışındaki yapay zekâ modelleri hazırladığı için rıza olmadan uygulama çalışamıyor. Rızanı geri alırsan hesabın, PDF'lerin ve bütün çalışma kayıtların kalıcı silinir.",
  sil: "Hesabın, PDF'lerin ve bütün çalışma kayıtların kalıcı silinir. Bu geri alınamaz.",
};

function Verilerim() {
  const router = useRouter();
  const [soru, setSoru] = useState<keyof typeof ONAY_METNI | null>(null);
  const [mesgul, setMesgul] = useState(false);
  const [hata, setHata] = useState<string>();

  async function sil() {
    setMesgul(true);
    setHata(undefined);
    try {
      const id = kullaniciIdOku();
      if (id) await api.sil(id);
      yerelVeriyiSil();
      router.replace("/kurulum");
    } catch (h) {
      setHata((h as Error).message);
      setMesgul(false);
    }
  }

  return (
    <section aria-labelledby="verilerim" className="mt-6 flex flex-col gap-2 border-t-2 border-dashed border-cizgi pt-5 text-sm">
      <h2 id="verilerim" className="font-bold">
        Verilerin ve rızan
      </h2>
      {soru ? (
        <div role="alertdialog" aria-labelledby="sil-soru" className="flex flex-col gap-3">
          <p id="sil-soru">{ONAY_METNI[soru]}</p>
          {hata && <p className="text-sm text-hata">{hata}</p>}
          <div className="flex gap-3">
            <button type="button" onClick={sil} disabled={mesgul} className="rounded-kart bg-yesil-koyu px-4 py-2 font-bold text-white disabled:opacity-50">
              {mesgul ? "Siliniyor…" : "Evet, kalıcı sil"}
            </button>
            <button type="button" onClick={() => setSoru(null)} disabled={mesgul} className="px-4 py-2 text-soluk underline">
              Vazgeç
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <button type="button" onClick={() => setSoru("riza")} className="py-2 text-soluk underline">
            Rızamı geri al
          </button>
          <button type="button" onClick={() => setSoru("sil")} className="py-2 font-bold underline">
            Verilerimi sil
          </button>
        </div>
      )}
    </section>
  );
}
