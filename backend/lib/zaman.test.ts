import { test } from 'node:test';
import assert from 'node:assert/strict';
import { turkiyeGunu, turkiyeSaati } from './zaman.ts';

test('UTC gece yarısına yakın an Türkiye\'de ertesi gündür (UTC+3)', () => {
  assert.equal(turkiyeGunu('2026-12-06T21:30:00Z'), '2026-12-07');
  assert.equal(turkiyeSaati('2026-12-06T21:30:00Z'), 0);
  assert.equal(turkiyeGunu('2026-12-06T20:59:00Z'), '2026-12-06');
  assert.equal(turkiyeSaati('2026-12-06T20:59:00Z'), 23);
});

test('Date nesnesi de kabul edilir', () => {
  assert.equal(turkiyeGunu(new Date('2026-12-07T07:00:00Z')), '2026-12-07');
  assert.equal(turkiyeSaati(new Date('2026-12-07T07:00:00Z')), 10);
});
