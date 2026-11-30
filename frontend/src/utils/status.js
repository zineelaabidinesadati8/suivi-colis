export const STATUTS = [
  'En attente', 'Confirmé', 'En préparation', 'Pris en charge', 'En transit',
  'En cours de livraison', 'Livré', 'Échec de livraison', 'Retourné', 'Annulé',
];

// Couleur (classe CSS) associée à chaque statut
export function statusTone(statut) {
  if (statut === 'Livré') return 'success';
  if (statut === 'En attente') return 'warning';
  if (['Échec de livraison', 'Retourné', 'Annulé'].includes(statut)) return 'danger';
  return 'transit';
}

// Statuts qui terminent une livraison (affichés dans l'historique)
export const STATUTS_TERMINES = ['Livré', 'Échec de livraison', 'Retourné', 'Annulé'];
export const isTermine = (statut) => STATUTS_TERMINES.includes(statut);

// --- Espace livreur ---
// Colis assignés mais pas encore ramassés
export const A_RAMASSER = ['Confirmé', 'En préparation'];
// Colis déjà pris en charge, encore en route
export const EN_ROUTE = ['Pris en charge', 'En transit', 'En cours de livraison'];

// Changements de statut qu'un livreur a le droit d'effectuer, selon le statut actuel.
// Tout autre changement (retour, annulation, correction...) reste réservé à l'administration.
export const LIVREUR_TRANSITIONS = {
  'Confirmé': ['Pris en charge'],
  'En préparation': ['Pris en charge'],
  'Pris en charge': ['En transit', 'En cours de livraison'],
  'En transit': ['En cours de livraison'],
  'En cours de livraison': ['Livré', 'Échec de livraison'],
};

// --- Espace administrateur ---
// Regroupement des statuts pour le tableau de bord et les filtres
export const GROUPES = {
  attente: { label: 'En attente de traitement', statuts: ['En attente', 'Confirmé', 'En préparation'], tone: 'warning' },
  transit: { label: 'En transit', statuts: ['Pris en charge', 'En transit'], tone: 'transit' },
  livraison: { label: 'En cours de livraison', statuts: ['En cours de livraison'], tone: 'transit' },
  livres: { label: 'Livrés', statuts: ['Livré'], tone: 'success' },
  echecs: { label: 'Échecs de livraison', statuts: ['Échec de livraison', 'Retourné'], tone: 'danger' },
};
export const inGroupe = (statut, key) => GROUPES[key]?.statuts.includes(statut) ?? false;

// Statuts qui ne se modifient plus normalement : une correction demande un motif
export const STATUTS_A_MOTIF = ['Échec de livraison', 'Retourné', 'Annulé'];

// Un colis n'est supprimé que s'il n'est pas encore entré dans le circuit de livraison
export const STATUTS_SUPPRIMABLES = ['En attente', 'Annulé'];
// Un colis terminé avec succès, annulé ou retourné n'est plus modifiable
export const STATUTS_NON_MODIFIABLES = ['Livré', 'Annulé', 'Retourné'];
// Statuts qui supposent qu'un livreur est assigné
export const STATUTS_TERRAIN = ['Pris en charge', 'En transit', 'En cours de livraison', 'Livré', 'Échec de livraison'];
