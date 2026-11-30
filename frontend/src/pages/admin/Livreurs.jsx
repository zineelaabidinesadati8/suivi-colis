import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Eye, Pencil, Power, UserPlus } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import SearchBox from '../../components/admin/SearchBox.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import UserModal from '../../components/admin/UserModal.jsx';
import ToggleActiveModal from '../../components/admin/ToggleActiveModal.jsx';
import AccountBadge from '../../components/admin/AccountBadge.jsx';
import { SplitBars } from '../../components/admin/Charts.jsx';
import { useColis } from '../../hooks/useColis.js';
import { useUsers } from '../../hooks/useUsers.js';
import { parLivreur } from '../../utils/stats.js';
import { downloadTable } from '../../utils/exportCsv.js';
import { formatPercent } from '../../utils/format.js';
import { ROLES } from '../../utils/roles.js';
import { villesOf } from '../../utils/cities.js';

export default function Livreurs() {
  const { colis } = useColis();
  const { livreurs } = useUsers();
  const [term, setTerm] = useState('');
  const [etat, setEtat] = useState('');
  const [modal, setModal] = useState(null); // { type: 'edit'|'toggle', livreur? }

  const q = term.trim().toLowerCase();
  const rows = parLivreur(colis, livreurs)
    .filter((r) => !etat || (etat === 'actif' ? r.livreur.actif !== false : r.livreur.actif === false))
    .filter((r) => `${r.livreur.nom} ${r.livreur.email} ${r.livreur.telephone ?? ''} ${villesOf(r.livreur).join(' ')}`.toLowerCase().includes(q));

  const columns = [
    { key: 'nom', label: 'Livreur', render: (r) => <><Link to={`/admin/livreurs/${r.livreur.id}`} className="fw-semibold">{r.livreur.nom}</Link><div className="muted small">{r.livreur.email}</div></> },
    { key: 'tel', label: 'Contact', render: (r) => <>{r.livreur.telephone || '—'}<div className="muted small">{villesOf(r.livreur).join(', ')}</div></> },
    { key: 'etat', label: 'Compte', render: (r) => <AccountBadge actif={r.livreur.actif} /> },
    { key: 'enCours', label: 'En cours', render: (r) => r.enCours },
    { key: 'livres', label: 'Livrés', render: (r) => r.livres },
    { key: 'echecs', label: 'Échecs', render: (r) => r.echecs },
    { key: 'taux', label: 'Réussite', render: (r) => (r.tauxReussite == null ? '—' : formatPercent(r.tauxReussite)) },
    {
      key: 'actions', label: 'Actions',
      render: (r) => (
        <div className="d-flex gap-1">
          <Link to={`/admin/livreurs/${r.livreur.id}`} className="icon-btn" title="Voir" aria-label="Voir"><Eye size={16} /></Link>
          <button type="button" className="icon-btn" title="Modifier" aria-label="Modifier" onClick={() => setModal({ type: 'edit', livreur: r.livreur })}><Pencil size={16} /></button>
          <button type="button" className="icon-btn" title={r.livreur.actif === false ? 'Activer' : 'Désactiver'} aria-label="Activer ou désactiver" onClick={() => setModal({ type: 'toggle', livreur: r.livreur })}><Power size={16} /></button>
        </div>
      ),
    },
  ];

  const exportCsv = () => downloadTable('livreurs.csv',
    ['Livreur', 'Email', 'Téléphone', 'Villes', 'Compte', 'Colis assignés', 'En cours', 'Livrés', 'Échecs', 'Réussite (%)'],
    rows.map((r) => [r.livreur.nom, r.livreur.email, r.livreur.telephone ?? '', villesOf(r.livreur).join(' / '), r.livreur.actif === false ? 'Désactivé' : 'Actif', r.total, r.enCours, r.livres, r.echecs, r.tauxReussite == null ? '' : Math.round(r.tauxReussite)]));

  const enCoursDe = (l) => colis.filter((c) => c.livreurId === l.id && !['Livré', 'Échec de livraison', 'Retourné', 'Annulé'].includes(c.statut)).length;

  return (
    <>
      <PageHeader
        title="Gestion des livreurs"
        subtitle={`${livreurs.length} livreur(s) enregistré(s)`}
        actions={(
          <>
            <button type="button" className="btn btn-soft" onClick={exportCsv}><Download size={16} /> Exporter</button>
            <button type="button" className="btn btn-primary" onClick={() => setModal({ type: 'edit' })}><UserPlus size={16} /> Ajouter un livreur</button>
          </>
        )}
      />

      <section className="panel">
        <h2 className="panel-title mb-3">Livrés et échecs par livreur</h2>
        <SplitBars items={rows.filter((r) => r.livres + r.echecs > 0).map((r) => ({ label: r.livreur.nom, a: r.livres, b: r.echecs }))} empty="Aucune livraison terminée pour le moment." />
      </section>

      <div className="d-flex gap-2 flex-wrap align-items-center mb-3">
        <SearchBox value={term} onChange={setTerm} placeholder="Nom, email, téléphone, ville..." label="Rechercher un livreur" />
        <select className="form-select w-auto" aria-label="Filtrer par état du compte" value={etat} onChange={(e) => setEtat(e.target.value)}>
          <option value="">Tous les comptes</option>
          <option value="actif">Actifs</option>
          <option value="inactif">Désactivés</option>
        </select>
      </div>

      <DataTable columns={columns} rows={rows} rowKey={(r) => r.livreur.id} resetKey={`${q}|${etat}`} empty="Aucun livreur trouvé." />

      {modal?.type === 'edit' && <UserModal role={ROLES.LIVREUR} user={modal.livreur} onClose={() => setModal(null)} />}
      {modal?.type === 'toggle' && (
        <ToggleActiveModal account={modal.livreur} entite="Livreur" onClose={() => setModal(null)}
          warning={enCoursDe(modal.livreur) ? `${enCoursDe(modal.livreur)} colis en cours lui restent assignés : pensez à les réassigner.` : ''} />
      )}
    </>
  );
}
