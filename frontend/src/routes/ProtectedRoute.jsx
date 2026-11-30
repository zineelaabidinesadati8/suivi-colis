import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { HOME_BY_ROLE } from '../utils/roles.js';

export default function ProtectedRoute({ role }) {
  const { user } = useAuth();

  // 1. Non connecté : retour à la page de connexion
  if (!user) return <Navigate to="/login" replace />;

  // 2. Mauvais rôle : retour vers son propre espace
  if (user.role !== role) {
    return <Navigate to={HOME_BY_ROLE[user.role] ?? '/login'} replace />;
  }

  // 3. Autorisé : on affiche la page demandée
  return <Outlet />;
}
