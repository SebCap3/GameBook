import { jeuDeVictoires } from './victoires.js';

export default jeuDeVictoires({
  id: 'tic-tac-toe', categorie: 'papier', nom: 'Tic-tac-toe', nul: 'Match nul',
  theme: { bg: 'light-dark(#ffb199,#3d1d14)', ink: 'light-dark(#1e1a38,#ffe6dd)', go: 'light-dark(#1e1a38,#ffb199)', gotxt: 'light-dark(#fff,#1e1a38)' },
  art: [['✕', '#1e1a38', '#fff'], ['○', '#fff', '#1e1a38'], ['✕', '#2f3fa8', '#fff']],
});
