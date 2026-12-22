// Yams / Yahtzee : une feuille de 13 cases par joueur, au lieu de manches successives.
const suite = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const SOMMES = suite(5, 30);
const SOMMES_FULL = [...new Set(suite(1, 6).flatMap(a => suite(1, 6).filter(b => b !== a).map(b => 3 * a + 2 * b)))].sort((x, y) => x - y);
const NOMS = ['As (1)', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six'];

// Les cases à remplir, avec les valeurs possibles (0 = case barrée).
export const cases = ({ somme }) => [
  ...NOMS.map((nom, i) => ({ id: 'n' + (i + 1), nom, aide: `Total des ${i + 1}`, valeurs: suite(1, 5).map(k => k * (i + 1)) })),
  { id: 'brelan', nom: 'Brelan', aide: '3 dés identiques : somme des 5 dés', valeurs: SOMMES },
  { id: 'carre', nom: 'Carré', aide: '4 dés identiques : somme des 5 dés', valeurs: SOMMES },
  { id: 'full', nom: 'Full', aide: somme ? '3 + 2 dés identiques : 25 + somme des dés' : '3 + 2 dés identiques', valeurs: somme ? SOMMES_FULL.map(s => 25 + s) : [25] },
  { id: 'petite', nom: 'Petite suite', aide: '4 dés qui se suivent', valeurs: [30] },
  { id: 'grande', nom: 'Grande suite', aide: '5 dés qui se suivent', valeurs: [40] },
  { id: 'yams', nom: 'Yams', aide: somme ? '5 dés identiques : 50 + somme des dés' : '5 dés identiques', valeurs: somme ? suite(1, 6).map(v => 50 + 5 * v) : [50] },
  { id: 'chance', nom: 'Chance', aide: 'Somme des 5 dés', valeurs: SOMMES },
];
const haut = g => suite(1, 6).reduce((t, i) => t + (g['n' + i] ?? 0), 0);
const bonus = g => haut(g) >= 63 ? 35 : 0;
const extra = (g, params) => params.extra && g.yams > 0 ? (g.extra ?? 0) : 0;
const remplies = (g, params) => cases(params).filter(c => g[c.id] != null).length;

export default {
  id: 'yams', categorie: 'des', nom: 'Yams', resume: 'Aussi appelé Yahtzee', min: 1, max: 8, unite: 'tour',
  theme: { bg: 'light-dark(#8fd3f5,#0c2b3b)', ink: 'light-dark(#1e1a38,#e3f5ff)', go: 'light-dark(#1e1a38,#ffd23f)', gotxt: 'light-dark(#fff,#1e1a38)' },
  art: [[3, '#d4342c', '#fff'], [5, '#fff', '#1e1a38'], [6, '#1e1a38', '#fff']],
  params: [
    { id: 'somme', nom: 'Full et Yams : ajouter la somme des dés (variante)', type: 'ouinon', defaut: false },
    { id: 'extra', nom: '100 points par Yams supplémentaire', type: 'ouinon', defaut: true },
  ],
  gagnant: () => 'haut',
  limite: () => 0,
  points: ({ params }, r) => r.g.map(g => cases(params).reduce((t, c) => t + (g[c.id] ?? 0), 0) + bonus(g) + 100 * extra(g, params)),
  finie: ({ params }, _t, _n, manches) => manches[0].g.every(g => remplies(g, params) === 13),

  // Présence de « feuille » : l'application affiche une grille à la place des manches.
  feuille: {
    nouvelle: ({ n }) => ({ g: Array.from({ length: n }, () => ({})) }),
    cases: p => [...cases(p), ...(p.extra ? [{ id: 'extra', nom: 'Yams en plus', aide: 'Après un premier Yams réussi : 100 points chacun', valeurs: suite(1, 12), facultatif: true, si: g => g.yams > 0, montre: v => '+' + v * 100 }] : [])],
    // Lignes calculées, affichées après la case indiquée.
    calculs: { n6: { nom: 'Bonus dès 63', valeur: g => bonus(g) ? '+35' : haut(g) + '/63' } },
    remplies, total: 13,
  },
};
