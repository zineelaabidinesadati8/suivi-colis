import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ColisForm from '../../components/forms/ColisForm.jsx';
import { useColis } from '../../hooks/useColis.js';
import { STATUTS_NON_MODIFIABLES } from '../../utils/status.js';

export default function ModifierColis() {
  const { id } = useParams();
  const { colis } = useColis();
  const found = colis.find((c) => c.numero === id);

  if (!found) {
    return <div className="panel"><p>Colis introuvable.</p><Link to="/admin/colis" className="btn btn-primary">Retour aux colis</Link></div>;
  }
  if (STATUTS_NON_MODIFIABLES.includes(found.statut)) {
    return (
      <div className="panel">
        <p>Un colis « {found.statut} » ne peut plus être modifié.</p>
        <Link to={`/admin/colis/${found.numero}`} className="btn btn-primary">Voir la fiche</Link>
      </div>
    );
  }

  return (
    <div className="form-page">
      <Link to={`/admin/colis/${found.numero}`} className="btn btn-soft btn-sm mb-3"><ArrowLeft size={14} /> Retour</Link>
      <h1 className="page-title">Modifier le colis {found.numero}</h1>
      <p className="muted">Les modifications sont enregistrées dans le journal.</p>
      <ColisForm admin colis={found} />
    </div>
  );
}
