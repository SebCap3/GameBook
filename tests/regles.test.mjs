// Lancer avec : node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import skyjo from '../js/jeux/skyjo.js';
import uno from '../js/jeux/uno.js';
import tarot, { valeur } from '../js/jeux/tarot.js';
import yams, { cases } from '../js/jeux/yams.js';
import * as St from '../js/statistiques.js';
import ttt from '../js/jeux/tic-tac-toe.js';
import echecs from '../js/jeux/echecs.js';
import dames from '../js/jeux/dames.js';
import dominos from '../js/jeux/dominos.js';
import monopoly from '../js/jeux/monopoly.js';
import trivial from '../js/jeux/trivial-pursuit.js';
import { JEUX, CATEGORIES } from '../js/jeux/index.js';
import { readFileSync, readdirSync } from 'node:fs';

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
test('Victoires : points, match nul, fin', () => {
  const c = { n: 2, params: { limite: 3 } };
  assert.deepEqual(ttt.points(c, { gagne: 1 }), [0, 1]);
  assert.deepEqual(ttt.points(c, { gagne: -1 }), [0, 0]);
  assert.equal(ttt.finie(c, [3, 1]), true);
  assert.equal(ttt.finie({ n: 2, params: { limite: 0 } }, [9, 1]), false);
});
test('Monopoly : fortune et faillites', () => {
  const g = [{ argent: 500, terrains: 400, hypo: 200, maisons: 100 }, { argent: 900, terrains: 0, maisons: 0 }, { faillite: 1, argent: 5000 }];
  const t = monopoly.points({}, { g });
  assert.deepEqual(t, [1100, 900, 0]);
  assert.equal(monopoly.finie({}, t, 1, [{ g }]), true);
  assert.deepEqual(monopoly.vainqueurs({}, t, [{ g }]), [0]);
  const seul = [{}, { faillite: 1 }];
  assert.equal(monopoly.finie({}, [0, 0], 1, [{ g: seul }]), true);
  assert.deepEqual(monopoly.vainqueurs({}, [0, 0], [{ g: seul }]), [0]);
  assert.equal(monopoly.finie({}, [0, 0], 1, [{ g: [{}, {}] }]), false);
});
test('Trivial Pursuit : il faut les six camemberts et la question finale', () => {
  const six = { geo: 1, div: 1, his: 1, art: 1, sci: 1, spo: 1 };
  assert.equal(trivial.finie({}, [], 1, [{ g: [six, {}] }]), false);
  assert.equal(trivial.finie({}, [], 1, [{ g: [six, { finale: 1 }] }]), false);
  assert.deepEqual(trivial.vainqueurs({}, [], [{ g: [six, { ...six, finale: 1 }] }]), [1]);
});
test('Hors ligne : tous les fichiers sont dans sw.js, identifiants uniques', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  for (const x of readdirSync(new URL('../js/jeux/', import.meta.url))) assert.ok(sw.includes(`'js/jeux/${x}'`), x);
  assert.equal(new Set(JEUX.map(j => j.id)).size, JEUX.length);
});
test('Chaque jeu a une rubrique connue', () => {
  for (const j of JEUX) assert.ok(CATEGORIES.some(([c]) => c === j.categorie), j.id);
});
test('Échecs et dames : parties nulles', () => {
  for (const j of [echecs, dames]) {
    assert.deepEqual(j.points({ n: 2, params: { demi: true } }, { gagne: -1 }), [0.5, 0.5]);
    assert.deepEqual(j.points({ n: 2, params: { demi: false } }, { gagne: -1 }), [0, 0]);
    assert.deepEqual(j.points({ n: 2, params: { demi: true } }, { gagne: 0 }), [1, 0]);
  }
});
test('Dominos : manche gagnée, jeu bloqué, variante', () => {
  const g = { params: { mode: 'gagnant' } }, c = { params: { mode: 'chacun' } };
  assert.deepEqual(dominos.points(g, { fin: 'pose', gagne: 1, pts: [12, null, 7] }), [0, 19, 0]);
  assert.deepEqual(dominos.points(g, { fin: 'bloque', pts: [12, 4, 7] }), [0, 11, 0]); // (12−4)+(7−4)
  assert.deepEqual(dominos.points(g, { fin: 'bloque', pts: [4, 4, 7] }), [0, 0, 0]);
  assert.deepEqual(dominos.points(c, { fin: 'pose', gagne: 1, pts: [12, null, 7] }), [12, 0, 7]);
  assert.deepEqual(dominos.points(c, { fin: 'bloque', gagne: 1, pts: [12, 4, 7] }), [12, 4, 7]);
});
test('Statistiques : victoires, solo, mois', () => {
  const J = [{ id: 'a' }, { id: 'b' }], d = { id: 'skyjo', nom: 'Skyjo' }, x = (joueurs, g, totaux, date) => ({ p: { joueurs, date }, b: { d, gagnants: g, totaux, bas: true } });
  const xs = [x(J, [J[0]], [10, 20], +new Date(2026, 11, 3)), x(J, J, [5, 5], +new Date(2026, 9, 30)), x([J[0]], [J[0]], [9], +new Date(2025, 11, 3))];
  assert.deepEqual(St.parJoueur(xs).map(s => [s.joueur.id, s.parties, s.victoires]), [['a', 3, 2], ['b', 2, 1]]);
  assert.deepEqual(St.parMois(xs, new Date(2026, 11, 22)).map(m => m.n), [0, 0, 0, 1, 0, 1]);
  assert.match(St.barres([{ nom: 'x', v: -5, txt: '' }, { nom: 'y', v: 5, txt: '' }]), /margin-left:0%;width:50%.*margin-left:50%;width:50%/s);
});
test('Tarot : personne ne prend', () => {
  assert.deepEqual(tarot.points({ n: 4 }, { ...D, preneur: -1, bouts: null, faits: null }), [0, 0, 0, 0]);
  assert.equal(tarot.champs({ n: 5 }, { preneur: -1 }).length, 1);
  assert.equal(tarot.champs({ n: 5 }, {}).length, 10);
});
