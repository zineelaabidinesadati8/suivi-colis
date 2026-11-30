import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2, UserCheck } from 'lucide-react';
import DataTable from './DataTable.jsx';
import AssignModal from './AssignModal.jsx';
import { ConfirmModal } from './Modal.jsx';
import StatusBadge from '../common/StatusBadge.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useColis } from '../../hooks/useColis.js';
import { useUsers } from '../../hooks/useUsers.js';
import { formatDate, formatPrice } from '../../utils/format.js';
import { STATUTS_NON_MODIFIABLES, STATUTS_SUPPRIMABLES } from '../../utils/status.js';

// Tableau de colis avec actions (voir, modifier, assigner, supprimer).
// hide : colonnes à masquer, ex. ['livreur'] sur la fiche d'un livreur.
export default function ColisTable({ rows, resetKey, hide = [], empty }) {
  const { user } = useAuth();
  const { deleteColis } = useColis();
  const { getUser } = useUsers();
  const [assign, setAssign] = useState(null);
  const [remove, setRemove] = useState(null);
  const [error, setError] = useState('');

  const columns = [
    { key: 'numero', label: 'N° de suivi', render: (c) => <Link to={`/admin/colis/${c.numero}`} className="mono brand fw-bold">{c.numero}</Link> },
    { key: 'expediteur', label: 'Expéditeur', render: (c) => <><div>{c.expediteur}</div><div className="muted small">{c.villeDepart}</div></> },
    { key: 'destinataire', label: 'Destinataire', render: (c) => <><div>{c.destinataire}</div><div className="muted small">{c.ville}</div></> },
    { key: 'poids', label: 'Poids / type', render: (c) => <>{c.poids} kg <span className="tag">{c.fragile ? 'Fragile' : 'Non fragile'}</span></> },
    { key: 'prix', label: 'Prix', render: (c) => <strong>{formatPrice(c.prix)}</strong> },
    { key: 'statut', label: 'Statut', render: (c) => <StatusBadge statut={c.statut} /> },
    {
      key: 'livreur', label: 'Livreur',
      render: (c) => {
        const l = getUser(c.livreurId);
        return l ? <Link to={`/admin/livreurs/${l.id}`}>{l.nom}</Link> : <span className="muted">Non assigné</span>;
      },
    },
    { key: 'date', label: 'Créé le', render: (c) => <span className="mono">{formatDate(c.date)}</span> },
    {
      key: 'actions', label: 'Actions',
      render: (c) => (
        <div className="d-flex gap-1">
          <Link to={`/admin/colis/${c.numero}`} className="icon-btn" title="Voir les détails" aria-label="Voir les détails"><Eye size={16} /></Link>
          {!STATUTS_NON_MODIFIABLES.includes(c.statut) && (
            <>
              <Link to={`/admin/colis/${c.numero}/modifier`} className="icon-btn" title="Modifier" aria-label="Modifier"><Pencil size={16} /></Link>
              <button type="button" className="icon-btn" title="Assigner" aria-label="Assigner à un livreur" onClick={() => setAssign([c.numero])}><UserCheck size={16} /></button>
            </>
          )}
          {STATUTS_SUPPRIMABLES.includes(c.statut) && (
            <button type="button" className="icon-btn text-danger" title="Supprimer" aria-label="Supprimer" onClick={() => setRemove(c)}><Trash2 size={16} /></button>
          )}
        </div>
      ),
    },
  ].filter((c) => !hide.includes(c.key));

  function confirmRemove() {
    try {
      deleteColis(remove.numero, user);
      setError('');
    } catch (err) {
      setError(err.message);
    }
    setRemove(null);
  }

  return (
    <>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <DataTable columns={columns} rows={rows} rowKey={(c) => c.numero} resetKey={resetKey} empty={empty ?? 'Aucun colis trouvé.'} />
      {assign && <AssignModal numeros={assign} onClose={() => setAssign(null)} />}
      {remove && (
        <ConfirmModal
          title="Supprimer le colis" danger confirmLabel="Supprimer"
          message={`Supprimer définitivement le colis ${remove.numero} ? Cette opération sera enregistrée dans le journal.`}
          onConfirm={confirmRemove} onClose={() => setRemove(null)}
        />
      )}
    </>
  );
}
