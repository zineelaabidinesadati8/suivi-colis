import { A_RAMASSER, EN_ROUTE } from './status.js';

// RÈGLE MÉTIER : un livreur a UNE seule ville d'intervention et ne traite que les colis
// destinés à cette ville. Sans ville d'intervention, il ne peut recevoir aucun colis.
// `villes` : tableau d'une ville (ou la ville sous forme de texte).
export const dansSaVille = (villes, c) => {
  const liste = Array.isArray(villes) ? villes : (villes ? [villes] : []);
  return liste.includes(c.ville);
};

export const dernierEvenement = (c) => c.historique[c.historique.length - 1];

export const isSameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();

// Un colis fait partie de la tournée tant qu'il est à ramasser ou en route
export const isOnTournee = (c) => A_RAMASSER.includes(c.statut) || EN_ROUTE.includes(c.statut);
export const isAramasser = (c) => A_RAMASSER.includes(c.statut);

// Date de livraison : date réelle si le colis est terminé, sinon date prévue
export function infosLivraison(c) {
  if (c.statut === 'Livré') return { label: 'Livré le', date: dernierEvenement(c).date };
  if (c.statut === 'Échec de livraison') return { label: 'Tentative le', date: dernierEvenement(c).date };
  if (['Retourné', 'Annulé'].includes(c.statut)) return { label: 'Clôturé le', date: dernierEvenement(c).date };
  return { label: 'Prévue le', date: c.dateEstimee };
}

// Ordre des arrêts : ordre choisi par le livreur, sinon date prévue puis numéro
export function sortTournee(list) {
  return [...list].sort((a, b) => (
    (a.ordre ?? Infinity) - (b.ordre ?? Infinity)
    || new Date(a.dateEstimee) - new Date(b.dateEstimee)
    || a.numero.localeCompare(b.numero)
  ));
}

// Où le livreur doit se rendre : chez l'expéditeur (ramassage) ou chez le destinataire (livraison)
export function cibleArret(c) {
  return isAramasser(c)
    ? { type: 'Ramassage', nom: c.expediteur, tel: c.telExpediteur, adresse: c.adresseDepart, ville: c.villeDepart }
    : { type: 'Livraison', nom: c.destinataire, tel: c.telDestinataire, adresse: c.adresse, ville: c.ville };
}

export const mapsUrl = (adresse, ville) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${adresse}, ${ville}, Maroc`)}`;

// Colis dont le livreur a terminé la livraison aujourd'hui (livré ou échec)
export const isDoneToday = (c) =>
  ['Livré', 'Échec de livraison'].includes(c.statut) && isSameDay(dernierEvenement(c).date, new Date());
