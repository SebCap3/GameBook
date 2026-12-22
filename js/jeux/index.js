// Pour ajouter un jeu : créer son fichier dans ce dossier, l'importer ici,
// l'ajouter à la liste, puis ajouter le fichier à la liste de sw.js.
import skyjo from './skyjo.js';
import uno from './uno.js';
import tarot from './tarot.js';
import yams from './yams.js';
import batailleNavale from './bataille-navale.js';
import ticTacToe from './tic-tac-toe.js';
import monopoly from './monopoly.js';
import dames from './dames.js';
import dominos from './dominos.js';
import echecs from './echecs.js';
import trivialPursuit from './trivial-pursuit.js';

// Rubriques de l'accueil, dans l'ordre d'affichage. Les jeux y sont triés par nom.
export const CATEGORIES = [
  ['cartes', 'Jeux de cartes'],
  ['des', 'Jeux de dés'],
  ['plateau', 'Jeux de plateau'],
  ['papier', 'Papier-crayon'],
  ['autres', 'Autres jeux'],
];

export const JEUX = [skyjo, uno, tarot, yams, batailleNavale, ticTacToe, monopoly, trivialPursuit, dames, dominos, echecs];
