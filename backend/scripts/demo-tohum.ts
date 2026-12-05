// Demo tohum verisi üreticisi (#9). Puanları gerçek oyun kurallarıyla (lib/oyun.ts) hesaplar ve
// supabase/seed/demo.sql dosyasını üretir. Tarihler "bugün"e göre görelidir: SQL her çalıştırıldığında
// geçmiş, o günün 14 gün öncesine yerleşir. Tekrar çalıştırmak güvenli: önce demo kullanıcısını siler.
//
// Üretmek (repo kökünden):  node backend/scripts/demo-tohum.ts > supabase/seed/demo.sql
// Yüklemek: SQL'i Supabase SQL Editor'de (ya da MCP execute_sql ile) çalıştırın.

import assert from 'node:assert/strict';
import { adimPuani, rozetler, tahminIsabeti, verimliSaat } from '../lib/oyun.ts';
import type { BitenAdim } from '../lib/oyun.ts';

export const DEMO_KULLANICI = 'de300000-0000-4000-8000-000000000001';

type Gecmis = {
  gunOnce: number; // kaç gün önce bitti
  saat: string; // Türkiye saatiyle bitiş, 'SS:DD'
  tahmin: number; // öğrencinin tahmini (dk)
  gercek: number; // gerçek süre (dk)
  dagildi?: number;
  surpriz?: boolean;
  planlananGunOnce?: number; // farklıysa: planlandığı gün (geri dönüş)
};
// Soru: [soru, [doğru şık, yanlış, yanlış, yanlış], öğrencinin seçtiği şıkkın bu listedeki sırası, açıklama]
type Soru = [string, [string, string, string, string], number, string];
type Adim = { metin: string; tur: 'oku' | 'ozetle' | 'soru_coz' | 'tekrar'; dk: number; zorluk: number; sayfalar: string; gecmis?: Gecmis; kacirildi?: true; quiz?: Soru[] };
type Konu = { ad: string; onem: number; adimlar: Adim[] };
type Ders = { ad: string; renk: string; sinavlar: { tur: string; gunSonra: number }[]; konular: Konu[] };

const oku = (sayfalar: string, metin: string, ek: Partial<Adim> = {}): Adim => ({ metin, tur: 'oku', dk: 15, zorluk: 2, sayfalar, ...ek });
const ozetle = (sayfalar: string, metin: string, ek: Partial<Adim> = {}): Adim => ({ metin, tur: 'ozetle', dk: 15, zorluk: 2, sayfalar, ...ek });
const coz = (sayfalar: string, metin: string, ek: Partial<Adim> = {}): Adim => ({ metin, tur: 'soru_coz', dk: 15, zorluk: 3, sayfalar, ...ek });
const g = (gunOnce: number, saat: string, tahmin: number, gercek: number, ek: Partial<Gecmis> = {}): Gecmis => ({ gunOnce, saat, tahmin, gercek, ...ek });

const DERSLER: Ders[] = [
  {
    ad: 'Mikroiktisat',
    renk: '#2f7a4d',
    sinavlar: [{ tur: 'vize', gunSonra: 10 }, { tur: 'final', gunSonra: 45 }],
    konular: [
      {
        ad: 'Talep, arz ve piyasa dengesi', onem: 3, adimlar: [
          oku('1-8', "Slayt 1-8'i oku, talep kanununu bir cümleyle kendi kelimelerinle yaz", { gecmis: g(13, '20:30', 10, 22) }),
          oku('9-16', "Slayt 9-16'yı oku, talep eğrisinin kaymasıyla eğri üzerinde hareketi ayıran 2 örnek yaz", { gecmis: g(13, '21:10', 15, 25) }),
          ozetle('17-24', "Slayt 17-24'ü oku, piyasa dengesini gösteren grafiği kendin çiz", { dk: 10, gecmis: g(12, '19:00', 10, 18) }),
          coz('24', 'Arz-talep dengesinden 3 soru çöz', {
            gecmis: g(11, '20:00', 15, 24, { dagildi: 1 }),
            quiz: [
              ['Bir malın fiyatı artarken talep edilen miktar azalıyorsa bu hangi kavramla açıklanır?', ['Talep kanunu', 'Arz kanunu', 'Piyasa dengesi', 'Gelir etkisi'], 0, 'Talep kanunu: diğer her şey sabitken fiyat artınca talep edilen miktar azalır.'],
              ['Tüketicilerin geliri artarsa normal bir malın talep eğrisine ne olur?', ['Sağa kayar', 'Sola kayar', 'Eğri üzerinde aşağı hareket olur', 'Değişmez'], 2, 'Gelir, fiyat dışı bir etkendir; normal malda talep eğrisini sağa kaydırır. Eğri üzerindeki hareket yalnızca malın kendi fiyatı değişince olur.'],
              ['Piyasa fiyatı denge fiyatının üstündeyse ne oluşur?', ['Arz fazlası', 'Talep fazlası', 'Denge', 'Kıtlık'], 1, 'Fiyat dengenin üstündeyse arz edilen miktar talep edilenden fazladır: arz fazlası oluşur ve fiyat düşme eğilimine girer.'],
            ],
          }),
          { metin: 'Talep, arz ve esneklik quizlerini tekrar çöz', tur: 'tekrar', dk: 15, zorluk: 2, sayfalar: '1-46' },
        ],
      },
      {
        ad: 'Esneklikler', onem: 3, adimlar: [
          oku('25-32', "Slayt 25-32'yi oku, talep esnekliği formülünü kendi cümlenle yaz", { gecmis: g(10, '18:30', 20, 26) }),
          oku('33-38', "Slayt 33-38'i oku, esnek ve esnek olmayan talebe birer günlük hayat örneği yaz", { dk: 10, gecmis: g(8, '09:40', 15, 14, { planlananGunOnce: 9 }) }),
          ozetle('39-46', "Slayt 39-46'yı oku, gelir ve çapraz esnekliği bir tabloda karşılaştır", { gecmis: g(8, '10:30', 20, 17) }),
          coz('46', 'Esneklik hesaplama sorularından 3 tane çöz', {
            gecmis: g(7, '11:00', 20, 28, { dagildi: 2 }),
            quiz: [
              ['Fiyat %10 artınca talep edilen miktar %20 azalıyorsa talebin fiyat esnekliği (mutlak değer) kaçtır?', ['2', '0,5', '20', '10'], 0, 'Esneklik = %20 / %10 = 2. 1\'den büyük olduğu için talep esnektir.'],
              ['Talep esnekliği 1\'den küçükse fiyat artışı toplam harcamayı nasıl etkiler?', ['Artırır', 'Azaltır', 'Değiştirmez', 'Sıfırlar'], 0, 'Esnek olmayan talepte miktar, fiyattan daha az oranda düşer; toplam harcama (fiyat × miktar) artar.'],
              ['İki malın çapraz esnekliği pozitifse bu mallar için ne söylenir?', ['Birbirinin ikamesidir', 'Tamamlayıcıdır', 'Bağımsızdır', 'Düşük maldır'], 1, 'Birinin fiyatı artınca diğerinin talebi artıyorsa mallar birbirinin ikamesidir; ör. çay ve kahve.'],
            ],
          }),
        ],
      },
      {
        ad: 'Tüketici teorisi: fayda ve kayıtsızlık eğrileri', onem: 3, adimlar: [
          oku('47-54', "Slayt 47-54'ü oku, toplam ve marjinal faydayı bir örnekle açıkla", { gecmis: g(6, '10:15', 15, 19, { surpriz: true }) }),
          oku('55-62', "Slayt 55-62'yi oku, kayıtsızlık eğrisinin 3 özelliğini madde madde yaz", { gecmis: g(4, '10:45', 20, 21) }),
          ozetle('63-68', "Slayt 63-68'i oku, marjinal ikame oranını tek cümleyle tanımla", { dk: 10, gecmis: g(4, '11:30', 15, 13) }),
          coz('68', 'Kayıtsızlık eğrileriyle ilgili 3 soru çöz', {
            gecmis: g(3, '10:20', 20, 22),
            quiz: [
              ['Kayıtsızlık eğrisi üzerindeki bütün noktalar için ne doğrudur?', ['Tüketiciye aynı faydayı sağlar', 'Aynı maliyete sahiptir', 'Aynı miktarda mal içerir', 'Bütçe doğrusunun üzerindedir'], 0, 'Kayıtsızlık eğrisi, tüketiciye aynı fayda düzeyini sağlayan mal bileşimlerini gösterir.'],
              ['Kayıtsızlık eğrileri neden birbirini kesmez?', ['Kesişselerdi tercihler tutarsız olurdu', 'Bütçe buna izin vermez', 'Eğimleri hep aynıdır', 'Fiyatlar sabittir'], 0, 'Kesişen iki eğri aynı noktaya iki farklı fayda düzeyi vermek demektir; bu, "daha çok daha iyidir" varsayımıyla çelişir.'],
              ['Marjinal ikame oranı neyi gösterir?', ['Bir maldan bir birim fazlası için vazgeçilmeye razı olunan diğer mal miktarını', 'İki malın fiyat oranını', 'Toplam faydayı', 'Gelirdeki değişimi'], 0, 'MİO, tüketicinin aynı faydada kalarak bir malın bir birimi için diğer maldan ne kadar vazgeçmeye razı olduğudur; kayıtsızlık eğrisinin eğimidir.'],
            ],
          }),
        ],
      },
      {
        ad: 'Bütçe kısıtı ve tüketici dengesi', onem: 2, adimlar: [
          oku('69-76', "Slayt 69-76'yı oku, bütçe doğrusunun eğimini formülle yaz", { gecmis: g(2, '10:50', 20, 26, { dagildi: 1 }) }),
          oku('77-84', "Slayt 77-84'ü oku, tüketici dengesinin koşulunu grafikte işaretle", { kacirildi: true }),
          coz('84', 'Bütçe kısıtı sorularından 3 tane çöz'),
        ],
      },
      {
        ad: 'Üretim teorisi', onem: 2, adimlar: [
          oku('85-92', "Slayt 85-92'yi oku, kısa ve uzun dönem arasındaki farkı 2 cümleyle yaz"),
          oku('93-102', "Slayt 93-102'yi oku, azalan verimler yasasını bir fabrika örneğiyle anlat"),
          coz('102', 'Üretim fonksiyonu sorularından 3 tane çöz'),
        ],
      },
      {
        ad: 'Maliyet teorisi', onem: 3, adimlar: [
          oku('103-110', "Slayt 103-110'u oku, sabit ve değişken maliyete ikişer örnek yaz"),
          oku('111-118', "Slayt 111-118'i oku, ortalama ve marjinal maliyet eğrilerini çiz"),
          ozetle('119-124', "Slayt 119-124'ü oku, maliyet türlerini tek sayfalık bir tabloya dök"),
          coz('124', 'Maliyet hesaplama sorularından 3 tane çöz'),
          { metin: 'Tüketici teorisi ve maliyet quizlerini tekrar çöz', tur: 'tekrar', dk: 15, zorluk: 2, sayfalar: '47-124' },
        ],
      },
    ],
  },
  {
    ad: 'İstatistik',
    renk: '#3b6ea5',
    sinavlar: [{ tur: 'vize', gunSonra: 14 }],
    konular: [
      {
        ad: 'Merkezi eğilim ölçüleri', onem: 3, adimlar: [
          oku('1-10', "Ders notu s. 1-10'u oku, ortalama, medyan ve modu birer örnekle yaz", { gecmis: g(9, '16:00', 15, 18) }),
          coz('11-12', 'Merkezi eğilim sorularından 3 tane çöz', { gecmis: g(5, '15:00', 15, 16) }),
        ],
      },
      {
        ad: 'Dağılım ölçüleri', onem: 3, adimlar: [
          oku('13-22', "Ders notu s. 13-22'yi oku, varyans ve standart sapmanın farkını yaz"),
          coz('23-24', 'Standart sapma hesaplama sorularından 3 tane çöz'),
        ],
      },
      {
        ad: 'Olasılığa giriş', onem: 2, adimlar: [
          oku('25-34', "Ders notu s. 25-34'ü oku, bağımsız ve ayrık olayları birer örnekle açıkla"),
          oku('35-40', "Ders notu s. 35-40'ı oku, koşullu olasılık formülünü kendi cümlenle yaz"),
          coz('41-42', 'Olasılık sorularından 3 tane çöz'),
        ],
      },
    ],
  },
];

// --- SQL üretimi ---
const q = (s: string) => `'${s.replaceAll("'", "''")}'`;
const an = (gunOnce: number, saat: string) => `((bugun - ${gunOnce}) + time ${q(saat)}) at time zone 'Europe/Istanbul'`;

const satirlar: string[] = [];
const yaz = (s: string) => satirlar.push(s);
const kontrol: BitenAdim[] = [];
let soruNo = 0;

yaz('-- ÜRETİLMİŞ DOSYA: elle değiştirmeyin. Kaynak: backend/scripts/demo-tohum.ts');
yaz(`-- Demo kullanıcısı: ${DEMO_KULLANICI}`);
yaz('do $$');
yaz('declare');
yaz("  bugun date := (now() at time zone 'Europe/Istanbul')::date;");
yaz('  v_ders uuid; v_sinav uuid; v_konu uuid; v_adim uuid;');
yaz('begin');
yaz(`  delete from public.kullanicilar where id = ${q(DEMO_KULLANICI)};`);
yaz(`  insert into public.kullanicilar (id, ad, eposta, riza_surumu, gunluk_dakika, uygun_gunler, verimli_saatler, haftalik_hedef_gun)`);
yaz(`  values (${q(DEMO_KULLANICI)}, 'Ayşe', 'demo@tearapart.test', 'demo-v1', 60, '{1,2,3,4,5,6,7}', 'sabah', 4);`);

for (const ders of DERSLER) {
  yaz(`  insert into public.dersler (kullanici_id, ad, renk) values (${q(DEMO_KULLANICI)}, ${q(ders.ad)}, ${q(ders.renk)}) returning id into v_ders;`);
  // Konular ilk sınava (vize) bağlanır.
  ders.sinavlar.forEach((s, i) => {
    const hedef = i === 0 ? ' returning id into v_sinav' : '';
    yaz(`  insert into public.sinavlar (ders_id, tur, tarih) values (v_ders, ${q(s.tur)}, bugun + ${s.gunSonra})${hedef};`);
  });
  ders.konular.forEach((konu, ki) => {
    yaz(`  insert into public.konular (ders_id, sinav_id, ad, sira, onem) values (v_ders, v_sinav, ${q(konu.ad)}, ${ki + 1}, ${konu.onem}) returning id into v_konu;`);
    konu.adimlar.forEach((a, ai) => {
      const s = a.gecmis;
      let ek = '';
      if (s) {
        const isabet = tahminIsabeti(s.tahmin, s.gercek)!;
        const p = adimPuani({ tahminIsabeti: isabet, dagildiSayisi: s.dagildi ?? 0 }, () => (s.surpriz ? 0 : 0.99));
        const bitti = an(s.gunOnce, s.saat);
        ek = `, 'bitti', bugun - ${s.planlananGunOnce ?? s.gunOnce}, ${s.tahmin}, ${bitti} - interval '${s.gercek} minutes', ${bitti}, ${s.dagildi ?? 0}, ${p.puan}, ${p.bonus_puan}`;
        const yerel = new Date(Date.UTC(2026, 11, 20 - s.gunOnce, ...s.saat.split(':').map(Number)) - 3 * 3_600_000);
        kontrol.push({
          bittiAt: yerel.toISOString(),
          planlananGun: s.planlananGunOnce ? new Date(Date.UTC(2026, 11, 20 - s.planlananGunOnce)).toISOString().slice(0, 10) : null,
          dagildiSayisi: s.dagildi ?? 0,
          tahminIsabeti: isabet,
        });
      } else if (a.kacirildi) {
        ek = `, 'bekliyor', bugun - 1, null, null, null, 0, 0, 0`;
      } else {
        ek = `, 'bekliyor', null, null, null, null, 0, 0, 0`;
      }
      yaz(`  insert into public.adimlar (kullanici_id, konu_id, metin, tur, ai_tahmini_dk, zorluk, sayfalar, sira, durum, planlanan_gun, kullanici_tahmini_dk, basladi_at, bitti_at, dagildi_sayisi, puan, bonus_puan)`);
      yaz(`  values (${q(DEMO_KULLANICI)}, v_konu, ${q(a.metin)}, ${q(a.tur)}, ${a.dk}, ${a.zorluk}, ${q(a.sayfalar)}, ${ai + 1}${ek}) returning id into v_adim;`);
      for (const [soru, secenekler, secilen, aciklama] of a.quiz ?? []) {
        // Doğru şık hep başta olmasın: şıkları soru sırasına göre döndür.
        const k = soruNo++ % 4;
        const dondurulmus = secenekler.map((_, i) => secenekler[(i - k + 4) % 4]);
        yaz(`  insert into public.quiz_sorulari (adim_id, soru, secenekler, dogru_index, aciklama, secilen_index)`);
        yaz(`  values (v_adim, ${q(soru)}, ${q(JSON.stringify(dondurulmus))}::jsonb, ${k}, ${q(aciklama)}, ${(secilen + k) % 4});`);
      }
    });
  });
}
yaz('end $$;');

// Öz-kontrol: demo geçmişi dashboard'da anlatmak istediğimiz hikâyeyi gösteriyor mu?
const sirali = [...kontrol].sort((a, b) => a.bittiAt.localeCompare(b.bittiAt));
assert.deepEqual(
  rozetler(kontrol, new Date('2026-12-20T12:00:00Z')).map((r) => r.kod),
  ['ilk_adim', 'dagildi_ama_bitirdi', 'geri_donus', 'sabah_kusu', 'tahmin_ustasi'],
  'demo bütün rozetleri kazanmalı',
);
assert.equal(verimliSaat(kontrol), '10:00-12:00');
assert.ok(sirali[0].tahminIsabeti! < 0.6 && sirali.at(-1)!.tahminIsabeti! > 0.7, 'tahmin isabeti zamanla artmalı');

console.log(satirlar.join('\n'));
console.error(`demo-tohum: ${DERSLER.length} ders, ${DERSLER.flatMap((d) => d.konular).length} konu, ${DERSLER.flatMap((d) => d.konular.flatMap((k) => k.adimlar)).length} adım, ${kontrol.length} bitmiş, ${soruNo} quiz sorusu; öz-kontrol geçti`);
