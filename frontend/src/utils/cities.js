// Villes desservies. Liste fixe, utilisée par les formulaires (colis, comptes)
// et par la règle « un livreur ne traite que les colis de sa ville d'intervention ».
export const VILLES = [
  'Agadir', 'Béni Mellal', 'Casablanca', 'El Jadida', 'Fès', 'Kénitra', 'Marrakech',
  'Meknès', 'Nador', 'Oujda', 'Rabat', 'Safi', 'Salé', 'Tanger', 'Tétouan',
];

// Ville d'intervention d'un livreur : UNE seule ville par livreur.
export const villeOf = (u) => u?.ville || (Array.isArray(u?.villes) ? u.villes[0] : '') || '';
// Même chose sous forme de tableau (0 ou 1 ville), pratique pour les filtres
export const villesOf = (u) => (villeOf(u) ? [villeOf(u)] : []);
