import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dashboardCevabi } from './dashboard.ts';
import type { AdimSatiri, DashboardVerisi } from './dashboard.ts';

// Şimdi: 2026-12-09 çarşamba 12:00 Türkiye saati.
const SIMDI = new Date('2026-12-09T09:00:00Z');
const tr = (z: string) => new Date(z + '+03:00').toISOString();

const adim = (ek: Partial<AdimSatiri> = {}): AdimSatiri => ({
  durum: 'bekliyor', puan: 0, bonus_puan: 0, planlanan_gun: null, dagildi_sayisi: 0,
  kullanici_tahmini_dk: null, basladi_at: null, bitti_at: null, quiz_sorulari: [], ...ek,
});
const bitmis = (bas: string, bit: string, ek: Partial<AdimSatiri> = {}) =>
  adim({ durum: 'bitti', puan: 10, basladi_at: tr(bas), bitti_at: tr(bit), ...ek });

const VERI: DashboardVerisi = {
  haftalik_hedef_gun: 4,
  dersler: [
    {
      ad: 'Mikroiktisat',
      sinavlar: [
        { id: 'vize', tur: 'vize', tarih: '2026-12-15' },
        { id: 'eski', tur: 'quiz', tarih: '2026-12-01' }, // geçmiş: yol yok
      ],
      konular: [
        {
          sinav_id: 'vize',
          adimlar: [
            bitmis('2026-12-07T09:00', '2026-12-07T09:10', {
              kullanici_tahmini_dk: 10, bonus_puan: 5,
              quiz_sorulari: [{ dogru_index: 1, secilen_index: 1 }, { dogru_index: 2, secilen_index: 0 }, { dogru_index: 0, secilen_index: null }],
            }),
            bitmis('2026-12-08T09:00', '2026-12-08T09:20', { kullanici_tahmini_dk: 10, dagildi_sayisi: 1, bonus_puan: 3 }),
            adim(),
            adim({ durum: 'basladi' }),
            adim({ durum: 'opsiyonel' }),
          ],
        },
        { sinav_id: null, adimlar: [bitmis('2026-12-09T09:30', '2026-12-09T09:45')] },
      ],
    },
    { ad: 'İstatistik', sinavlar: [{ id: 'ist', tur: 'vize', tarih: '2026-12-11' }], konular: [{ sinav_id: 'ist', adimlar: [adim()] }] },
  ],
};

test('dashboard: puan, hafta, sınav yolları, isabet, verimli saat, rozetler', () => {
  const d = dashboardCevabi(VERI, SIMDI);
  assert.equal(d.odak_puani, 10 + 5 + 10 + 3 + 10 + 2); // 3 adım + bonuslar + 1 doğru quiz
  assert.deepEqual(d.hafta, { tamam_gun: 3, hedef_gun: 4 });
  assert.deepEqual(d.sinav_yollari, [
    { ders: 'İstatistik', sinav: 'vize', kalan_gun: 2, kalan_adim: 1, hazirlik_yuzdesi: 0 },
    // 4 sayılan adımın 2'si bitti (%50), quiz 1/2 doğru → 0,7×0,5 + 0,3×0,5 = %50
    { ders: 'Mikroiktisat', sinav: 'vize', kalan_gun: 6, kalan_adim: 2, hazirlik_yuzdesi: 50 },
  ]);
  // isabetler: 10/10 → 1, 10/20 → 0,5; tahminsiz adım sayılmaz
  assert.deepEqual(d.tahmin_isabeti, { simdi: 0.75, trend: [0.75] });
  assert.equal(d.verimli_saat, '08:00-10:00');
  assert.deepEqual(d.rozetler.map((r) => [r.kod, r.yeni]), [
    ['ilk_adim', false], ['dagildi_ama_bitirdi', false], ['sabah_kusu', false],
  ]);
});

test('dashboard: yeni kullanıcıda her şey boş ama çökmez', () => {
  const d = dashboardCevabi({ haftalik_hedef_gun: 4, dersler: [] }, SIMDI);
  assert.ok(d.kupalar.every((k) => !k.kazanildi));
  const { kupalar: _k, ...gerisi } = d;
  assert.deepEqual(gerisi, {
    odak_puani: 0, hafta: { tamam_gun: 0, hedef_gun: 4 }, sinav_yollari: [],
    tahmin_isabeti: { simdi: null, trend: [] }, verimli_saat: null, rozetler: [],
  });
});
