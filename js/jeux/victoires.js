// Fabrique des jeux où l'on compte simplement qui gagne chaque manche.
//   nul  : texte du bouton d'égalité (facultatif)
//   demi : vrai si une partie nulle peut rapporter un demi-point à chacun
export const jeuDeVictoires = ({ nul, demi, ...infos }) => ({
  resume: 'Compte les victoires', min: 2, max: 2, unite: 'manche', mesure: demi ? 'point' : 'victoire', donneur: 'commence', rapide: true,
  params: [
    { id: 'limite', nom: `${demi ? 'Points' : 'Victoires'} pour gagner la partie (0 = sans limite)`, type: 'nombre', defaut: 3, min: 0 },
    ...(demi ? [{ id: 'demi', nom: `${nul} : compter ½ point à chacun`, type: 'ouinon', defaut: true }] : []),
  ],
  gagnant: () => 'haut',
  limite: p => p.limite,
  champs: () => [{ id: 'gagne', type: 'joueur', nom: 'Qui a gagné ?', nul }], // match nul = -1
  points: ({ n, params }, r) => Array.from({ length: n }, (_, i) => i === r.gagne ? 1 : r.gagne === -1 && demi && params.demi ? 0.5 : 0),
  texte: (_, r) => r.gagne === -1 ? nul : '',
  finie: ({ params }, totaux) => params.limite > 0 && totaux.some(t => t >= params.limite),
  ...infos,
});
