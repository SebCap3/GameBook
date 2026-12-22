// Lancer avec : node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import skyjo from '../js/jeux/skyjo.js';
import uno from '../js/jeux/uno.js';
import tarot, { valeur } from '../js/jeux/tarot.js';
import yams, { cases } from '../js/jeux/yams.js';

const sk = (pts, fini, double = true) => skyjo.points({ params: { double } }, { pts, fini });
test('Skyjo : doublement', () => {
  assert.deepEqual(sk([10, 24, 10], 0), [20, 24, 10]);  // égalité : doublé (exemple de la règle)
  assert.deepEqual(sk([9, 24, 10], 0), [9, 24, 10]);
  assert.deepEqual(sk([-1, -3], 0), [-1, -3]);          // jamais sur un score négatif
  assert.deepEqual(sk([10, 5], 0, false), [10, 5]);
});
test('Uno : deux comptages', () => {
  const r = { pts: [null, 72, 8], gagne: 0 };
  assert.deepEqual(uno.points({ params: { mode: 'officiel' } }, r), [80, 0, 0]);
  assert.deepEqual(uno.points({ params: { mode: 'chacun' } }, r), [0, 72, 8]);
});
const D = { preneur: 0, contrat: '2', bouts: '2', faits: 49, camp: 'attaque', petit: 'non', poigneeA: '0', poigneeD: '0', chelem: 'non' };
const ta = (n, r) => tarot.points({ n }, { ...D, ...r });
test('Tarot : contrats, primes et répartition', () => {
  assert.deepEqual(ta(4, {}), [198, -66, -66, -66]);
  assert.equal(valeur({ ...D, petit: 'attaque', poigneeA: '20' }), 106);     // (25+8+10)×2+20
  assert.equal(valeur({ ...D, faits: 40.5 }), -52);                          // demi-point : chute de 1
  assert.equal(valeur({ ...D, faits: 41.5 }), 52);                           // demi-point : fait de 1
  assert.equal(valeur({ ...D, faits: 42, camp: 'defense' }), 66);            // 91 − 42 = 49
  assert.equal(valeur({ ...D, faits: 31, poigneeA: '20', petit: 'attaque' }), -70); // −(35×2+20)+20
  assert.equal(valeur({ ...D, faits: 91, bouts: '3', contrat: '1', chelem: 'annonce' }), 480);
  assert.equal(valeur({ ...D, faits: 41, contrat: '6' }), 150);
  assert.deepEqual(ta(3, {}), [132, -66, -66]);
  assert.deepEqual(ta(5, { appele: 2 }), [132, -66, 66, -66, -66]);
  assert.deepEqual(ta(5, { appele: 0 }), [264, -66, -66, -66, -66]);
});
test('Yams : bonus, Yams supplémentaires, fin de partie', () => {
  const p = { somme: false, extra: true }, pt = (g, params = p) => yams.points({ params }, { g: [g] })[0];
  const h = { n1: 3, n2: 6, n3: 9, n4: 12, n5: 15, n6: 18 };
  assert.equal(pt(h), 98);                                   // 63 + 35
  assert.equal(pt({ ...h, n6: 12 }), 57);
  assert.equal(pt({ yams: 50, extra: 2 }), 250);
  assert.equal(pt({ yams: 0, extra: 2 }), 0);                // case Yams barrée : pas de bonus
  assert.equal(pt({ yams: 50, extra: 2 }, { extra: false }), 50);
  const plein = Object.fromEntries(cases(p).map(c => [c.id, 0]));
  const fin = g => yams.finie({ params: p }, [], 1, [{ g }]);
  assert.equal(cases(p).length, 13);
  assert.equal(fin([plein, plein]), true);
  assert.equal(fin([plein, {}]), false);
  assert.ok(cases({ somme: true }).find(c => c.id === 'full').valeurs.includes(47)); // 4 4 4 5 5 : 25 + 22
});
