// Fabrique un jeu à partir de la fiche remplie dans l'application (« Créer un jeu »).
export const creerPerso = f => ({
  id: f.id, categorie: f.categorie ?? 'autres', nom: f.nom, perso: true, cache: f.cache, min: 1, max: 12, unite: 'manche',
  resume: f.gagnant === 'bas' ? 'Le plus petit total gagne' : 'Le plus grand total gagne',
  theme: { bg: 'light-dark(#2f3fa8,#161c45)', ink: '#fff', go: '#ffb199', gotxt: '#1e1a38' },
  art: [['1', '#86d3f2', '#1e1a38'], [f.nom.trim()[0]?.toUpperCase() ?? '?', '#fff', '#2f3fa8'], ['2', '#ffb199', '#1e1a38']],
  params: [{ id: 'limite', nom: 'Fin de partie à (points, 0 = sans limite)', type: 'nombre', defaut: f.limite, min: 0 }],
  gagnant: () => f.gagnant,
  limite: p => p.limite,
  champs: () => [{ id: 'pts', type: 'points', nom: 'Points de la manche', aide: 'Tape les points de chaque joueur.', negatif: true, min: -1e6, max: 1e6 }],
  points: (_, r) => r.pts,
  finie: ({ params }, totaux) => params.limite > 0 && totaux.some(t => t >= params.limite),
});
