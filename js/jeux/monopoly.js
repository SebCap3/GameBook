// Monopoly : le dernier joueur sans faillite gagne ; sinon, à l'arrêt de la partie, la plus grosse fortune.
const CASES = [
  { id: 'faillite', nom: 'En faillite', aide: '', bascule: true },
  { id: 'argent', nom: 'Argent', aide: 'Billets en main', nombre: true },
  { id: 'terrains', nom: 'Propriétés', aide: 'Terrains, gares et compagnies non hypothéqués : total des prix d’achat', nombre: true },
  { id: 'hypo', nom: 'Hypothèques', aide: 'Propriétés hypothéquées : total des prix d’achat. La moitié est comptée. Laisse vide s’il n’y en a pas.', nombre: true },
  { id: 'maisons', nom: 'Maisons, hôtels', aide: 'Total des prix d’achat. Un hôtel compte pour 5 maisons.', nombre: true },
].map(c => c.nombre ? { ...c, si: g => !g.faillite } : c);
const fortune = g => g.faillite ? 0 : (g.argent ?? 0) + (g.terrains ?? 0) + (g.hypo ?? 0) / 2 + (g.maisons ?? 0);
const compte = g => g.argent != null && g.terrains != null && g.maisons != null;

export default {
  id: 'monopoly', categorie: 'plateau', nom: 'Monopoly', resume: 'Faillites et fortune finale', min: 2, max: 8, unite: 'partie',
  theme: { bg: 'light-dark(#cfe9d4,#12291a)', ink: 'light-dark(#1e1a38,#e6f7ea)', go: 'light-dark(#1e1a38,#ffd23f)', gotxt: 'light-dark(#fff,#1e1a38)' },
  art: [['50', '#86d3f2', '#1e1a38'], ['100', '#fff', '#1e1a38'], ['500', '#f0b45c', '#1e1a38']],
  params: [],
  gagnant: () => 'haut',
  limite: () => 0,
  points: (_, r) => r.g.map(fortune),
  finie: (_c, _t, _n, [{ g }]) => {
    const vivants = g.filter(x => !x.faillite);
    return vivants.length <= 1 || vivants.every(compte);
  },
  vainqueurs: (_c, totaux, [{ g }]) => {
    const vivants = g.map((_, i) => i).filter(i => !g[i].faillite), max = Math.max(...vivants.map(i => totaux[i]));
    return vivants.filter(i => totaux[i] === max);
  },
  feuille: {
    nouvelle: ({ n }) => ({ g: Array.from({ length: n }, () => ({})) }),
    cases: () => CASES,
    calculs: {},
    consigne: 'Coche les faillites au fil du jeu. Pour arrêter avant la fin, remplis les fortunes.',
  },
};
