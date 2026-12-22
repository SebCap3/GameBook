// Toutes les données restent dans le navigateur (localStorage), sous une seule clé.
const CLE = 'gamebook-v1';
const vide = () => ({ joueurs: [], parties: [], perso: [], derniers: {} });

export const S = vide();
export let sauvegardeOk = true;

export function valide(o) {
  return !!o && Array.isArray(o.joueurs) && Array.isArray(o.parties) && Array.isArray(o.perso) &&
    o.joueurs.every(j => typeof j?.id === 'string' && typeof j.nom === 'string') &&
    o.perso.every(p => typeof p?.id === 'string' && typeof p.nom === 'string') &&
    o.parties.every(p => typeof p?.id === 'string' && Array.isArray(p.joueurs) && Array.isArray(p.manches) && p.params);
}
export function remplacer(o) {
  Object.assign(S, vide(), { joueurs: o.joueurs, parties: o.parties, perso: o.perso, derniers: o.derniers ?? {} });
}
export function charger() {
  try { const o = JSON.parse(localStorage.getItem(CLE)); if (valide(o)) remplacer(o); } catch { sauvegardeOk = false; }
}
export function garder() {
  try { localStorage.setItem(CLE, JSON.stringify(S)); sauvegardeOk = true; } catch { sauvegardeOk = false; }
}
export const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
