// TARIFICATION CENTRALISÉE : toutes les pages (client, livreur, administration)
// calculent le prix avec computePrice(). Montants en dirhams (DH / MAD).
// Les valeurs ci-dessous sont provisoires : l'administrateur les modifie dans
// « Tarifs ». Plus tard, la configuration viendra de l'API.
import { VILLES } from './cities.js';

// Grille par tranche de poids : « jusqu'à X kg ». Les 5 premières tranches
// reproduisent la formule précédente (base + kg supplémentaire entamé).
export const TARIFS_PAR_DEFAUT = {
  paliers: [
    { id: 'p1', max: 1, memeVille: 20, interVille: 35 },
    { id: 'p2', max: 2, memeVille: 23, interVille: 40 },
    { id: 'p3', max: 3, memeVille: 26, interVille: 45 },
    { id: 'p4', max: 4, memeVille: 29, interVille: 50 },
    { id: 'p5', max: 5, memeVille: 32, interVille: 55 },
    { id: 'p6', max: 10, memeVille: 47, interVille: 80 },
    { id: 'p7', max: 20, memeVille: 77, interVille: 130 },
  ],
  // Au-delà de la dernière tranche : prix par kilogramme entamé
  kgSupp: { memeVille: 3, interVille: 5 },
  delais: { memeVille: 1, interVille: 3 },
};

// Configuration active (mise à jour par TarifsProvider)
let active = TARIFS_PAR_DEFAUT;
export const setActiveTarifs = (tarifs) => { active = tarifs; };
export const getActiveTarifs = () => active;

export const sortPaliers = (paliers) => [...paliers].sort((a, b) => a.max - b.max);
export const villesActives = () => [...VILLES].sort((a, b) => a.localeCompare(b, 'fr'));

// Libellé d'une tranche : « 1 – 2 kg », « 0 – 1 kg »
export function labelPalier(paliers, index) {
  const list = sortPaliers(paliers);
  const min = index === 0 ? 0 : list[index - 1].max;
  return `${min} – ${list[index].max} kg`;
}

// Catégories de poids (pour les statistiques) : les tranches + « > dernier palier »
export function categoriesPoids(tarifs = active) {
  const list = sortPaliers(tarifs.paliers);
  const cats = list.map((p, i) => ({ label: labelPalier(list, i), min: i === 0 ? 0 : list[i - 1].max, max: p.max }));
  if (list.length) cats.push({ label: `> ${list[list.length - 1].max} kg`, min: list[list.length - 1].max, max: Infinity });
  return cats;
}
export const categoriePoids = (poids, tarifs = active) => (
  categoriesPoids(tarifs).find((c) => poids > c.min && poids <= c.max) ?? categoriesPoids(tarifs)[0]
);

export function computePrice(poids, villeDepart, villeArrivee, { tarifs = active } = {}) {
  const memeVille = villeDepart === villeArrivee;
  const kind = memeVille ? 'memeVille' : 'interVille';
  const paliers = sortPaliers(tarifs.paliers);
  const poidsNum = Number(poids);

  let palier = paliers.find((p) => poidsNum <= p.max) ?? paliers[paliers.length - 1];
  let kgSupp = 0;
  if (palier && poidsNum > palier.max) kgSupp = Math.ceil(poidsNum - palier.max);
  const base = palier ? palier[kind] : 0;
  const supplement = kgSupp * tarifs.kgSupp[kind];

  return {
    memeVille,
    base,
    palierMax: palier?.max ?? 0,
    kgSupp,
    supplement,
    total: base + supplement,
    delaiJours: tarifs.delais[kind],
  };
}

export function estimateDelivery(dateDepart, delaiJours) {
  const date = new Date(dateDepart);
  date.setDate(date.getDate() + delaiJours);
  return date.toISOString();
}

// Vérifie une configuration avant enregistrement. Retourne une liste d'erreurs.
export function validateTarifs(tarifs) {
  const errors = [];
  const list = sortPaliers(tarifs.paliers);
  if (!list.length) errors.push('Ajoutez au moins une tranche de poids.');
  list.forEach((p, i) => {
    if (!(p.max > 0)) errors.push('Chaque tranche doit avoir un poids maximum positif.');
    if (i > 0 && p.max === list[i - 1].max) errors.push(`Deux tranches ont le même poids maximum (${p.max} kg).`);
    if (!(p.memeVille >= 0) || !(p.interVille >= 0)) errors.push(`Les prix de la tranche « jusqu'à ${p.max} kg » doivent être positifs.`);
  });
  if (!(tarifs.kgSupp.memeVille >= 0) || !(tarifs.kgSupp.interVille >= 0)) errors.push('Le prix du kilogramme supplémentaire doit être positif.');
  if (!(tarifs.delais.memeVille >= 0) || !(tarifs.delais.interVille >= 0)) errors.push('Les délais doivent être positifs.');
  return [...new Set(errors)];
}
