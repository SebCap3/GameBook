// Tarot, barème de la Fédération Française de Tarot (donnes libres), à 3, 4 ou 5 joueurs.
const CONTRATS = [['1', 'Petite'], ['2', 'Garde'], ['4', 'Garde sans'], ['6', 'Garde contre']];
const SEUILS = [56, 51, 41, 36];
const ATOUTS = { 3: [13, 15, 18], 4: [10, 13, 15], 5: [8, 10, 13] };
const CHELEM = { non: 0, annonce: 400, simple: 200, chute: -200, defense: -200 };

const passee = r => r.preneur === -1; // personne ne prend
const attaque = r => r.camp === 'defense' ? 91 - r.faits : r.faits;
const reussi = r => attaque(r) >= SEUILS[r.bouts];

// Ce que chaque défenseur paie à l'attaque (négatif si elle chute).
export function valeur(r) {
  const signe = reussi(r) ? 1 : -1;
  const ecart = Math.ceil(Math.abs(attaque(r) - SEUILS[r.bouts])); // le demi-point va au camp gagnant
  const petit = { non: 0, attaque: 10, defense: -10 }[r.petit] * r.contrat;
  return signe * ((25 + ecart) * r.contrat + Number(r.poigneeA) + Number(r.poigneeD)) + petit + CHELEM[r.chelem];
}

export default {
  id: 'tarot', categorie: 'cartes', nom: 'Tarot', resume: 'À 3, 4 ou 5 joueurs', min: 3, max: 5, unite: 'donne', donneur: true,
  theme: { bg: 'light-dark(#0f5a45,#0a2a21)', ink: '#fff', go: '#f2c14e', gotxt: '#1e1a38' },
  art: [['♥', '#fff', '#c3241c'], ['21', '#2f3fa8', '#fff'], ['♠', '#fff', '#1e1a38']],
  params: [{ id: 'donnes', nom: 'Nombre de donnes (0 = sans limite)', type: 'nombre', defaut: 0, min: 0 }],
  gagnant: () => 'haut',
  limite: () => 0,
  champs: ({ n }, r) => {
    const preneur = { id: 'preneur', type: 'joueur', nom: 'Qui prend ?', nul: 'Personne' };
    if (passee(r)) return [{ ...preneur, aide: 'Aucun point sur cette donne, et le donneur change.' }];
    const a = ATOUTS[n], poignee = [['0', 'Aucune'], ['20', `Simple (${a[0]})`], ['30', `Double (${a[1]})`], ['40', `Triple (${a[2]})`]];
    return [
      preneur,
      ...(n === 5 ? [{ id: 'appele', type: 'joueur', nom: 'Qui est appelé ?', aide: 'Choisis le preneur lui-même s’il joue seul.' }] : []),
      { id: 'contrat', type: 'choix', nom: 'Contrat', options: CONTRATS, defaut: '2' },
      { id: 'bouts', type: 'choix', nom: 'Bouts de l’attaque', options: SEUILS.map((s, i) => [String(i), `${i} (${s} pts)`]), defaut: null },
      { id: 'faits', type: 'nombre', nom: 'Points comptés', min: 0, max: 91, demi: true },
      { id: 'camp', type: 'choix', nom: 'Ces points sont ceux de', options: [['attaque', 'L’attaque'], ['defense', 'La défense']], defaut: 'attaque' },
      { id: 'petit', type: 'choix', nom: 'Petit au bout', options: [['non', 'Non'], ['attaque', 'Attaque'], ['defense', 'Défense']], defaut: 'non' },
      { id: 'poigneeA', type: 'choix', nom: 'Poignée de l’attaque', options: poignee, defaut: '0' },
      { id: 'poigneeD', type: 'choix', nom: 'Poignée de la défense', options: poignee, defaut: '0' },
      { id: 'chelem', type: 'choix', nom: 'Chelem', defaut: 'non', options: [['non', 'Non'], ['annonce', 'Annoncé, réussi'], ['simple', 'Réussi sans annonce'], ['chute', 'Annoncé, chuté'], ['defense', 'Par la défense']] },
    ];
  },
  points: ({ n }, r) => {
    if (passee(r)) return Array(n).fill(0);
    const v = valeur(r), seul = n < 5 || r.appele === r.preneur;
    return Array.from({ length: n }, (_, i) =>
      i === r.preneur ? v * (seul ? n - 1 : 2) : n === 5 && i === r.appele ? v : -v);
  },
  texte: ({ noms }, r) => {
    if (passee(r)) return 'Personne n’a pris';
    const e = Math.ceil(Math.abs(attaque(r) - SEUILS[r.bouts]));
    return `${noms[r.preneur]}, ${CONTRATS.find(c => c[0] === r.contrat)[1].toLowerCase()} ${reussi(r) ? (e ? 'réussie de ' + e : 'juste faite') : 'chutée de ' + e}`;
  },
  finie: ({ params }, _t, nb) => params.donnes > 0 && nb >= params.donnes,
};
