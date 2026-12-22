import { jeuDeVictoires } from './victoires.js';

export default jeuDeVictoires({
  id: 'bataille-navale', categorie: 'papier', nom: 'Bataille navale',
  theme: { bg: 'light-dark(#1b4f8a,#0c2440)', ink: '#fff', go: '#ffd23f', gotxt: '#1e1a38' },
  art: [['B4', '#fff', '#1b4f8a'], ['✕', '#d4342c', '#fff'], ['C7', '#86d3f2', '#1e1a38']],
});
