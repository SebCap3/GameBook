// Uno : chiffres = leur valeur, +2 / Inversion / Passe = 20, Joker et +4 = 50.
const C = ['#1f5fbf', '#fff'], V = ['#ffd23f', '#1e1a38'], J = ['#1e1a38', '#fff'];

export default {
  id: 'uno', categorie: 'cartes', nom: 'Uno', resume: 'Vide ta main avant les autres', min: 2, max: 10, unite: 'manche',
  theme: { bg: 'light-dark(#c3241c,#3b0f0f)', ink: '#fff', go: '#ffd23f', gotxt: '#1e1a38' },
  art: [['7', '#1f5fbf', '#fff'], ['+2', '#ffd23f', '#1e1a38'], ['4', '#2f8f46', '#fff']],
  params: [
    { id: 'mode', nom: 'Comptage', type: 'choix', defaut: 'officiel', options: [
      ['officiel', 'Officiel : le gagnant de la manche marque les cartes des autres'],
      ['chacun', 'Variante : chacun marque ses cartes, le plus petit total gagne']] },
    { id: 'limite', nom: 'Fin de partie à (points)', type: 'nombre', defaut: 500, min: 1 },
  ],
  gagnant: p => p.mode === 'chacun' ? 'bas' : 'haut',
  limite: p => p.limite,
  champs: () => [
    { id: 'gagne', type: 'joueur', nom: 'Qui a gagné la manche ?' },
    { id: 'pts', type: 'points', nom: 'Cartes restées en main', aide: 'Touche les cartes ou tape le total.',
      min: 0, max: 2000, sauf: r => r.gagne,
      cartes: [...Array.from({ length: 10 }, (_, v) => ({ v, c: C })),
        { v: 20, t: '+2, Inversion, Passe', c: V, l: 'w2' }, { v: 50, t: 'Joker, +4', c: J, l: 'w1' }] },
  ],
  points: ({ params }, r) => {
    const p = r.pts.map((v, i) => i === r.gagne ? 0 : v);
    if (params.mode === 'chacun') return p;
    const somme = p.reduce((a, b) => a + b, 0);
    return p.map((_, i) => i === r.gagne ? somme : 0);
  },
  finie: ({ params }, totaux) => totaux.some(t => t >= params.limite),
};
