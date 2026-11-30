import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Power, UserCheck } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import StatBlock from '../../components/admin/StatBlock.jsx';
import ColisTable from '../../components/admin/ColisTable.jsx';
import UserModal from '../../components/admin/UserModal.jsx';
import ToggleActiveModal from '../../components/admin/ToggleActiveModal.jsx';
import AccountBadge from '../../components/admin/AccountBadge.jsx';
import Modal from '../../components/admin/Modal.jsx';
import Details from '../../components/common/DetailsPanel.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useColis } from '../../hooks/useColis.js';
import { useUsers } from '../../hooks/useUsers.js';
import { performance } from '../../utils/stats.js';
import { formatDay, formatDays, formatPercent, formatPrice } from '../../utils/format.js';
import { ROLES } from '../../utils/roles.js';
import { STATUTS_NON_MODIFIABLES, isTermine } from '../../utils/status.js';
import { dansSaVille } from '../../utils/tournee.js';
import { villesOf } from '../../utils/cities.js';

// Assigne plusieurs colis d'un coup à ce livreur
function AssignParcelsModal({ livreur, onClose }) {
  const { user } = useAuth();
  const { colis, assignColis } = useColis();
  const { getUser } = useUsers();
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState('');

  const villes = villesOf(livreur);
  const eligibles = colis
    .filter((c) => c.livreurId !== livreur.id && dansSaVille(villes, c) && !STATUTS_NON_MODIFIABLES.includes(c.statut) && c.statut !== 'Échec de livraison')
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  const toggle = (n) => setSelected((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n]));

  function submit() {
    try {
      assignColis(selected, livreur, user);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Modal title={`Assigner des colis à ${livreur.nom}${villes.length ? ` (${villes.join(', ')})` : ''}`} onClose={onClose} wide
      footer={(
        <>
          <button type="button" className="btn btn-soft" onClick={onClose}>Annuler</button>
          <button type="button" className="btn btn-primary" disabled={!selected.length} onClick={submit}>Assigner ({selected.length})</button>
        </>
      )}>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {!villes.length && <p className="muted mb-0">Ce livreur n'a pas de ville d'intervention : modifiez son compte pour lui en affecter.</p>}
      {villes.length > 0 && eligibles.length === 0 && <p className="muted mb-0">Aucun colis à destination de {villes[0]} à assigner.</p>}
      {eligibles.map((c) => (
        <label key={c.numero} className="check-row mb-2">
          <span>
            <span className="mono fw-bold">{c.numero}</span> — {c.villeDepart} → {c.ville} • {c.poids} kg
            <span className="d-block muted small">{getUser(c.livreurId) ? `Actuellement : ${getUser(c.livreurId).nom}` : 'Non assigné'} • <StatusBadge statut={c.statut} /></span>
          </span>
          <input type="checkbox" className="form-check-input" checked={selected.includes(c.numero)} onChange={() => toggle(c.numero)} />
        </label>
      ))}
    </Modal>
  );
}

export default function DetailsLivreur() {
  const { id } = useParams();
  const { colis } = useColis();
  const { getUser } = useUsers();
  const [modal, setModal] = useState(null);
  const livreur = getUser(Number(id));

  if (!livreur || livreur.role !== ROLES.LIVREUR) {
    return <div className="panel"><p>Livreur introuvable.</p><Link to="/admin/livreurs" className="btn btn-primary">Retour aux livreurs</Link></div>;
  }

  const siens = colis.filter((c) => c.livreurId === livreur.id);
  const enCours = siens.filter((c) => !isTermine(c.statut)).sort((a, b) => new Date(a.dateEstimee) - new Date(b.dateEstimee));
  const historique = siens.filter((c) => isTermine(c.statut)).sort((a, b) => new Date(b.historique.at(-1).date) - new Date(a.historique.at(-1).date));
  const perf = performance(siens);

  return (
    <>
      <Link to="/admin/livreurs" className="btn btn-soft btn-sm mb-3"><ArrowLeft size={14} /> Retour</Link>
      <PageHeader
        title={livreur.nom}
        actions={(
          <>
            <button type="button" className="btn btn-primary btn-sm" disabled={livreur.actif === false} onClick={() => setModal('assign')}><UserCheck size={14} /> Assigner des colis</button>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => setModal('edit')}><Pencil size={14} /> Modifier</button>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => setModal('toggle')}><Power size={14} /> {livreur.actif === false ? 'Activer' : 'Désactiver'}</button>
          </>
        )}
      >
        {' '}<AccountBadge actif={livreur.actif} />
      </PageHeader>

      <div className="panel stat-strip">
        <StatBlock label="Colis assignés" value={siens.length} hint={`${enCours.length} en cours`} />
        <StatBlock label="Livrés" value={perf.livres} tone="brand" />
        <StatBlock label="Échecs" value={perf.echecs} tone={perf.echecs ? 'text-danger' : ''} />
        <StatBlock label="Taux de réussite" value={perf.tauxReussite == null ? '—' : formatPercent(perf.tauxReussite)} hint={`Délai moyen : ${formatDays(perf.delaiMoyen)}`} tone="brand" />
      </div>

      <div className="two-columns">
        <Details title="Informations" rows={[
          ['Email', livreur.email],
          ['Téléphone', livreur.telephone || '—'],
          ['Adresse', livreur.adresse || '—'],
          ["Ville d'intervention", villesOf(livreur)[0] || '—'],
          ['Compte créé le', livreur.dateCreation ? formatDay(livreur.dateCreation) : 'Compte initial'],
          ['Chiffre d\'affaires livré', formatPrice(perf.chiffreAffaires)],
        ]} />
        <section className="panel">
          <h2 className="panel-title mb-2">Comparaison</h2>
          <div className="d-flex justify-content-between small"><span>Livrés</span><b className="mono">{perf.livres}</b></div>
          <div className="bar"><div style={{ width: `${perf.livres + perf.echecs ? (perf.livres / (perf.livres + perf.echecs)) * 100 : 0}%` }} /></div>
          <div className="d-flex justify-content-between small mt-3"><span>Échecs / retours</span><b className="mono">{perf.echecs}</b></div>
          <div className="bar"><div style={{ width: `${perf.livres + perf.echecs ? (perf.echecs / (perf.livres + perf.echecs)) * 100 : 0}%`, background: '#dc2626' }} /></div>
        </section>
      </div>

      <span className="overline">Colis assignés en cours ({enCours.length})</span>
      <ColisTable rows={enCours} hide={['livreur']} resetKey="en-cours" empty="Aucun colis en cours." />

      <span className="overline mt-3">Historique des livraisons ({historique.length})</span>
      <ColisTable rows={historique} hide={['livreur']} resetKey="historique" empty="Aucune livraison terminée." />

      {modal === 'assign' && <AssignParcelsModal livreur={livreur} onClose={() => setModal(null)} />}
      {modal === 'edit' && <UserModal role={ROLES.LIVREUR} user={livreur} onClose={() => setModal(null)} />}
      {modal === 'toggle' && <ToggleActiveModal account={livreur} entite="Livreur" onClose={() => setModal(null)}
        warning={enCours.length ? `${enCours.length} colis en cours lui restent assignés : pensez à les réassigner.` : ''} />}
    </>
  );
}
