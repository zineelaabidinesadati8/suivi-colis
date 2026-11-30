import { useAuth } from './useAuth.js';
import { useColis } from './useColis.js';
import { useUsers } from './useUsers.js';
import { dansSaVille } from '../utils/tournee.js';
import { villesOf } from '../utils/cities.js';

// Villes d'intervention du livreur connecté (lues sur son compte à jour)
export function useLivreurVilles() {
  const { user } = useAuth();
  const { getUser } = useUsers();
  return villesOf(getUser(user.id) ?? user);
}

// Un livreur ne voit que les colis qui lui sont assignés ET destinés à sa ville
export function useLivreurColis() {
  const { user } = useAuth();
  const { colis } = useColis();
  const villes = useLivreurVilles();
  return colis.filter((c) => c.livreurId === user.id && dansSaVille(villes, c));
}
