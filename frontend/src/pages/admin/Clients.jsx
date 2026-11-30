import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Eye, Pencil, Power, UserPlus } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import SearchBox from '../../components/admin/SearchBox.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import UserModal from '../../components/admin/UserModal.jsx';
import ToggleActiveModal from '../../components/admin/ToggleActiveModal.jsx';
import AccountBadge from '../../components/admin/AccountBadge.jsx';
import { useColis } from '../../hooks/useColis.js';
import { useUsers } from '../../hooks/useUsers.js';
import { downloadTable } from '../../utils/exportCsv.js';
import { formatPrice } from '../../utils/format.js';
import { ROLES } from '../../utils/roles.js';

export default function Clients() {
  const { colis } = useColis();
  const { clients } = useUsers();
  const [term, setTerm] = useState('');
  const [etat, setEtat] = useState('');
  const [ville, setVille] = useState('');
  const [modal, setModal] = useState(null);

  const q = term.trim().toLowerCase();
  const villes = [...new Set(clients.map((c) => c.ville).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));

  const rows = clients
    .map((client) => {
      const siens = colis.filter((c) => c.clientId === client.id);
      return { client, nb: siens.length, depense: siens.filter((c) => c.statut !== 'Annulé').reduce((s, c) => s + c.prix, 0) };
    })
    .filter((r) => !etat || (etat === 'actif' ? r.client.actif !== false : r.client.actif === false))
    .filter((r) => !ville || r.client.ville === ville)
    .filter((r) => `${r.client.nom} ${r.client.email} ${r.client.telephone ?? ''}`.toLowerCase().includes(q));

  const columns = [
    { key: 'nom', label: 'Client', render: (r) => <><Link to={`/admin/clients/${r.client.id}`} className="fw-semibold">{r.client.nom}</Link><div className="muted small">{r.client.email}</div></> },
    { key: 'tel', label: 'Contact', render: (r) => <>{r.client.telephone || '—'}<div className="muted small">{r.client.ville || ''}</div></> },
    { key: 'etat', label: 'Compte', render: (r) => <AccountBadge actif={r.client.actif} /> },
    { key: 'nb', label: 'Colis', render: (r) => r.nb },
    { key: 'depense', label: 'Montant des envois', render: (r) => formatPrice(r.depense) },
    {
      key: 'actions', label: 'Actions',
      render: (r) => (
        <div className="d-flex gap-1">
          <Link to={`/admin/clients/${r.client.id}`} className="icon-btn" title="Voir le profil" aria-label="Voir le profil"><Eye size={16} /></Link>
          <button type="button" className="icon-btn" title="Modifier" aria-label="Modifier" onClick={() => setModal({ type: 'edit', client: r.client })}><Pencil size={16} /></button>
          <button type="button" className="icon-btn" title={r.client.actif === false ? 'Activer' : 'Désactiver'} aria-label="Activer ou désactiver" onClick={() => setModal({ type: 'toggle', client: r.client })}><Power size={16} /></button>
        </div>
      ),
    },
  ];

  const exportCsv = () => downloadTable('clients.csv',
    ['Client', 'Email', 'Téléphone', 'Ville', 'Compte', 'Colis', 'Montant des envois (DH)'],
    rows.map((r) => [r.client.nom, r.client.email, r.client.telephone ?? '', r.client.ville ?? '', r.client.actif === false ? 'Désactivé' : 'Actif', r.nb, r.depense]));

  return (
    <>
      <PageHeader
        title="Gestion des clients"
        subtitle={`${clients.length} client(s) enregistré(s)`}
        actions={(
          <>
            <button type="button" className="btn btn-soft" onClick={exportCsv}><Download size={16} /> Exporter</button>
            <button type="button" className="btn btn-primary" onClick={() => setModal({ type: 'edit' })}><UserPlus size={16} /> Ajouter un client</button>
          </>
        )}
      />

      <div className="d-flex gap-2 flex-wrap align-items-center mb-3">
        <SearchBox value={term} onChange={setTerm} placeholder="Nom, email, téléphone..." label="Rechercher un client" />
        <select className="form-select w-auto" aria-label="Filtrer par état du compte" value={etat} onChange={(e) => setEtat(e.target.value)}>
          <option value="">Tous les comptes</option>
          <option value="actif">Actifs</option>
          <option value="inactif">Désactivés</option>
        </select>
        <select className="form-select w-auto" aria-label="Filtrer par ville" value={ville} onChange={(e) => setVille(e.target.value)}>
          <option value="">Toutes les villes</option>
          {villes.map((v) => <option key={v}>{v}</option>)}
        </select>
      </div>

      <DataTable columns={columns} rows={rows} rowKey={(r) => r.client.id} resetKey={`${q}|${etat}|${ville}`} empty="Aucun client trouvé." />

      {modal?.type === 'edit' && <UserModal role={ROLES.CLIENT} user={modal.client} onClose={() => setModal(null)} />}
      {modal?.type === 'toggle' && <ToggleActiveModal account={modal.client} entite="Client" onClose={() => setModal(null)} />}
    </>
  );
}
