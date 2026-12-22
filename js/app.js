import { JEUX, CATEGORIES } from './jeux/index.js';
import { creerPerso } from './jeux/perso.js';
import { S, charger, garder, remplacer, valide, nouvelId, sauvegardeOk } from './donnees.js';

const app = document.getElementById('app');
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const f = n => n == null ? '–' : String(n).replace('-', '−').replace('.', ',');
const signe = n => (n > 0 ? '+' : '') + f(n);
const lire = t => { t = String(t).trim().replace('−', '-').replace(',', '.'); return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null; };
const COULEURS = ['#86d3f2', '#ffb199', '#8fd98f', '#ffdc52', '#d3b5ff', '#ff9ec4', '#7fe0cf', '#f0b45c', '#b9c6ff', '#d6dd7a'];
const couleur = c => /^#[0-9a-f]{6}$/i.test(c) ? c : COULEURS[0];

const jeux = () => [...JEUX, ...S.perso.map(creerPerso)];
const jeu = id => jeux().find(j => j.id === id);
const partie = id => S.parties.find(p => p.id === id);
const profil = j => S.joueurs.find(x => x.id === j.id) ?? j; // un joueur renommé l'est aussi dans ses parties
const pastille = j => `<span class="dot" style="background:${couleur(j.couleur)}">${esc([...j.nom][0]?.toUpperCase())}</span>`;
const date = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

// ---------- Calculs communs ----------
const contexte = p => ({ n: p.joueurs.length, noms: p.joueurs.map(j => profil(j).nom), params: p.params });
function bilan(p) {
  const d = jeu(p.jeu), ctx = contexte(p), pts = p.manches.map(r => d.points(ctx, r));
  const totaux = p.joueurs.map((_, i) => pts.reduce((t, l) => t + l[i], 0));
  const bas = d.gagnant(p.params) === 'bas', mieux = bas ? Math.min(...totaux) : Math.max(...totaux);
  const v = d.vainqueurs?.(ctx, totaux, p.manches);
  return { d, ctx, pts, totaux, bas, gagnants: p.joueurs.filter((_, i) => v ? v.includes(i) : totaux[i] === mieux),
    tour: d.feuille ? d.feuille.remplies && Math.min(...p.manches[0].g.map(g => d.feuille.remplies(g, p.params))) + 1 : p.manches.length + 1,
    finie: !!p.close || d.finie(ctx, totaux, p.manches.length, p.manches) };
}
// Séries définies par l'utilisateur pour un jeu (éditions de cartes du Trivial Pursuit)
const ensembles = id => [...(S.ensembles[id] ?? [])].sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
const nomsEnsembles = p => jeu(p.jeu).params.filter(q => q.type === 'ensembles')
  .flatMap(q => (p.params[q.id] ?? []).map(x => ensembles(p.jeu).find(y => y.id === x.id)?.nom ?? x.nom)).join(', ');
const visibles = () => S.parties.filter(p => jeu(p.jeu)).sort((a, b) => b.date - a.date);

// ---------- Navigation ----------
let ui = {}; // état passager de l'écran affiché
const aller = h => { if (location.hash === '#' + h) afficher(true); else location.hash = h; };
function theme(d) {
  const st = document.documentElement.style;
  for (const k of ['bg', 'ink', 'go', 'gotxt']) d ? st.setProperty('--' + k, d.theme[k]) : st.removeProperty('--' + k);
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor;
}
function afficher(haut) {
  const [ecran, id] = (location.hash.slice(1) || 'accueil').split(/-(.*)/);
  const y = scrollY, vue = VUES[ecran] ?? VUES.accueil;
  const html = vue(id);
  if (html == null) { location.replace('#accueil'); return; }
  app.innerHTML = (sauvegardeOk ? '' : '<p class="in err" role="alert">Le navigateur refuse d’enregistrer : tes scores seront perdus à la fermeture.</p>') + html;
  if (ecran === 'saisie') apercu();
  scrollTo(0, haut === true ? 0 : y);
}
const retour = (h, t) => `<button class="link" data-a="aller" data-h="${esc(h)}">‹ ${t}</button>`;

// ---------- Écrans ----------
const VUES = {
  accueil() {
    theme(null);
    const cours = visibles().filter(p => !bilan(p).finie);
    return `<div class="home"><div class="in"><div class="top"><h1>GameBook</h1><nav><button data-a="aller" data-h="joueurs">Joueurs</button><button data-a="aller" data-h="historique">Historique</button></nav></div>
    ${cours.length ? `<h2>Parties en cours</h2>${cours.map(ligne).join('')}<div style="height:14px"></div>` : ''}</div>
    ${CATEGORIES.map(([c, titre]) => { const l = jeux().filter(d => !d.cache && d.categorie === c).sort((a, b) => a.nom.localeCompare(b.nom, 'fr')); const ouverte = S.ouvertes.includes(c);
      return l.length ? `<h2 class="cat"><button data-a="categorie" data-c="${c}" aria-expanded="${ouverte}"><span class="grow">${titre}<small>${ouverte ? '' : esc(l.map(d => d.nom).join(', '))}</small></span><svg viewBox="0 0 20 20" width="20" aria-hidden="true"><path d="M4 7l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button></h2>` + (ouverte ? l : []).map(d => `<button class="game" data-a="aller" data-h="jeu-${esc(d.id)}" style="--bg:${d.theme.bg};--ink:${d.theme.ink}"><span class="grow"><b>${esc(d.nom)}</b><small>${esc(d.resume)}</small></span><span class="art" aria-hidden="true">${d.art.map(([t, b, c]) => `<i${typeof t === 'number' ? ' class="de"' : ''} style="background:${b};color:${c}">${Array.isArray(t) ? domino(t) : typeof t === 'number' ? de(t) : esc(t)}</i>`).join('')}</span></button>`).join('') : ''; }).join('')}
    <div class="in" style="padding-top:16px"><button class="go" data-a="aller" data-h="fiche-">Créer un jeu</button></div></div>`;
  },

  // Réglages d'une nouvelle partie
  jeu(id) {
    const d = jeu(id); if (!d) return null;
    theme(d);
    if (ui.jeu !== id) {
      const der = S.derniers[id] ?? {};
      ui = { jeu: id, params: Object.fromEntries(d.params.map(q => [q.id, q.type === 'ensembles' ? (der.params?.[q.id] ?? []).map(x => x.id).filter(x => ensembles(id).some(y => y.id === x)) : der.params?.[q.id] ?? q.defaut])),
        choisis: (der.joueurs ?? []).filter(x => S.joueurs.some(j => j.id === x)).slice(0, d.max) };
    }
    const nb = d.min === d.max ? d.min : `${d.min} à ${d.max}`, complet = ui.choisis.length >= d.max;
    return `<div class="in">${retour('accueil', 'Accueil')}<h1>${esc(d.nom)}</h1><p>${esc(d.resume)}.</p>
    <div class="panel"><h2>Qui joue ? <span class="small">(${nb} joueurs)</span></h2><p class="small" role="status" style="margin-bottom:10px">${ui.choisis.length} choisi${ui.choisis.length > 1 ? 's' : ''} sur ${d.max}${complet ? ' : complet. Touche un joueur choisi pour le retirer.' : ''}</p>
    <div class="chips">${S.joueurs.map(j => { const k = ui.choisis.indexOf(j.id); return `<button data-a="choisir" data-id="${esc(j.id)}" aria-pressed="${k >= 0}"${complet && k < 0 ? ' disabled' : ''}>${pastille(j)}<span class="name">${esc(j.nom)}</span>${k >= 0 ? `<span>${k + 1}</span>` : ''}</button>`; }).join('')}</div>
    ${S.joueurs.length ? '<p class="help">Touche les joueurs dans l’ordre de la table.</p>' : ''}
    <form class="row" data-f="ajouter" style="margin-top:12px"><input id="nouveau" class="grow" maxlength="16" autocomplete="off" autocapitalize="words" placeholder="Nouveau joueur" aria-label="Nom du nouveau joueur"><button class="quiet">Ajouter</button></form></div>
    ${d.params.length ? `<div class="panel">${d.params.map(q => champParam(q)).join('<div style="height:14px"></div>')}</div>` : ''}
    <p id="err" class="err" role="alert"></p><button class="go" data-a="lancer">Commencer la partie</button>
    ${d.perso ? `<button class="quiet" style="width:100%" data-a="aller" data-h="fiche-${esc(id)}">Modifier ce jeu</button>` : ''}</div>`;
  },

  // Tableau des scores
  partie(id) {
    const p = partie(id); if (!p || !jeu(p.jeu)) return null;
    if (jeu(p.jeu).feuille) return vueFeuille(p);
    const b = bilan(p), { d, ctx, totaux } = b, n = p.manches.length, lim = d.limite(p.params), der = b.pts[n - 1];
    theme(d);
    const noms = b.gagnants.map(j => profil(j).nom), M = d.unite;
    const titre = b.finie && n ? (noms.length > 1 ? 'Égalité : ' + noms.join(', ') : noms[0] + ' gagne !') : `${M[0].toUpperCase() + M.slice(1)} ${n + 1}`;
    const infos = [d.nom, b.finie ? `${n} ${M}${n > 1 ? 's' : ''}` : lim ? `fin à ${lim} ${d.mesure ?? 'point'}${lim > 1 ? 's' : ''}` : p.params.donnes ? `sur ${p.params.donnes}` : '', d.donneur && !b.finie ? `${d.donneur === true ? 'donneur' : d.donneur} : ${ctx.noms[n % ctx.n]}` : ''].filter(Boolean).join(' · ');
    return `<div class="in">${retour('accueil', 'Accueil')}<h1>${esc(titre)}</h1><p>${esc(infos)}</p>
    <ol id="rank">${totaux.map((t, i) => [t, i]).sort((x, y) => b.bas ? x[0] - y[0] : y[0] - x[0]).map(([t, i]) => { const j = profil(p.joueurs[i]), c = couleur(j.couleur);
      return `<li><span class="tot" style="background:${c}">${f(t)}</span><div><div class="name">${esc(j.nom)}</div>${lim ? `<div class="bar"><i style="background:${c};width:${Math.max(0, Math.min(100, t / lim * 100))}%"></i></div>` : ''}</div><span class="d">${der ? signe(der[i]) : ''}</span></li>`; }).join('')}</ol>
    ${b.finie ? '<button class="go" data-a="rejouer">Rejouer avec les mêmes joueurs</button>' : d.rapide ? `<div class="panel"><h2>${esc(d.champs(ctx)[0].nom)}</h2><div class="rapide">${ctx.noms.map((x, i) => `<button data-a="rapide" data-n="${i}" style="background:${couleur(profil(p.joueurs[i]).couleur)};color:#1e1a38">${esc(x)}</button>`).join('')}${d.champs(ctx)[0].nul ? `<button data-a="rapide" data-n="-1">${esc(d.champs(ctx)[0].nul)}</button>` : ''}</div></div>` : `<button class="go" data-a="saisir">${p.brouillon && p.brouillon.k === n ? 'Reprendre la saisie' : `Saisir la ${M} ${n + 1}`}</button>`}
    ${n ? `<div class="panel"><h2>Détail des ${M}s</h2><p class="small">Touche un numéro pour corriger.</p><div class="scroll"><table><thead><tr><th></th>${ctx.noms.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>
    ${p.manches.map((r, k) => `<tr><th scope="row"><button data-a="corriger" data-k="${k}" aria-label="Corriger la ${M} ${k + 1}">${k + 1}</button></th>${b.pts[k].map((v, i) => { const m = d.marque?.(ctx, r, i); return `<td${m ? ' class="x2"' : ''}>${f(v)}${m ? ` (${m})` : ''}</td>`; }).join('')}</tr>${d.texte?.(ctx, r) ? `<tr class="note"><td colspan="${ctx.n + 1}">${esc(d.texte(ctx, r))}</td></tr>` : ''}`).join('')}</tbody></table></div></div>` : ''}
    <div class="row">${p.close ? '<button class="quiet grow" data-a="rouvrir">Reprendre la partie</button>' : !b.finie && n ? '<button class="quiet grow" data-a="clore">Terminer la partie</button>' : ''}${confirmer('supprimerPartie', 'Supprimer')}</div></div>`;
  },

  // Saisie d'une manche
  saisie(id) {
    const p = partie(id); if (!p?.brouillon || !jeu(p.jeu)) return null;
    const d = jeu(p.jeu), b = p.brouillon, ctx = contexte(p), M = d.unite;
    theme(d);
    return `<div class="in">${retour('partie-' + id, 'Scores')}<h1>${M[0].toUpperCase() + M.slice(1)} ${b.k + 1}</h1>
    ${d.champs(ctx, b.r).map(c => `<div class="panel">${champSaisie(c, p, b, ctx)}</div>`).join('')}
    <div class="panel"><h2>Résultat</h2><div id="apercu"></div></div>
    <p id="err" class="err" role="alert"></p><button class="go" data-a="valider">Valider la ${M}</button>
    <div class="row"><button class="quiet grow" data-a="annuler">Annuler</button>${b.k < p.manches.length ? confirmer('supprimerManche', 'Supprimer') : ''}</div></div>`;
  },

  joueurs() {
    theme(null);
    const st = {};
    for (const p of visibles()) { const b = bilan(p); if (!b.finie || !p.manches.length) continue;
      for (const j of p.joueurs) { const s = st[j.id] ??= [0, 0]; s[0]++; if (b.gagnants.includes(j)) s[1]++; } }
    return `<div class="in flat">${retour('accueil', 'Accueil')}<h1>Joueurs</h1>
    <form class="row" data-f="ajouter" style="margin:14px 0"><input id="nouveau" class="grow" maxlength="16" autocomplete="off" autocapitalize="words" placeholder="Nom du joueur" aria-label="Nom du nouveau joueur"><button class="btn" style="background:var(--go);color:var(--gotxt)">Ajouter</button></form>
    <p id="err" class="err" role="alert"></p>
    ${S.joueurs.map(j => { const [n, v] = st[j.id] ?? [0, 0]; return `<div class="panel"><div class="row"><input type="color" data-i="couleur" data-id="${esc(j.id)}" value="${couleur(j.couleur)}" aria-label="Couleur de ${esc(j.nom)}"><input class="grow" data-i="nom" data-id="${esc(j.id)}" maxlength="16" value="${esc(j.nom)}" aria-label="Nom du joueur"></div>
    <div class="row" style="justify-content:space-between"><p class="small">${n ? `${n} partie${n > 1 ? 's' : ''} terminée${n > 1 ? 's' : ''}, ${v} victoire${v > 1 ? 's' : ''}` : 'Aucune partie terminée'}</p>${confirmer('supprimerJoueur', 'Supprimer', j.id)}</div></div>`; }).join('') || '<p>Ajoute les personnes qui jouent avec toi. Tu les retrouveras dans tous les jeux.</p>'}</div>`;
  },

  historique() {
    theme(null);
    const l = visibles();
    return `<div class="in flat">${retour('accueil', 'Accueil')}<h1>Historique</h1><div style="height:10px"></div>${l.map(ligne).join('') || '<p>Aucune partie pour l’instant.</p>'}
    <div class="panel" style="margin-top:20px"><h2>Sauvegarde</h2><p class="small">Tes données restent sur cet appareil. Exporte un fichier pour les garder ailleurs ou les copier sur un autre appareil.</p>
    <div class="row wrap" style="margin-top:12px"><button class="quiet grow" data-a="exporter">Exporter</button><button class="quiet grow" data-a="importer">Importer</button></div><input id="fichier" type="file" accept=".json,application/json" hidden>
    ${ui.import ? `<p class="err">Remplacer toutes les données de cet appareil par ce fichier (${ui.import.joueurs.length} joueurs, ${ui.import.parties.length} parties) ?</p><div class="row"><button class="go grow" style="margin:0" data-a="remplacer">Remplacer</button><button class="quiet grow" data-a="oublier">Annuler</button></div>` : ''}
    <p id="err" class="err" role="alert"></p></div></div>`;
  },

  // Créer ou modifier un jeu maison
  fiche(id) {
    const x = id ? S.perso.find(q => q.id === id) : null; if (id && !x) return null;
    theme(null);
    if (ui.fiche !== (id || 'nouveau')) ui = { fiche: id || 'nouveau', nom: x?.nom ?? '', gagnant: x?.gagnant ?? 'haut', limite: x?.limite ?? 0, categorie: x?.categorie ?? 'autres' };
    return `<div class="in flat">${retour(id ? 'jeu-' + id : 'accueil', 'Retour')}<h1>${id ? 'Modifier le jeu' : 'Créer un jeu'}</h1><p>Pour tout jeu où l’on ajoute des points à chaque manche.</p>
    <div class="panel"><label for="fnom"><strong>Nom du jeu</strong></label><input id="fnom" data-i="fiche" data-k="nom" maxlength="24" autocomplete="off" style="margin-top:8px" value="${esc(ui.nom)}"></div>
    <div class="panel"><label for="fcat"><strong>Rubrique de l’accueil</strong></label><select id="fcat" data-i="fiche" data-k="categorie" style="margin-top:8px">${CATEGORIES.map(([c, t]) => `<option value="${c}"${c === ui.categorie ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
    <div class="panel"><fieldset><legend>Qui gagne ?</legend><div class="chips">${[['haut', 'Le plus grand total'], ['bas', 'Le plus petit total']].map(([v, t]) => `<button data-a="fgagnant" data-v="${v}" aria-pressed="${ui.gagnant === v}">${t}</button>`).join('')}</div></fieldset></div>
    <div class="panel row"><label class="grow" for="flim">Fin de partie à (points, 0 = sans limite)</label><input id="flim" class="num" data-i="fiche" data-k="limite" inputmode="numeric" value="${esc(ui.limite)}"></div>
    <p id="err" class="err" role="alert"></p><button class="go" data-a="garderFiche">Enregistrer</button>${id ? confirmer('supprimerJeu', 'Supprimer ce jeu') : ''}</div>`;
  },
};

// Face d'un dé
const POINTS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const pions = (n, y = 0) => POINTS[n].map(k => `<circle cx="${6 + k % 3 * 9}" cy="${y + 6 + Math.floor(k / 3) * 9}" r="2.8" fill="currentColor"/>`).join('');
const de = n => `<svg viewBox="0 0 30 30" width="100%">${pions(n)}</svg>`;
const domino = ([a, b]) => `<svg viewBox="0 0 30 60" height="70">${pions(a)}<path d="M3 30h24" stroke="currentColor" stroke-width="1.5"/>${pions(b, 30)}</svg>`;

// Jeux à feuille de score (Yams) : une colonne par joueur, une ligne par case
function vueFeuille(p) {
  const b = bilan(p), { d, ctx, totaux } = b, F = d.feuille, G = p.manches[0].g, cs = F.cases(p.params);
  theme(d);
  const faites = F.remplies && G.map(g => F.remplies(g, p.params)), tour = b.finie || !faites ? -1 : faites.indexOf(Math.min(...faites));
  const noms = b.gagnants.map(j => profil(j).nom);
  const titre = !b.finie ? (faites ? ctx.noms[tour] + ' joue' : d.nom) : ctx.n === 1 ? `${f(totaux[0])} points` : noms.length > 1 ? 'Égalité : ' + noms.join(', ') : noms[0] + ' gagne !';
  const lignes = cs.map(c => `<tr><th scope="row">${c.couleur ? `<i class="part" style="background:${c.couleur}"></i>` : ''}${esc(c.nom)}</th>${G.map((g, i) => { const v = g[c.id], ok = !c.si || c.si(g);
      return `<td><button data-a="${c.bascule ? 'basculer' : 'ouvrirCase'}"${c.bascule ? ` aria-pressed="${!!v}"${v && ok && c.couleur ? ` style="background:${c.couleur};color:#1e1a38"` : ''}` : ''} data-n="${i}" data-c="${c.id}" class="${v == null ? '' : v ? 'plein' : 'barre'}"${ok ? '' : ' disabled'} aria-label="${esc(c.nom)}, ${esc(ctx.noms[i])} : ${v == null ? 'vide' : c.bascule ? 'oui' : v || (c.nombre ? 0 : 'barré')}">${v == null || !ok ? '' : c.bascule ? '✓' : c.nombre ? f(v) : v === 0 ? '×' : c.montre ? c.montre(v) : v}</button></td>`; }).join('')}</tr>`
    + (F.calculs[c.id] ? `<tr class="calc"><th scope="row">${esc(F.calculs[c.id].nom)}</th>${G.map(g => `<td>${F.calculs[c.id].valeur(g)}</td>`).join('')}</tr>` : '')).join('');
  let choix = '';
  if (ui.case) {
    const { i, id } = ui.case, c = cs.find(x => x.id === id), v = G[i][id], bt = x => `<button data-a="remplir" data-v="${x}" aria-pressed="${v === x}">${c.montre ? c.montre(x) : x}</button>`;
    choix = `<div class="voile" data-a="fermerCase"></div><div class="feuillet${c.nombre ? ' haut' : ''}" role="dialog" aria-modal="true" aria-label="${esc(c.nom)}"><h2>${esc(c.nom)} · ${esc(ctx.noms[i])}</h2><p class="small">${esc(c.aide)}</p>
    ${c.nombre ? `<form class="row" data-f="montant" style="margin:14px 0"><input id="montant" class="grow" inputmode="numeric" autocomplete="off" aria-label="${esc(c.nom)}" value="${v ?? ''}"><button class="btn" style="background:var(--go);color:var(--gotxt)">Valider</button></form><p id="err" class="err" role="alert"></p>` : `<div class="valeurs">${c.valeurs.map(bt).join('')}</div>`}
    <div class="row">${c.facultatif || c.nombre ? '' : '<button class="quiet grow" data-a="remplir" data-v="0">Barrer (0)</button>'}${v != null ? '<button class="quiet grow" data-a="remplir" data-v="">Vider</button>' : ''}<button class="quiet grow" data-a="fermerCase">Annuler</button></div></div>`;
  }
  return `<div class="in">${retour('accueil', 'Accueil')}<h1>${esc(titre)}</h1><p>${b.finie || faites ? esc(d.nom) + ' · ' : ''}${b.finie ? 'partie terminée' : !faites ? esc(F.consigne) : `tour ${b.tour} sur ${F.total}`}</p>${nomsEnsembles(p) ? `<p><strong>Cartes :</strong> ${esc(nomsEnsembles(p))}</p>` : ''}
  ${b.finie ? '<button class="go" data-a="rejouer">Rejouer avec les mêmes joueurs</button>' : ''}
  <div class="panel grille"><div class="scroll"><table><thead><tr><th></th>${ctx.noms.map((x, i) => `<th scope="col"${i === tour ? ' class="tour"' : ''}>${esc(x)}</th>`).join('')}</tr></thead><tbody>${lignes}
  <tr class="total"><th scope="row">Total</th>${totaux.map((t, i) => `<td><span style="background:${couleur(profil(p.joueurs[i]).couleur)}">${f(t)}${faites || !F.total ? '' : '/' + F.total}</span></td>`).join('')}</tr></tbody></table></div></div>
  <div class="row">${p.close ? '<button class="quiet grow" data-a="rouvrir">Reprendre la partie</button>' : !b.finie && G.some(g => Object.keys(g).length) ? '<button class="quiet grow" data-a="clore">Terminer la partie</button>' : ''}${confirmer('supprimerPartie', 'Supprimer')}</div></div>${choix}`;
}

function ligne(p) {
  const b = bilan(p), n = p.manches.length, noms = b.gagnants.map(j => profil(j).nom).join(', ');
  return `<button class="resume" data-a="aller" data-h="partie-${esc(p.id)}"><span class="bar1" style="--bg:${b.d.theme.bg}"></span><span class="grow"><span class="name">${esc(b.d.nom)} · ${b.finie && n ? esc(noms) + (b.gagnants.length > 1 ? ' à égalité' : ' gagne') : b.tour ? b.d.unite + ' ' + b.tour : 'en cours'}</span><span class="small name" style="display:block;font-weight:500">${esc(b.ctx.noms.join(', '))}<br>${nomsEnsembles(p) ? 'Cartes : ' + esc(nomsEnsembles(p)) + '<br>' : ''}${date(p.date)}</span></span><span aria-hidden="true">›</span></button>`;
}
// Bouton à deux temps : le premier appui demande confirmation.
const confirmer = (a, t, id = '') => `<button class="quiet${id ? '' : ' grow'}" data-a="${a}" data-sur="${t}" data-id="${esc(id)}">${t}</button>`;

function champParam(q) {
  const v = ui.params[q.id];
  if (q.type === 'nombre') return `<div class="row"><label class="grow" for="p-${q.id}">${esc(q.nom)}</label><input id="p-${q.id}" class="num" data-i="param" data-q="${q.id}" inputmode="numeric" value="${esc(v)}"></div>`;
  if (q.type === 'ensembles') {
    const l = ensembles(ui.jeu);
    return `<fieldset><legend>${esc(q.nom)}</legend>${ui.gerer
      ? l.map(x => `<div class="row"><input class="grow" data-i="ensemble" data-id="${esc(x.id)}" maxlength="40" value="${esc(x.nom)}" aria-label="Nom de l’édition">${confirmer('supprimerEnsemble', 'Supprimer', x.id)}</div>`).join('')
      : `<div class="chips">${l.map(x => `<button data-a="ensemble" data-q="${q.id}" data-id="${esc(x.id)}" aria-pressed="${v.includes(x.id)}"><span class="name">${v.includes(x.id) ? '✓ ' : ''}${esc(x.nom)}</span></button>`).join('')}</div>
      <p class="help">${l.length ? 'Touche une ou plusieurs éditions. Ce choix est facultatif.' : 'Ajoute les éditions que tu possèdes. Tu pourras ensuite en choisir une ou plusieurs à chaque partie.'}</p>`}
    <form class="row" data-f="ensemble" data-q="${q.id}" style="margin-top:12px"><input id="nouvelEnsemble" class="grow" maxlength="40" autocomplete="off" placeholder="${esc(q.exemple)}" aria-label="Nom de la nouvelle édition"><button class="quiet">Ajouter</button></form>
    ${l.length || ui.gerer ? `<button class="quiet" style="width:100%;margin-top:10px" data-a="gerer">${ui.gerer ? 'Terminé' : 'Renommer ou supprimer'}</button>` : ''}</fieldset>`;
  }
  const opts = q.type === 'ouinon' ? [[true, 'Oui'], [false, 'Non']] : q.options;
  return `<fieldset><legend>${esc(q.nom)}</legend><div class="chips">${opts.map(([o, t], i) => `<button data-a="param" data-q="${q.id}" data-n="${i}" aria-pressed="${o === v}">${esc(t)}</button>`).join('')}</div></fieldset>`;
}

function champSaisie(c, p, b, { noms }) {
  const v = b.r[c.id], aide = c.aide ? `<p class="help">${esc(c.aide)}</p>` : '';
  if (c.type === 'joueur') return `<fieldset><legend>${esc(c.nom)}</legend><div class="chips">${noms.map((x, i) => `<button data-a="valeur" data-c="${c.id}" data-n="${i}" aria-pressed="${v === i}"><span class="name">${esc(x)}</span></button>`).join('')}${c.nul ? `<button data-a="valeur" data-c="${c.id}" data-n="-1" aria-pressed="${v === -1}">${esc(c.nul)}</button>` : ''}</div>${aide}</fieldset>`;
  if (c.type === 'choix') return `<fieldset><legend>${esc(c.nom)}</legend><div class="chips">${c.options.map(([o, t]) => `<button data-a="valeur" data-c="${c.id}" data-v="${o}" aria-pressed="${v === o}">${esc(t)}</button>`).join('')}</div>${aide}</fieldset>`;
  if (c.type === 'nombre') return `<div class="row"><label class="grow" for="c-${c.id}"><strong>${esc(c.nom)}</strong></label><input id="c-${c.id}" class="num" data-i="nombre" data-c="${c.id}" inputmode="${c.demi ? 'decimal' : 'numeric'}" value="${v == null ? '' : f(v)}"></div>${aide}`;
  // type « points » : un total par joueur
  const sauf = c.sauf?.(b.r), actifs = noms.map((_, i) => i).filter(i => i !== sauf);
  const moins = i => c.negatif ? `<button class="quiet" data-a="signe" data-c="${c.id}" data-n="${i}" aria-label="Changer le signe">+/−</button>` : '';
  const saisie = i => `<input id="c-${c.id}-${i}" class="num" data-i="points" data-c="${c.id}" data-n="${i}" inputmode="numeric" autocomplete="off" aria-label="Points de ${esc(noms[i])}" value="${v[i] ?? ''}">`;
  if (!c.cartes) return `<h2>${esc(c.nom)}</h2>${actifs.map(i => `<div class="row"><span class="grow name">${esc(noms[i])}</span>${moins(i)}${saisie(i)}</div>`).join('')}${aide}`;
  const s = actifs.includes(b.sel) ? b.sel : actifs[0], log = b.log[s] ?? [], suite = actifs[actifs.indexOf(s) + 1];
  return `<h2>${esc(c.nom)}</h2><div class="who">${actifs.map(i => `<button data-a="sel" data-n="${i}" aria-pressed="${i === s}">${pastille(profil(p.joueurs[i]))}<span class="name">${esc(noms[i])}</span><em data-val="${i}">${f(v[i])}</em></button>`).join('')}</div>
  <div class="row"><strong class="grow name">${esc(noms[s])}</strong>${moins(s)}${saisie(s)}</div>
  <div class="pad">${c.cartes.map((k, i) => `<button class="${k.l ?? ''}" style="background:${k.c[0]};color:${k.c[1]}" data-a="carte" data-c="${c.id}" data-n="${s}" data-k="${i}" aria-label="Carte ${esc(k.t ?? f(k.v))}">${esc(k.t ?? f(k.v))}</button>`).join('')}</div>
  <div class="row"><span id="log" class="grow">${log.length ? log.map(f).join(' · ') : esc(c.aide)}</span>${log.length ? `<button class="quiet" data-a="retirer" data-c="${c.id}" data-n="${s}">Retirer</button>` : ''}${suite != null ? `<button class="quiet" data-a="sel" data-n="${suite}">Suivant</button>` : ''}</div>`;
}

// ---------- Saisie : vérification et aperçu ----------
const courante = () => partie(location.hash.split(/-(.*)/)[1]);
function probleme(p) {
  const { r } = p.brouillon, ctx = contexte(p);
  for (const c of jeu(p.jeu).champs(ctx, r)) {
    const v = r[c.id];
    if (c.type === 'points') {
      const sauf = c.sauf?.(r);
      for (let i = 0; i < ctx.n; i++) if (i !== sauf) {
        if (v[i] == null) return [`Il manque les points de ${ctx.noms[i]}.`, i];
        if (!Number.isInteger(v[i]) || v[i] < c.min || v[i] > c.max) return [`Le total de ${ctx.noms[i]} n’est pas possible.`, i];
      }
    } else if (v == null) return [c.type === 'joueur' ? `Réponds à « ${c.nom} »` : `Il manque : ${c.nom.toLowerCase()}.`];
    else if (c.type === 'nombre' && (v < c.min || v > c.max || !Number.isInteger(c.demi ? v * 2 : v))) return [`${c.nom} : entre ${c.min} et ${c.max}.`];
  }
  return null;
}
function apercu() {
  const p = courante(), b = p.brouillon, e = probleme(p), ctx = contexte(p);
  $('apercu').innerHTML = e ? `<span class="small">${esc(e[0])}</span>` : jeu(p.jeu).points(ctx, b.r).map((v, i) => `<span>${esc(ctx.noms[i])} ${signe(v)}</span>`).join('');
  for (const x of app.querySelectorAll('[data-val]')) x.textContent = f(b.r.pts?.[x.dataset.val]);
}
function brouillon(p, k) {
  const d = jeu(p.jeu), ctx = contexte(p), r = structuredClone(p.manches[k] ?? {});
  for (const c of d.champs(ctx, r)) r[c.id] ??= c.type === 'points' ? ctx.noms.map(() => null) : c.defaut ?? null;
  p.brouillon = { k, r, sel: 0, log: {} };
  garder(); aller('saisie-' + p.id);
}
function demarrer(d, params, joueurs) {
  const p = { id: nouvelId(), jeu: d.id, date: Date.now(), params: { ...params }, joueurs, manches: [] };
  if (d.feuille) p.manches.push(d.feuille.nouvelle(contexte(p)));
  S.parties.push(p); garder(); aller('partie-' + p.id);
}
const erreur = t => { const e = $('err'); if (e) { e.textContent = t; e.scrollIntoView({ block: 'center' }); } };
const maj = () => { garder(); afficher(); };

// ---------- Actions ----------
const ACTIONS = {
  aller: b => aller(b.h),
  categorie({ c }) { S.ouvertes = S.ouvertes.includes(c) ? S.ouvertes.filter(x => x !== c) : [...S.ouvertes, c]; maj(); app.querySelector(`.cat [data-c="${c}"]`).focus({ preventScroll: true }); },
  choisir({ id }) { const k = ui.choisis.indexOf(id); if (k >= 0) ui.choisis.splice(k, 1); else if (ui.choisis.length < jeu(ui.jeu).max) ui.choisis.push(id); afficher(); },
  param({ q, n }) { const x = jeu(ui.jeu).params.find(y => y.id === q); ui.params[q] = x.type === 'ouinon' ? n === '0' : x.options[n][0]; afficher(); },
  ensemble({ q, id }) { const l = ui.params[q], k = l.indexOf(id); k < 0 ? l.push(id) : l.splice(k, 1); afficher(); },
  gerer() { ui.gerer = !ui.gerer; afficher(); },
  supprimerEnsemble({ id }) { // les parties déjà jouées gardent le nom
    S.ensembles[ui.jeu] = S.ensembles[ui.jeu].filter(x => x.id !== id);
    for (const q of jeu(ui.jeu).params) if (q.type === 'ensembles') ui.params[q.id] = ui.params[q.id].filter(x => x !== id);
    maj();
  },
  lancer() {
    const d = jeu(ui.jeu), n = ui.choisis.length;
    if (n < d.min || n > d.max) return erreur(`Il faut de ${d.min} à ${d.max} joueurs, tu en as choisi ${n}.`);
    for (const q of d.params) if (q.type === 'nombre') {
      const v = lire(ui.params[q.id]);
      if (!Number.isInteger(v) || v < q.min) return erreur(`« ${q.nom} » : indique un nombre entier d’au moins ${q.min}.`);
      ui.params[q.id] = v;
    }
    for (const q of d.params) if (q.type === 'ensembles') ui.params[q.id] = ensembles(d.id).filter(x => ui.params[q.id].includes(x.id)).map(x => ({ ...x }));
    S.derniers[d.id] = { params: { ...ui.params }, joueurs: [...ui.choisis] };
    const { params, choisis } = ui; ui = {};
    demarrer(d, params, choisis.map(i => ({ ...S.joueurs.find(j => j.id === i) })));
  },
  rapide({ n }) { const p = courante(); p.manches.push({ gagne: Number(n) }); maj(); },
  saisir() { const p = courante(), n = p.manches.length; p.brouillon?.k === n ? aller('saisie-' + p.id) : brouillon(p, n); },
  ouvrirCase({ n, c }) { ui.case = { i: Number(n), id: c }; afficher(); (app.querySelector('#montant') ?? app.querySelector('.feuillet button')).focus({ preventScroll: true }); },
  basculer({ n, c }) { const g = courante().manches[0].g[n]; if (g[c]) delete g[c]; else g[c] = 1; maj(); },
  fermerCase() { ui = {}; afficher(); },
  remplir({ v }) {
    const { i, id } = ui.case, g = courante().manches[0].g[i];
    if (v === '') delete g[id]; else g[id] = Number(v);
    ui = {}; maj();
  },
  corriger({ k }) { brouillon(courante(), Number(k)); },
  rejouer() { const p = courante(); demarrer(jeu(p.jeu), p.params, p.joueurs.map(j => ({ ...profil(j) }))); },
  clore() { courante().close = true; maj(); scrollTo(0, 0); },
  rouvrir() { delete courante().close; maj(); },
  supprimerPartie() { const p = courante(); S.parties = S.parties.filter(x => x !== p); garder(); aller('accueil'); },
  valeur({ c, n, v }) { courante().brouillon.r[c] = n != null ? Number(n) : v; maj(); },
  sel({ n }) { courante().brouillon.sel = Number(n); maj(); },
  carte({ c, n, k }) {
    const p = courante(), b = p.brouillon, ch = jeu(p.jeu).champs(contexte(p), b.r).find(x => x.id === c), l = b.log[n] ??= [];
    if (ch.maxCartes && l.length >= ch.maxCartes) return erreur(`Un joueur a ${ch.maxCartes} cartes au maximum.`);
    l.push(ch.cartes[k].v); b.sel = Number(n); b.r[c][n] = l.reduce((a, x) => a + x, 0); maj();
  },
  retirer({ c, n }) { const b = courante().brouillon, l = b.log[n]; l.pop(); b.r[c][n] = l.length ? l.reduce((a, x) => a + x, 0) : null; maj(); },
  signe({ c, n }) { const b = courante().brouillon; if (b.r[c][n]) { b.r[c][n] *= -1; b.log[n] = []; maj(); } },
  valider() {
    const p = courante(), b = p.brouillon, e = probleme(p);
    if (e) { if (e[1] != null) { b.sel = e[1]; maj(); } return erreur(e[0]); }
    p.manches[b.k] = b.r; delete p.brouillon; garder(); aller('partie-' + p.id);
  },
  annuler() { const p = courante(); delete p.brouillon; garder(); aller('partie-' + p.id); },
  supprimerManche() { const p = courante(); p.manches.splice(p.brouillon.k, 1); delete p.brouillon; garder(); aller('partie-' + p.id); },
  supprimerJoueur({ id }) { S.joueurs = S.joueurs.filter(j => j.id !== id); maj(); },
  fgagnant({ v }) { ui.gagnant = v; afficher(); },
  garderFiche() {
    const nom = ui.nom.trim(), l = lire(ui.limite);
    if (!nom) return erreur('Donne un nom au jeu.');
    if (!Number.isInteger(l) || l < 0) return erreur('La fin de partie doit être un nombre entier, ou 0.');
    let x = S.perso.find(q => q.id === ui.fiche);
    if (!x) S.perso.push(x = { id: 'perso-' + nouvelId() });
    // Changer le sens du gagnant vaut aussi pour les parties déjà jouées à ce jeu.
    Object.assign(x, { nom, gagnant: ui.gagnant, limite: l, categorie: ui.categorie });
    if (S.derniers[x.id]) S.derniers[x.id].params = { limite: l };
    ui = {}; garder(); aller('jeu-' + x.id);
  },
  supprimerJeu() { // masqué, pour que l'historique reste lisible
    const x = S.perso.find(q => q.id === ui.fiche); x.cache = true; ui = {}; garder(); aller('accueil');
  },
  exporter() {
    const j = new Date(), nom = `gamebook-${j.getFullYear()}-${String(j.getMonth() + 1).padStart(2, '0')}-${String(j.getDate()).padStart(2, '0')}.json`;
    const fichier = new File([JSON.stringify(S)], nom, { type: 'application/json' });
    if (navigator.canShare?.({ files: [fichier] }) && matchMedia('(pointer:coarse)').matches) { navigator.share({ files: [fichier] }).catch(() => {}); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(fichier); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
  importer: () => $('fichier').click(),
  remplacer() { remplacer(ui.import); ui = {}; maj(); },
  oublier() { ui = {}; afficher(); },
};

app.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  if (b.dataset.sur && !b.dataset.ok) {
    b.dataset.ok = 1; b.textContent = 'Confirmer ?';
    setTimeout(() => { delete b.dataset.ok; b.textContent = b.dataset.sur; }, 4000);
    return;
  }
  ACTIONS[b.dataset.a](b.dataset);
});
app.addEventListener('input', e => {
  const x = e.target, { i, id, k, q, c, n } = x.dataset;
  if (i === 'param') ui.params[q] = x.value;
  else if (i === 'fiche') ui[k] = x.value;
  else if (i === 'couleur' || i === 'nom') { const j = S.joueurs.find(y => y.id === id); if (x.value.trim()) { j[i] = x.value.trim(); garder(); } }
  else if (i === 'ensemble') { if (x.value.trim()) { S.ensembles[ui.jeu].find(y => y.id === id).nom = x.value.trim(); garder(); } }
  else if (i === 'nombre') { courante().brouillon.r[c] = lire(x.value); garder(); apercu(); }
  else if (i === 'points') { const b = courante().brouillon; b.r[c][n] = lire(x.value); b.log[n] = []; const l = $('log'); if (l) l.textContent = ''; garder(); apercu(); }
});
app.addEventListener('change', async e => {
  if (e.target.id !== 'fichier' || !e.target.files[0]) return;
  try { const o = JSON.parse(await e.target.files[0].text()); if (!valide(o)) throw 0; ui = { import: o }; afficher(); }
  catch { erreur('Ce fichier n’est pas une sauvegarde GameBook.'); }
});
app.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.dataset.f === 'montant') {
    const v = lire($('montant').value);
    return Number.isInteger(v) && v >= 0 ? ACTIONS.remplir({ v }) : erreur('Indique un nombre entier, 0 ou plus.');
  }
  if (e.target.dataset.f === 'ensemble') {
    const nom = $('nouvelEnsemble').value.trim(), l = S.ensembles[ui.jeu] ??= []; if (!nom) return;
    if (l.some(x => x.nom.toLowerCase() === nom.toLowerCase())) return erreur(`« ${nom} » est déjà dans la liste.`);
    const x = { id: nouvelId(), nom };
    l.push(x); ui.params[e.target.dataset.q].push(x.id); maj(); $('nouvelEnsemble').focus();
    return;
  }
  const nom = $('nouveau').value.trim(); if (!nom) return;
  if (S.joueurs.some(j => j.nom.toLowerCase() === nom.toLowerCase())) return erreur(`${nom} est déjà dans la liste.`);
  const j = { id: nouvelId(), nom, couleur: COULEURS.find(c => !S.joueurs.some(x => x.couleur === c)) ?? COULEURS[S.joueurs.length % COULEURS.length] };
  S.joueurs.push(j); if (ui.choisis && ui.choisis.length < jeu(ui.jeu).max) ui.choisis.push(j.id); maj(); $('nouveau').focus();
});
addEventListener('keydown', e => { if (e.key === 'Escape' && ui.case) ACTIONS.fermerCase(); });
addEventListener('hashchange', () => { ui = {}; afficher(true); });

charger();
afficher(true);
navigator.storage?.persist?.().catch(() => {});
navigator.serviceWorker?.register('sw.js').catch(() => {});
