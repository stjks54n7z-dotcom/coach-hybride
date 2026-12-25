import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as W from '../site/js/wod.js';

const c = (mode, x = {}) => W.normaliserConfig({ mode, ...x });
test('minuteur : durées des modes', () => {
  assert.equal(W.dureeTotale(c('tabata')), 230); // 8 x 20 s + 7 x 10 s
  assert.equal(W.dureeTotale(c('tabata', { series: 2 })), 520);
  assert.equal(W.dureeTotale(c('emom')), 600);
  assert.equal(W.dureeTotale(c('amrap', { series: 2 })), 1500);
  assert.equal(W.dureeTotale(c('fortime', { limite: 0 })), Infinity);
  assert.equal(W.dureeTotale(c('perso', { tours: 3 })), 180);
  assert.equal(W.phases(c('emom'), 10)[0].genre, 'prepa');
});
test('minuteur : position et fin', () => {
  const l = W.phases(c('tabata', { tours: 2 }), 10);
  assert.deepEqual([0, 9999, 10000, 30000, 40000].map(t => W.situer(l, t).phase.genre), ['prepa', 'prepa', 'travail', 'repos', 'travail']);
  assert.equal(W.situer(l, 10500).reste, 19500);
  assert.deepEqual([W.situer(l, 60000).fini, W.situer(l, 60000).total], [true, 60000]);
  assert.equal(W.situer(W.phases(c('fortime', { limite: 0 })), 9e6).fini, false);
});
test('minuteur : sons au bon moment', () => {
  const s = W.signaux(W.phases(c('tabata', { tours: 2, travail: 30 }), 5));
  const q = k => s.filter(x => x.son === k).map(x => x.ms);
  assert.deepEqual(q('depart'), [5000, 45000]);
  assert.deepEqual(q('repos'), [35000]);
  assert.deepEqual(q('dix'), [25000, 65000]);
  assert.deepEqual(q('fin'), [75000]);
  assert.deepEqual(q('compte').slice(0, 3), [2000, 3000, 4000]);
  assert.deepEqual(W.signaux(W.phases(c('fortime', { limite: 0 }))), [{ ms: 0, son: 'depart' }]);
});
test('minuteur : pauses déduites', () => {
  assert.equal(W.ecoule({ debut: 1000, pause: 500, pauseLe: null, finLe: null }, 5000), 3500);
  assert.equal(W.ecoule({ debut: 1000, pause: 0, pauseLe: 3000, finLe: null }, 9000), 2000);
});
test('minuteur : réglages abîmés corrigés', () => {
  assert.equal(W.normaliserConfig({ mode: 'constructor' }), null);
  assert.equal(c('emom', { tours: 1e9 }).tours, 100);
  assert.equal(c('tabata', { travail: 0 }).travail, 1);
  assert.equal(c('perso', { blocs: [] }).blocs.length, 2);
  assert.deepEqual(W.normaliserMinuteur({ sons: { fin: 'toString' }, favoris: [{ nom: 'x' }, null] }), W.minuteurDefaut());
});
