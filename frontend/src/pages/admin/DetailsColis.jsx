import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, RefreshCw, Trash2, UserCheck } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Timeline from '../../components/common/Timeline.jsx';
import Details from '../../components/common/DetailsPanel.jsx';
import AssignModal from '../../components/admin/AssignModal.jsx';
import StatusModal from '../../components/admin/StatusModal.jsx';
import { ConfirmModal } from '../../components/admin/Modal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useColis } from '../../hooks/useColis.js';
import { useUsers } from '../../hooks/useUsers.js';
import { getJournalFor } from '../../services/journalService.js';
import { formatDate, formatDay, formatPrice } from '../../utils/format.js';
import { STATUTS_NON_MODIFIABLES, STATUTS_SUPPRIMABLES } from '../../utils/status.js';

export default function DetailsColisAdmin() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { colis: all, deleteColis } = useColis();
  const { getUser } = useUsers();
  const [modal, setModal] = useState(null); // 'assign' | 'status' | 'delete'
  const [error, setError] = useState('');

  const colis = all.find((c) => c.numero === id);
  if (!colis) {
    return <div className="panel"><p>Colis introuvable.</p><Link to="/admin/colis" className="btn btn-primary">Retour aux colis</Link></div>;
  }

  const livreur = getUser(colis.livreurId);
  const client = getUser(colis.clientId);
  const modifiable = !STATUTS_NON_MODIFIABLES.includes(colis.statut);
  const operations = getJournalFor(colis.numero);

  function remove() {
    try {
      deleteColis(colis.numero, user);
      navigate('/admin/colis', { replace: true });
    } catch (err) {
      setError(err.message);
      setModal(null);
    }
  }

  return (
    <>
      <Link to="/admin/colis" className="btn btn-soft btn-sm mb-3"><ArrowLeft size={14} /> Retour</Link>
      <div className="page-header">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <h1 className="page-title mono-title">{colis.numero}</h1>
          <StatusBadge statut={colis.statut} />
        </div>
        <div className="d-flex gap-2 flex-wrap">
          {modifiable && <Link to={`/admin/colis/${colis.numero}/modifier`} className="btn btn-soft btn-sm"><Pencil size={14} /> Modifier</Link>}
          {modifiable && <button type="button" className="btn btn-soft btn-sm" onClick={() => setModal('assign')}><UserCheck size={14} /> Assigner</button>}
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModal('status')}><RefreshCw size={14} /> Changer le statut</button>
          {STATUTS_SUPPRIMABLES.includes(colis.statut) && (
            <button type="button" className="btn btn-soft btn-sm text-danger" onClick={() => setModal('delete')}><Trash2 size={14} /> Supprimer</button>
          )}
        </div>
      </div>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}

      <div className="two-columns">
        <div>
          <section className="panel">
            <h2 className="panel-title">Historique et suivi</h2>
            <Timeline events={colis.historique} />
          </section>
          <section className="panel">
            <h2 className="panel-title mb-2">Journal des opérations</h2>
            {operations.length === 0 && <p className="muted mb-0">Aucune opération enregistrée pour ce colis.</p>}
            {operations.map((o) => (
              <div key={o.id} className="task-row">
                <div>
                  <strong>{o.action}</strong>
                  {o.detail && <div className="small">{o.detail}</div>}
                  <div className="muted small">Par {o.par}</div>
                </div>
                <span className="mono muted">{formatDate(o.date)}</span>
              </div>
            ))}
          </section>
        </div>

        <div>
          <Details title="Envoi" rows={[
            ['Poids', `${colis.poids} kg`],
            ['Type', colis.fragile ? 'Fragile' : 'Non fragile'],
            ['Prix', formatPrice(colis.prix)],
            ['Créé le', formatDate(colis.date)],
            ['Livraison prévue', formatDay(colis.dateEstimee)],
            ['Informations', colis.instructions || 'Aucune'],
          ]} />
          <Details title="Expéditeur" rows={[
            ['Nom', colis.expediteur],
            ['Téléphone', colis.telExpediteur],
            ['Adresse de ramassage', `${colis.adresseDepart}, ${colis.villeDepart}`],
            ['Compte client', client ? <Link to={`/admin/clients/${client.id}`}>{client.nom}</Link> : 'Aucun'],
          ]} />
          <Details title="Destinataire" rows={[
            ['Nom', colis.destinataire],
            ['Téléphone', colis.telDestinataire],
            ['Adresse de livraison', colis.adresse],
            ['Ville de destination', colis.ville],
          ]} />
          <Details title="Livreur" rows={[
            ['Assigné à', livreur ? <Link to={`/admin/livreurs/${livreur.id}`}>{livreur.nom}</Link> : 'Non assigné'],
            ['Téléphone', livreur?.telephone || '—'],
          ]} />
        </div>
      </div>

      {modal === 'assign' && <AssignModal numeros={[colis.numero]} onClose={() => setModal(null)} />}
      {modal === 'status' && <StatusModal colis={colis} onClose={() => setModal(null)} />}
      {modal === 'delete' && (
        <ConfirmModal title="Supprimer le colis" danger confirmLabel="Supprimer"
          message={`Supprimer définitivement le colis ${colis.numero} ?`} onConfirm={remove} onClose={() => setModal(null)} />
      )}
    </>
  );
}
