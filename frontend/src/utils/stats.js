// Statistiques de l'administration : tout est calculé à partir des colis réels.
import { GROUPES, inGroupe } from './status.js';
import { categoriesPoids } from './pricing.js';

const DAY = 24 * 3600 * 1000;
const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const dayKey = (d) => startOfDay(d).getTime();

// Date de la livraison réussie (dernier événement « Livré »), sinon null
export function dateLivraison(c) {
  const e = [...c.historique].reverse().find((x) => x.statut === 'Livré');
  return e ? e.date : null;
}

export const isLivre = (c) => c.statut === 'Livré';
export const isEchec = (c) => inGroupe(c.statut, 'echecs');

export function countByGroupe(colis) {
  return Object.fromEntries(Object.keys(GROUPES).map((k) => [k, colis.filter((c) => inGroupe(c.statut, k)).length]));
}

// Indicateurs de performance de livraison pour un ensemble de colis
export function performance(colis) {
  const livres = colis.filter(isLivre);
  const echecs = colis.filter(isEchec);
  const clos = livres.length + echecs.length;
  const durees = livres.map((c) => (new Date(dateLivraison(c)) - new Date(c.date)) / DAY);
  const dansDelais = livres.filter((c) => new Date(dateLivraison(c)) <= new Date(c.dateEstimee)).length;
  return {
    livres: livres.length,
    echecs: echecs.length,
    tauxReussite: clos ? (livres.length / clos) * 100 : null,
    delaiMoyen: durees.length ? durees.reduce((a, b) => a + b, 0) / durees.length : null,
    tauxDansDelais: livres.length ? (dansDelais / livres.length) * 100 : null,
    chiffreAffaires: livres.reduce((sum, c) => sum + c.prix, 0),
  };
}

// Colis créés et livrés par jour sur les `jours` derniers jours (jusqu'à aujourd'hui)
export function parJour(colis, jours, fin = new Date()) {
  const last = startOfDay(fin).getTime();
  return [...Array(jours)].map((_, i) => {
    const day = last - (jours - 1 - i) * DAY;
    return {
      date: new Date(day),
      crees: colis.filter((c) => dayKey(c.date) === day).length,
      livres: colis.filter((c) => isLivre(c) && dayKey(dateLivraison(c)) === day).length,
      echecs: colis.filter((c) => isEchec(c) && dayKey(c.historique.at(-1).date) === day).length,
    };
  });
}

// Répartition par ville de destination, triée par nombre décroissant
export function parVille(colis) {
  const map = new Map();
  colis.forEach((c) => map.set(c.ville, (map.get(c.ville) ?? 0) + 1));
  return [...map].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value || a.label.localeCompare(b.label, 'fr'));
}

// Répartition par catégorie de poids (les catégories sont les tranches de la grille tarifaire)
export function parPoids(colis, tarifs) {
  const cats = categoriesPoids(tarifs);
  return cats.map((cat) => ({ label: cat.label, value: colis.filter((c) => c.poids > cat.min && c.poids <= cat.max).length }));
}

export function parStatut(colis, statuts) {
  return statuts.map((label) => ({ label, value: colis.filter((c) => c.statut === label).length })).filter((x) => x.value > 0);
}

// Performance de chaque livreur
export function parLivreur(colis, livreurs) {
  return livreurs.map((l) => {
    const siens = colis.filter((c) => c.livreurId === l.id);
    const p = performance(siens);
    const enCours = siens.filter((c) => !['Livré', 'Échec de livraison', 'Retourné', 'Annulé'].includes(c.statut)).length;
    return { livreur: l, total: siens.length, enCours, ...p };
  });
}

// Dernières mises à jour de colis (tous les événements d'historique, du plus récent au plus ancien)
export function dernieresMisesAJour(colis, limit = 6) {
  return colis
    .flatMap((c) => c.historique.map((e) => ({ numero: c.numero, ville: c.ville, ...e })))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, limit);
}
