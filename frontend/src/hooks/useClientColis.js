import { useAuth } from './useAuth.js';
import { useColis } from './useColis.js';

// Un client ne voit que ses propres colis
export function useClientColis() {
  const { user } = useAuth();
  const { colis } = useColis();
  return colis.filter((c) => c.clientId === user.id);
}
