"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AltMenu } from "@/components/AltMenu";
import { api } from "@/lib/api";
import { kullaniciIdOku, yerelVeriyiSil } from "@/lib/kullanici";
import type { DashboardCevabi, Kupa } from "@/lib/tipler";

// Backend'deki rozetlerin tamamı (backend/lib/oyun.ts). Cevap yalnızca kazanılanları döner;
// kazanılmayanlar soluk gösterilir ki öğrenci neyin peşinde olduğunu görsün.
const ROZETLER: { kod: string; ad: string; nasil: string }[] = [
  { kod: "ilk_adim", ad: "İlk adım", nasil: "İlk adımını bitir" },
  { kod: "dagildi_ama_bitirdi", ad: "Dağıldı ama bitirdi", nasil: "\"Odağım dağıldı\" dedikten sonra adımı bitir" },
  { kod: "geri_donus", ad: "Geri dönüş", nasil: "Kaçırdığın bir adımı sonraki günlerde bitir" },
  { kod: "sabah_kusu", ad: "Sabah kuşu", nasil: "Sabah erken bir adım bitir" },
  { kod: "tahmin_ustasi", ad: "Tahmin ustası", nasil: "Üst üste 3 adımda süreyi isabetli tahmin et" },
];
const SINAV_ADI: Record<string, string> = { vize: "Vize", final: "Final", quiz: "Quiz", odev: "Ödev" };
const yuzde = (x: number) => `%${Math.round(x * 100)}`;

// İlerleme (#16): odak puanı, haftalık hedef, sınav yolları, tahmin isabeti, verimli saat, rozetler.
// Bilerek yok: sıralama tablosu, puan kaybı, sıfırlanan seri (uygulama-akisi.md §7).
export default function Ilerleme() {
  const [veri, setVeri] = useState<DashboardCevabi | null>(null);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    api.dashboard(kullaniciIdOku() ?? "").then(setVeri, (h: Error) => setHata(h.message));
  }, []);

  return (
    <>
      <main className="flex flex-1 flex-col gap-5 px-6 pt-8 pb-6">
        <h1 className="font-baslik text-[28px] font-semibold">İlerleme</h1>
        {!veri && !hata && <p className="text-soluk">Hazırlanıyor…</p>}
        {hata && <p className="rounded-kart border border-cizgi bg-yuzey p-4">{hata}</p>}
        {veri && <Panel veri={veri} />}
        <Verilerim />
      </main>
      <AltMenu />
    </>
  );
}

function Panel({ veri }: { veri: DashboardCevabi }) {
  const kazanilan = new Map(veri.rozetler.map((r) => [r.kod, r]));
  const { tamam_gun, hedef_gun } = veri.hafta;

  return (
    <>
      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-kart border border-cizgi bg-yuzey p-4">
          <p className="text-sm text-soluk">Odak puanı</p>
          <p className="mt-1 font-baslik text-[36px] leading-none font-semibold">{veri.odak_puani.toLocaleString("tr-TR")}</p>
        </div>
        <div className="flex items-center gap-3 rounded-kart border border-cizgi bg-yuzey p-4">
          <Halka tamam={tamam_gun} hedef={hedef_gun} />
          <div>
            <p className="text-sm text-soluk">Bu hafta</p>
            <p className="font-bold">
              {tamam_gun}/{hedef_gun} gün
            </p>
          </div>
        </div>
      </section>
      <p className="-mt-2 text-sm text-soluk">
        {tamam_gun >= hedef_gun
          ? "Haftalık hedefin tamam. Bundan sonrası bonus."
          : "Bir gün kaçırırsan hiçbir şey sıfırlanmaz; hafta boyunca tamamlarsın."}
      </p>

      <KupaBari puan={veri.odak_puani} kupalar={veri.kupalar} />

      <section aria-labelledby="yollar" className="flex flex-col gap-3">
        <h2 id="yollar" className="font-bold">
          Sınava giden yol
        </h2>
        {veri.sinav_yollari.length === 0 && <p className="text-soluk">Yaklaşan sınav yok.</p>}
        {veri.sinav_yollari.map((y) => (
          <div key={`${y.ders}-${y.sinav}`} className="rounded-kart border border-cizgi bg-yuzey p-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-bold">
                {y.ders} <span className="font-normal text-soluk">· {SINAV_ADI[y.sinav] ?? y.sinav}</span>
              </p>
              <p className="text-lg font-bold">%{y.hazirlik_yuzdesi}</p>
            </div>
            <div
              role="meter"
              aria-label={`${y.ders} hazırlık`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={y.hazirlik_yuzdesi}
              className="mt-2 h-2 overflow-hidden rounded-full bg-yesil-acik"
            >
              <div className="h-full rounded-full bg-yesil" style={{ width: `${y.hazirlik_yuzdesi}%` }} />
            </div>
            <p className="mt-2 text-sm text-soluk">
              {y.kalan_gun === 0 ? "Sınav bugün" : `${y.kalan_gun} gün kaldı`} · {y.kalan_adim} adım
            </p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-2 gap-3">
        <div className="rounded-kart border border-cizgi bg-yuzey p-4">
          <p className="text-sm text-soluk">Tahmin isabetin</p>
          {veri.tahmin_isabeti.simdi == null ? (
            <p className="mt-1 text-sm">Adıma başlarken süre tahmin et; birkaç adımda burada görünür.</p>
          ) : (
            <>
              <p className="mt-1 text-2xl font-bold">
                {yuzde(veri.tahmin_isabeti.simdi)}
                <Yon trend={veri.tahmin_isabeti.trend} />
              </p>
              <Kivrim trend={veri.tahmin_isabeti.trend} />
            </>
          )}
        </div>
        <div className="rounded-kart border border-cizgi bg-yuzey p-4">
          <p className="text-sm text-soluk">En verimli saatin</p>
          {veri.verimli_saat ? (
            <p className="mt-1 text-xl font-bold whitespace-nowrap">{veri.verimli_saat}</p>
          ) : (
            <p className="mt-1 text-sm">3 adım bitirince çıkar.</p>
          )}
        </div>
      </section>

      <section aria-labelledby="rozetler" className="flex flex-col gap-3">
        <h2 id="rozetler" className="font-bold">
          Rozetler <span className="font-normal text-soluk">· {kazanilan.size}/{ROZETLER.length}</span>
        </h2>
        <ul className="flex flex-col gap-2">
          {ROZETLER.map((r) => {
            const k = kazanilan.get(r.kod);
            return (
              <li
                key={r.kod}
                className={`flex items-center gap-3 rounded-kart border px-4 py-3 ${
                  k ? "border-yesil-orta bg-yesil-acik" : "border-dashed border-cizgi bg-yuzey"
                }`}
              >
                <span aria-hidden className={`text-2xl ${k ? "" : "opacity-30 grayscale"}`}>
                  🏅
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">
                    {r.ad}
                    <span className="sr-only">{k ? " (kazanıldı)" : " (henüz değil)"}</span>
                  </p>
                  <p className="text-sm text-soluk">{r.nasil}</p>
                </div>
                {k?.yeni && <span className="rounded-full bg-yesil px-2 py-0.5 text-xs font-bold text-white">Yeni</span>}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

const KUPA_SIMGE: Record<string, string> = { bronz: "🥉", gumus: "🥈", altin: "🥇", platin: "🏆", elmas: "💎", efsane: "👑" };

// Kupa barı: son kazanılan kupadan sıradakine giden yol. Odak puanı hiç düşmediği için bar da hiç geri gitmez.
function KupaBari({ puan, kupalar }: { puan: number; kupalar: Kupa[] }) {
  const sonraki = kupalar.find((k) => !k.kazanildi);
  const onceki = kupalar.filter((k) => k.kazanildi).at(-1);
  const alt = onceki?.esik ?? 0;
  const oran = sonraki ? Math.min(1, (puan - alt) / (sonraki.esik - alt)) : 1;
  const [dolu, setDolu] = useState(0);
  // Ekran açılınca bar boştan dolsun.
  useEffect(() => {
    const t = setTimeout(() => setDolu(oran), 50);
    return () => clearTimeout(t);
  }, [oran]);

  return (
    <section aria-labelledby="kupalar" className="rounded-kart border border-cizgi bg-yuzey p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="kupalar" className="font-bold">
          {onceki ? `${KUPA_SIMGE[onceki.kod] ?? "🏆"} ${onceki.ad}` : "İlk kupana doğru"}
        </h2>
        <p className="text-sm text-soluk">
          {sonraki ? `${sonraki.ad}: ${sonraki.esik - puan} puan kaldı` : "Bütün kupalar senin!"}
        </p>
      </div>
      <div
        role="meter"
        aria-label={sonraki ? `${sonraki.ad} yolunda` : "Bütün kupalar kazanıldı"}
        aria-valuemin={alt}
        aria-valuemax={sonraki?.esik ?? puan}
        aria-valuenow={puan}
        className="mt-3 h-4 overflow-hidden rounded-full bg-yesil-acik"
      >
        <div
          className="h-full rounded-full bg-yesil transition-[width] duration-1000 ease-out"
          style={{ width: `${dolu * 100}%` }}
        />
      </div>
      <ul className="mt-4 grid grid-cols-6 gap-1 text-center">
        {kupalar.map((k) => (
          <li key={k.kod} title={`${k.ad} · ${k.esik} puan`}>
            <span aria-hidden className={`block text-2xl ${k.kazanildi ? "" : "opacity-25 grayscale"}`}>
              {KUPA_SIMGE[k.kod] ?? "🏆"}
            </span>
            <span className={`block text-[11px] ${k.kazanildi ? "font-bold" : "text-soluk"}`}>{k.esik}</span>
            <span className="sr-only">
              {k.ad}, {k.esik} puan, {k.kazanildi ? "kazanıldı" : "henüz değil"}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Haftalık hedef halkası: tamamlanan gün / hedef gün. İz rengi dolgunun açık tonu.
function Halka({ tamam, hedef }: { tamam: number; hedef: number }) {
  const r = 20;
  const cevre = 2 * Math.PI * r;
  const oran = hedef > 0 ? Math.min(1, tamam / hedef) : 0;
  return (
    <svg viewBox="0 0 48 48" className="size-12 shrink-0 -rotate-90" role="img" aria-label={`Bu hafta ${hedef} günden ${tamam}'i tamam`}>
      <circle cx="24" cy="24" r={r} fill="none" strokeWidth="6" className="stroke-yesil-acik" />
      {oran > 0 && (
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${oran * cevre} ${cevre}`}
          className="stroke-yesil"
        />
      )}
    </svg>
  );
}

function Yon({ trend }: { trend: number[] }) {
  if (trend.length < 2) return null;
  const fark = trend.at(-1)! - trend[0];
  if (Math.abs(fark) < 0.02) return null;
  return (
    <span className="ml-1.5 text-base font-bold text-yesil-koyu">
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
    <section aria-labelledby="verilerim" className="mt-4 flex flex-col gap-3 rounded-kart border border-cizgi bg-yuzey p-4">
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
