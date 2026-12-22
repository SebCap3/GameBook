import { jeuDeVictoires } from './victoires.js';

export default jeuDeVictoires({
  id: 'dames', categorie: 'plateau', nom: 'Dames', nul: 'Partie nulle', demi: true, donneur: 'blancs',
  theme: { bg: 'light-dark(#eb9a4d,#3a2110)', ink: 'light-dark(#1e1a38,#ffe9d3)', go: 'light-dark(#1e1a38,#ffd23f)', gotxt: 'light-dark(#fff,#1e1a38)' },
  art: [['●', '#7a4522', '#fff'], ['●', '#f3dfc1', '#1e1a38'], ['●', '#7a4522', '#fff']],
});
