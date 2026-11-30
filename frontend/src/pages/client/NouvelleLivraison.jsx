import ColisForm from '../../components/forms/ColisForm.jsx';
import { useAuth } from '../../hooks/useAuth.js';

export default function NouvelleLivraison() {
  const { user } = useAuth();
  return (
    <div className="form-page">
      <h1 className="page-title">Ajouter un colis</h1>
      <p className="muted">Remplissez les informations de votre envoi.</p>
      <ColisForm clientId={user.id} />
    </div>
  );
}
