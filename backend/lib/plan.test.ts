import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bugunCevabi, planiHesapla, planMesaji, takvimCevabi } from './plan.ts';
import type { BekleyenAdim, PlanVerisi } from './plan.ts';

// 2026-12-07 pazartesi. Günde 60 dk → %80 = 48 dk.
const adim = (id: string, sira: number, ek: Partial<BekleyenAdim> = {}): BekleyenAdim => ({
  id, ders: 'Mikroiktisat', konu: 'Esneklik', metin: `Adım ${id}`, tur: 'oku', ai_tahmini_dk: 15, sayfalar: '1-8',
  sinav_id: 'vize', sira, durum: 'bekliyor', planlanan_gun: null, ...ek,
});
const veri = (bekleyenler: BekleyenAdim[], ek: Partial<PlanVerisi> = {}): PlanVerisi => ({
  kullanici: { gunluk_dakika: 60, uygun_gunler: [1, 2, 3, 4, 5, 6, 7] },
  sinavlar: [
    { id: 'eski', ders: 'Mikroiktisat', tur: 'quiz', tarih: '2026-12-01' },
    { id: 'vize', ders: 'Mikroiktisat', tur: 'vize', tarih: '2026-12-10' },
  ],
  bekleyenler,
  bitenler: [],
  ...ek,
});

test('takvim: günlere yerleşir, sırayla döner; geçmiş sınav ve sığmayan adım görünmez', () => {
  // Normal adımlar en geç 8'inde biter: 7'si 3 adım, 8'i 3 adım; 7. adım sığmaz.
  const bekleyenler = [7, 1, 2, 3, 4, 5, 6].map((i) => adim(`a${i}`, 1000 + i));
  const cevap = takvimCevabi(planiHesapla(veri(bekleyenler), '2026-12-07'));
  assert.equal(cevap.bugun, '2026-12-07');
  assert.deepEqual(cevap.sinavlar, [{ ders: 'Mikroiktisat', tur: 'vize', tarih: '2026-12-10' }]);
  assert.deepEqual(cevap.adimlar.map((a) => `${a.id}@${a.planlanan_gun.slice(8)}`), ['a1@07', 'a2@07', 'a3@07', 'a4@08', 'a5@08', 'a6@08']);
  assert.deepEqual(Object.keys(cevap.adimlar[0]).sort(), ['ai_tahmini_dk', 'ders', 'id', 'metin', 'planlanan_gun', 'tur']);
});

test('küçültülmüş adım ana adımın önüne geçer', () => {
  const bekleyenler = [adim('ana', 1001, { durum: 'basladi' }), adim('kucuk', 1000.5, { ai_tahmini_dk: 5 }), adim('sonraki', 1002)];
  const cevap = takvimCevabi(planiHesapla(veri(bekleyenler), '2026-12-07'));
  assert.deepEqual(cevap.adimlar.map((a) => a.id), ['kucuk', 'ana', 'sonraki']);
});

test('kişisel katsayı son bitenlerden hesaplanır ve planı etkiler', () => {
  const yavas = Array.from({ length: 3 }, () => ({ aiTahminiDk: 15, gercekDk: 30 })); // katsayı 2 → adım 30 dk
  const plan = planiHesapla(veri([adim('a', 1001), adim('b', 1002)], { bitenler: yavas }), '2026-12-07');
  assert.deepEqual(plan.yerlesim, { a: '2026-12-07', b: '2026-12-08' });
});

test('dünden kalan adım kaçırılan gün olarak işaretlenir', () => {
  const plan = planiHesapla(veri([adim('a', 1001, { planlanan_gun: '2026-12-06' })]), '2026-12-07');
  assert.equal(plan.kacirilanVar, true);
  assert.equal(plan.yerlesim.a, '2026-12-07');
});

test('aynı günde sınavı yakın olan dersin adımı önce gelir (sıra numarasından bağımsız)', () => {
  const bekleyenler = [
    adim('ist', 1001, { ders: 'İstatistik', sinav_id: 'ist' }),
    adim('mikro', 4002),
  ];
  const v = veri(bekleyenler, {
    sinavlar: [
      { id: 'vize', ders: 'Mikroiktisat', tur: 'vize', tarih: '2026-12-10' },
      { id: 'ist', ders: 'İstatistik', tur: 'vize', tarih: '2026-12-14' },
    ],
  });
  const plan = planiHesapla(v, '2026-12-07');
  assert.deepEqual(takvimCevabi(plan).adimlar.map((a) => a.id), ['mikro', 'ist']);
  assert.equal(bugunCevabi(plan).siradaki?.id, 'mikro');
});

test('bugün cevabı: sıradaki, bugünün listesi, toplam süre', () => {
  const bekleyenler = [1, 2, 3, 4].map((i) => adim(`a${i}`, 1000 + i, { ai_tahmini_dk: i === 4 ? 10 : 15 }));
  const c = bugunCevabi(planiHesapla(veri(bekleyenler), '2026-12-07'));
  assert.deepEqual(c.siradaki, {
    id: 'a1', ders: 'Mikroiktisat', konu: 'Esneklik', metin: 'Adım a1', tur: 'oku', ai_tahmini_dk: 15, sayfalar: '1-8',
  });
  assert.deepEqual(c.bugun.map((a) => a.id), ['a1', 'a2', 'a3']); // 4. adım 48 dk'ya sığmaz
  assert.equal(c.toplam_dk, 45);
  assert.equal(c.plan_mesaji, null);
  assert.equal(c.sigmiyor, null);
});

test('düşük enerji yalnızca işaretlendiği gün geçerli', () => {
  const bekleyenler = [1, 2, 3].map((i) => adim(`a${i}`, 1000 + i));
  const v = veri(bekleyenler);
  const dusuk = { ...v, kullanici: { ...v.kullanici, dusuk_enerji_gun: '2026-12-07' } };
  const bugun = bugunCevabi(planiHesapla(dusuk, '2026-12-07'));
  assert.equal(bugun.dusuk_enerji, true);
  assert.deepEqual(bugun.bugun.map((a) => a.id), ['a1']); // 24 dk
  const yarin = bugunCevabi(planiHesapla(dusuk, '2026-12-08'));
  assert.equal(yarin.dusuk_enerji, false);
  assert.equal(yarin.bugun.length, 3);
});

test('bugüne adım kalmadıysa sıradaki null', () => {
  const uzak = { sinavlar: [{ id: 'vize', ders: 'Mikroiktisat', tur: 'vize', tarih: '2026-12-17' }] };
  const c = bugunCevabi(planiHesapla(veri([adim('t', 1009, { tur: 'tekrar' })], uzak), '2026-12-07'));
  assert.equal(c.siradaki, null); // tekrar adımı sınavdan en erken 3 gün önce
  assert.deepEqual(c.bugun, []);
  assert.equal(c.toplam_dk, 0);
});

test('kaçırılan gün mesajı', () => {
  const dun = (id: string, sira: number, ek: Partial<BekleyenAdim> = {}) => adim(id, sira, { planlanan_gun: '2026-12-06', ...ek });
  const mesaj = (b: BekleyenAdim[], ek: Partial<PlanVerisi> = {}) => planMesaji(planiHesapla(veri(b, ek), '2026-12-07'));

  assert.equal(mesaj([adim('a', 1001)]), null);
  assert.equal(
    mesaj([dun('a', 1001)]),
    'Dün olmadı, sorun değil. Planı kaydırdım; Mikroiktisat vizesine hâlâ yetişiyorsun, bugüne 15 dakika eklendi.',
  );
  assert.match(mesaj([adim('a', 1001, { planlanan_gun: '2026-12-03' })])!, /^Birkaç gün ara verdin, sorun değil\./);

  // Pazartesi ve salı dolu; dünden kalan adım çarşambaya kayar.
  const uzak = { sinavlar: [{ id: 'vize', ders: 'Mikroiktisat', tur: 'vize', tarih: '2026-12-17' }] };
  const dolu = [1, 2, 3, 4, 5, 6].map((i) => adim(`a${i}`, 1000 + i));
  assert.match(mesaj([...dolu, dun('k', 1007)], uzak)!, /çarşamba gününe 15 dakika eklendi\.$/);

  // Sınava kadar sığmıyorsa yetişiyorsun denmez.
  const cok = [1, 2, 3, 4, 5, 6, 7].map((i) => dun(`a${i}`, 1000 + i));
  assert.equal(mesaj(cok), 'Dün olmadı, sorun değil. Ama Mikroiktisat vizesine kadar her şey sığmıyor; en önemli konulara odaklanalım.');
});

test('kaçırılan gün mesajı gün boyu kalır, ertesi gün kaybolur', () => {
  const dun = adim('a', 1001, { planlanan_gun: '2026-12-06' });
  const ilk = planiHesapla(veri([dun]), '2026-12-07');
  assert.ok(ilk.yeniMesaj);
  // Plan kaydedildi: adım artık bugüne planlı, mesaj kullanıcıda saklı.
  const kayitli = veri([{ ...dun, planlanan_gun: '2026-12-07' }], { plan_mesaji: { metin: ilk.yeniMesaj, gun: '2026-12-07' } });
  const ikinci = planiHesapla(kayitli, '2026-12-07');
  assert.equal(ikinci.yeniMesaj, null); // tekrar saklanmaz
  assert.equal(bugunCevabi(ikinci).plan_mesaji, ilk.yeniMesaj);
  // Ertesi gün eski mesaj görünmez (o gün yapıldıysa kaçırılan da yok).
  assert.equal(bugunCevabi(planiHesapla({ ...kayitli, bekleyenler: [] }, '2026-12-08')).plan_mesaji, null);
});
