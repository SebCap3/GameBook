// Dominos : le gagnant marque les points restés chez les autres.
// Jeu bloqué : le plus petit total gagne et marque la différence avec chaque adversaire.
const bloque = r => r.fin === 'bloque';
const premier = r => {
  if (!bloque(r)) return r.gagne;
  const min = Math.min(...r.pts), l = r.pts.flatMap((v, i) => v === min ? [i] : []);
  return l.length === 1 ? l[0] : -1; // égalité : personne ne marque
};

export default {
  id: 'dominos', categorie: 'plateau', nom: 'Dominos', resume: 'Pose tout avant les autres', min: 2, max: 6, unite: 'manche',
  theme: { bg: 'light-dark(#0f7478,#0b2f31)', ink: '#fff', go: '#ffd23f', gotxt: '#1e1a38' },
  art: [[[6, 1], '#fff', '#1e1a38'], [[3, 5], '#1e1a38', '#fff'], [[4, 2], '#fff', '#1e1a38']],
  params: [
    { id: 'mode', nom: 'Comptage', type: 'choix', defaut: 'gagnant', options: [
      ['gagnant', 'Le gagnant de la manche marque les points des autres'],
      ['chacun', 'Chacun marque ses points restants, le plus petit total gagne']] },
    { id: 'limite', nom: 'Fin de partie à (points)', type: 'nombre', defaut: 100, min: 1 },
  ],
  gagnant: p => p.mode === 'chacun' ? 'bas' : 'haut',
  limite: p => p.limite,
  champs: (_, r) => [
    { id: 'fin', type: 'choix', nom: 'Fin de la manche', options: [['pose', 'Un joueur a tout posé'], ['bloque', 'Jeu bloqué']], defaut: 'pose' },
    ...(bloque(r) ? [] : [{ id: 'gagne', type: 'joueur', nom: 'Qui a tout posé ?' }]),
    { id: 'pts', type: 'points', nom: 'Dominos restants', aide: 'Touche le total de chaque domino restant, ou tape la somme.',
      min: 0, max: 999, sauf: x => bloque(x) ? null : x.gagne,
      cartes: Array.from({ length: 13 }, (_, v) => ({ v, c: ['#1e1a38', '#fff'] })) },
  ],
  points: ({ params }, r) => {
    const g = premier(r), v = r.pts.map((x, i) => !bloque(r) && i === g ? 0 : x);
    if (params.mode === 'chacun') return v;
    return v.map((_, i) => i === g ? v.reduce((t, x) => t + x - v[g], 0) : 0);
  },
  texte: (_, r) => bloque(r) ? (premier(r) < 0 ? 'Jeu bloqué, égalité' : 'Jeu bloqué') : '',
  finie: ({ params }, totaux) => totaux.some(t => t >= params.limite),
};
