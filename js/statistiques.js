// Calculs et graphiques de l'onglet Statistiques. Reçoit les parties terminées : [{ p, b }], les plus récentes d'abord.
// Une victoire à égalité compte pour chacun ; une partie jouée seul ne compte pas comme une victoire.
export const gagnee = ({ p, b }, id) => p.joueurs.length > 1 && b.gagnants.some(j => j.id === id);
export const jouee = ({ p }, id) => p.joueurs.some(j => j.id === id);

export function parJoueur(xs) {
  const m = new Map();
  for (const x of xs) x.p.joueurs.forEach((j, i) => {
    const s = m.get(j.id) ?? m.set(j.id, { joueur: j, parties: 0, victoires: 0, scores: [] }).get(j.id);
    s.parties++; s.victoires += gagnee(x, j.id); s.scores.push(x.b.totaux[i]);
  });
  return [...m.values()].sort((a, b) => b.victoires - a.victoires || a.parties - b.parties);
}
export function parJeu(xs, id) {
  const m = new Map();
  for (const x of xs) {
    const s = m.get(x.b.d.id) ?? m.set(x.b.d.id, { jeu: x.b.d, parties: 0, victoires: 0 }).get(x.b.d.id);
    s.parties++; if (id) s.victoires += gagnee(x, id);
  }
  return [...m.values()].sort((a, b) => b.parties - a.parties || a.jeu.nom.localeCompare(b.jeu.nom, 'fr'));
}
export function parMois(xs, maintenant = new Date(), nb = 6) {
  return Array.from({ length: nb }, (_, i) => {
    const d = new Date(maintenant.getFullYear(), maintenant.getMonth() - nb + 1 + i, 1);
    return { d, n: xs.filter(({ p }) => { const t = new Date(p.date); return t.getMonth() === d.getMonth() && t.getFullYear() === d.getFullYear(); }).length };
  });
}
// Scores comparables : même sens de victoire que la partie la plus récente (Uno et Dominos ont deux comptages).
export const comparables = xs => xs.length && xs[0].b.d.scores !== false && !xs[0].b.d.rapide ? xs.filter(x => x.b.bas === xs[0].b.bas) : [];
export const moyenne = l => l.reduce((a, b) => a + b, 0) / l.length;

// ---------- Graphiques (HTML et SVG, sans bibliothèque) ----------
// lignes : [{ nom (HTML sûr), v, txt }]. Gère les valeurs négatives.
export function barres(lignes) {
  const min = Math.min(0, ...lignes.map(l => l.v)), max = Math.max(0, ...lignes.map(l => l.v)), e = max - min || 1;
  return `<ul class="barres">${lignes.map(l => `<li><span class="bn">${l.nom}</span><span class="bp"><i${l.v < 0 ? ' class="neg"' : ''} style="margin-left:${(Math.min(0, l.v) - min) / e * 100}%;width:${Math.abs(l.v) / e * 100}%"></i></span><span class="bv">${l.txt}</span></li>`).join('')}</ul>`;
}
export function colonnes(l) {
  const max = Math.max(1, ...l.map(x => x.n));
  return `<ul class="colonnes">${l.map(x => `<li><span>${x.n || ''}</span><i style="height:${x.n / max * 110}px"></i><small>${x.d.toLocaleDateString('fr-FR', { month: 'short' })}</small></li>`).join('')}</ul>`;
}
// points : [{ v, txt }] du plus ancien au plus récent. Toucher la courbe affiche le point le plus proche.
export function courbe(points) {
  const L = 320, H = 150, g = 38, b = 14, vs = points.map(p => p.v);
  let min = Math.min(...vs), max = Math.max(...vs); if (min === max) { min -= 1; max += 1; }
  const x = i => g + 8 + i * (L - g - 20) / Math.max(1, points.length - 1), y = v => b + (max - v) / (max - min) * (H - 2 * b);
  const t = v => String(Math.round(v)).replace('-', '−');
  return `<svg class="courbe" viewBox="0 0 ${L} ${H}" role="img" aria-label="Scores, de la partie la plus ancienne à la plus récente : ${vs.join(', ')}">
  ${[min, max].map(v => `<path class="grille-l" d="M${g} ${y(v)}H${L}"/><text x="${g - 6}" y="${y(v) + 4}" text-anchor="end">${t(v)}</text>`).join('')}
  <polyline points="${points.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')}"/>${points.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="5" data-txt="${p.txt}"/>`).join('')}</svg>
  <p class="lecture" aria-live="polite">${points.at(-1).txt}</p>`;
}
export function lireCourbe(svg, clientX) {
  const l = [...svg.querySelectorAll('circle')];
  const ecart = c => { const r = c.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - clientX); };
  const c = l.reduce((a, d) => ecart(d) < ecart(a) ? d : a);
  l.forEach(d => d.classList.toggle('vu', d === c));
  svg.nextElementSibling.textContent = c.dataset.txt;
}
