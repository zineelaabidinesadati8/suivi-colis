export const ROLES = {
  CLIENT: 'client',
  LIVREUR: 'livreur',
  ADMIN: 'admin',
};

// Page d'accueil de chaque rôle
export const HOME_BY_ROLE = {
  [ROLES.CLIENT]: '/',
  [ROLES.LIVREUR]: '/livreur/dashboard',
  [ROLES.ADMIN]: '/admin/dashboard',
};
