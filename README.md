# GameBook

Compteur de points pour jeux de société : Skyjo, Uno, Tarot, Yams, dames, dominos, échecs, bataille navale, tic-tac-toe, Monopoly, Trivial Pursuit, et les jeux que vous créez dans l'application.
Aucun compte ni serveur : les données restent dans le navigateur, et l'application fonctionne hors ligne une fois ouverte.

## Mise en ligne

Settings → Pages → *Deploy from a branch* → `main`, dossier `/ (root)`.
Sur iPhone : ouvrir l'adresse dans Safari, puis Partager → Sur l'écran d'accueil.

## Ajouter un jeu

**Sans code :** bouton « Créer un jeu » sur l'accueil (nom, sens du gagnant, limite de points).

**Où l'on compte juste les victoires :** copier `js/jeux/tic-tac-toe.js`, puis suivre les étapes 2 et 3 ci-dessous.

**Avec des règles particulières :**

1. Copier `js/jeux/skyjo.js` sous un nouveau nom et l'adapter.
2. L'importer et l'ajouter à la liste dans `js/jeux/index.js`.
3. Ajouter le fichier à la liste `FICHIERS` de `sw.js` et changer le numéro de `CACHE`.

Un jeu décrit :

| Propriété | Rôle |
|---|---|
| `id`, `nom`, `resume`, `min`, `max`, `unite` | Identité et nombre de joueurs. Ne plus changer `id` ensuite. |
| `categorie` | Rubrique de l'accueil, parmi `CATEGORIES` dans `js/jeux/index.js` |
| `theme`, `art` | Couleurs de l'écran et les trois cartes de l'accueil |
| `params` | Réglages avant la partie : `nombre`, `ouinon`, `choix` ou `ensembles` (liste définie par l'utilisateur, choix multiple) |
| `champs(ctx, manche)` | Ce qu'on saisit : `joueur`, `points`, `choix` ou `nombre` |
| `points(ctx, manche)` | Points de chaque joueur pour la manche |
| `gagnant(params)` | `'bas'` ou `'haut'` |
| `limite(params)` | Limite affichée en barre, ou 0 |
| `finie(ctx, totaux, nbManches)` | Vrai quand la partie est terminée |
| `feuille` | Facultatif : grille de cases à remplir au lieu de manches (voir `yams.js`, `monopoly.js`, `trivial-pursuit.js`) |
| `vainqueurs` | Facultatif : gagnants quand le total ne suffit pas à les désigner |
| `marque`, `texte`, `donneur` | Facultatifs : annotation d'un score, résumé de manche, donneur affiché |

`ctx` contient `n` (nombre de joueurs), `noms` et `params`.

## Tests

`node --test`

Uno, Skyjo, Yahtzee, Monopoly et Trivial Pursuit sont des marques de leurs propriétaires ; ce projet personnel n'y est pas affilié.
