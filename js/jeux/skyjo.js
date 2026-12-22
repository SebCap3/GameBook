// Skyjo : le plus petit total gagne ; celui qui finit double ses points
// s'ils sont positifs et qu'il n'a pas, strictement, le plus petit score.
const teinte = v => v < 0 ? ['#2f3fa8', '#fff'] : v === 0 ? ['#86d3f2', '#1e1a38'] : v < 5 ? ['#5fc36a', '#1e1a38'] : v < 9 ? ['#ffdc52', '#1e1a38'] : ['#d4342c', '#fff'];
const double = ({ params }, r) => params.double && r.fini != null && r.pts[r.fini] > 0 &&
  r.pts.some((v, i) => i !== r.fini && v != null && v <= r.pts[r.fini]);

export default {
  id: 'skyjo', categorie: 'cartes', nom: 'Skyjo', resume: 'Le plus petit total gagne', min: 2, max: 8, unite: 'manche',
  theme: { bg: 'light-dark(#ffd23f,#2c240c)', ink: 'light-dark(#1e1a38,#fff3c9)', go: '#d4342c', gotxt: '#fff' },
  art: [['−2', ...teinte(-2)], ['7', ...teinte(7)], ['12', ...teinte(12)]],
  params: [
    { id: 'limite', nom: 'Fin de partie à (points)', type: 'nombre', defaut: 100, min: 1 },
    { id: 'double', nom: 'Doubler les points de celui qui finit sans le plus petit score', type: 'ouinon', defaut: true },
  ],
  gagnant: () => 'bas',
  limite: p => p.limite,
  champs: () => [
    { id: 'fini', type: 'joueur', nom: 'Qui a fini la manche ?' },
    { id: 'pts', type: 'points', nom: 'Points des joueurs', aide: 'Touche les cartes restantes ou tape le total.',
      maxCartes: 12, min: -24, max: 144, negatif: true,
      cartes: Array.from({ length: 15 }, (_, i) => ({ v: i - 2, c: teinte(i - 2) })) },
  ],
  points: (ctx, r) => r.pts.map((v, i) => i === r.fini && double(ctx, r) ? v * 2 : v),
  marque: (ctx, r, i) => i === r.fini && double(ctx, r) ? '×2' : '',
  finie: ({ params }, totaux) => totaux.some(t => t >= params.limite),
};
