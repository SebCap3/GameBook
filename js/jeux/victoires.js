// Fabrique des jeux où l'on compte simplement qui gagne chaque manche.
export const jeuDeVictoires = ({ nul, ...infos }) => ({
  resume: 'Compte les victoires', min: 2, max: 2, unite: 'manche', mesure: 'victoire', donneur: 'commence', rapide: true,
  params: [{ id: 'limite', nom: 'Victoires pour gagner la partie (0 = sans limite)', type: 'nombre', defaut: 3, min: 0 }],
  gagnant: () => 'haut',
  limite: p => p.limite,
  champs: () => [{ id: 'gagne', type: 'joueur', nom: 'Qui a gagné ?', nul }], // match nul = -1
  points: ({ n }, r) => Array.from({ length: n }, (_, i) => i === r.gagne ? 1 : 0),
  texte: (_, r) => r.gagne === -1 ? nul : '',
  finie: ({ params }, totaux) => params.limite > 0 && totaux.some(t => t >= params.limite),
  ...infos,
});
