import { test } from 'node:test';
import assert from 'node:assert/strict';
import { quizDegerlendir } from './quiz.ts';

const SORULAR = [
  { id: 'q1', dogru_index: 1, aciklama: 'a1', secilen_index: null },
  { id: 'q2', dogru_index: 2, aciklama: 'a2', secilen_index: null },
  { id: 'q3', dogru_index: 0, aciklama: 'a3', secilen_index: 0 }, // daha önce cevaplanmış
];

test('quiz: doğru sayısı, açıklamalar, yalnızca yeni doğrular puan getirir', () => {
  const s = quizDegerlendir(SORULAR, [
    { soru_id: 'q1', secilen_index: 1 },
    { soru_id: 'q2', secilen_index: 3 },
    { soru_id: 'q3', secilen_index: 0 },
    { soru_id: 'yok', secilen_index: 0 },
  ]);
  assert.equal(s.dogru_sayisi, 2);
  assert.equal(s.puan, 2); // q3 önceden cevaplanmıştı
  assert.deepEqual(s.aciklamalar, [
    { soru_id: 'q1', dogru_mu: true, aciklama: 'a1' },
    { soru_id: 'q2', dogru_mu: false, aciklama: 'a2' },
    { soru_id: 'q3', dogru_mu: true, aciklama: 'a3' },
  ]);
});
