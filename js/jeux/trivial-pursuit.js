// Trivial Pursuit : six camemberts, puis la question finale au centre.
const PARTS = [
  ['geo', 'Géographie', '#3f8fe0'], ['div', 'Divertissement', '#f58ab8'], ['his', 'Histoire', '#ffd23f'],
  ['art', 'Arts, littérature', '#b58058'], ['sci', 'Sciences, nature', '#5fc36a'], ['spo', 'Sports, loisirs', '#ff9a3d'],
];
const parts = g => PARTS.filter(([id]) => g[id]).length;
const gagne = g => parts(g) === 6 && !!g.finale;

export default {
  id: 'trivial-pursuit', categorie: 'plateau', nom: 'Trivial Pursuit', resume: 'Six camemberts et la question finale', min: 2, max: 6, scores: false, unite: 'partie',
  theme: { bg: 'light-dark(#5b2a86,#27103c)', ink: '#fff', go: '#ffdc52', gotxt: '#1e1a38' },
  art: [['?', '#3f8fe0', '#1e1a38'], ['?', '#ffd23f', '#1e1a38'], ['?', '#f58ab8', '#1e1a38']],
  params: [{ id: 'sets', nom: 'Éditions de cartes utilisées', type: 'ensembles', exemple: 'Ex. Édition classique' }],
  gagnant: () => 'haut',
  limite: () => 0,
  points: (_, r) => r.g.map(parts),
  finie: (_c, _t, _n, [{ g }]) => g.some(gagne),
  vainqueurs: (_c, _t, [{ g }]) => g.some(gagne) ? g.map((_, i) => i).filter(i => gagne(g[i])) : null,
  feuille: {
    nouvelle: ({ n }) => ({ g: Array.from({ length: n }, () => ({})) }),
    cases: () => [...PARTS.map(([id, nom, couleur]) => ({ id, nom, couleur, bascule: true })),
      { id: 'finale', nom: 'Question finale', bascule: true, si: g => parts(g) === 6 }],
    calculs: {},
    consigne: 'Touche une case quand un camembert est gagné. La question finale s’ouvre avec les six.',
    total: 6,
  },
};
