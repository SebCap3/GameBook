import { jeuDeVictoires } from './victoires.js';

export default jeuDeVictoires({
  id: 'echecs', categorie: 'plateau', nom: 'Échecs', nul: 'Partie nulle', demi: true, donneur: 'blancs',
  theme: { bg: 'light-dark(#45405f,#262336)', ink: '#fff', go: '#f0d9b5', gotxt: '#1e1a38' },
  art: [['♜\uFE0E', '#f0d9b5', '#1e1a38'], ['♛\uFE0E', '#fff', '#1e1a38'], ['♞\uFE0E', '#b58863', '#1e1a38']],
});
