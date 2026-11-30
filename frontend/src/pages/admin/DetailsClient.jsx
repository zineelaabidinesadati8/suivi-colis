import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Power } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import StatBlock from '../../components/admin/StatBlock.jsx';
import ColisTable from '../../components/admin/ColisTable.jsx';
import UserModal from '../../components/admin/UserModal.jsx';
import ToggleActiveModal from '../../components/admin/ToggleActiveModal.jsx';
import AccountBadge from '../../components/admin/AccountBadge.jsx';
import Details from '../../components/common/DetailsPanel.jsx';
import { useColis } from '../../hooks/useColis.js';
import { useUsers } from '../../hooks/useUsers.js';
import { formatDay, formatPrice } from '../../utils/format.js';
import { ROLES } from '../../utils/roles.js';
import { inGroupe } from '../../utils/status.js';

export default function DetailsClient() {
  const { id } = useParams();
  const { colis } = useColis();
  const { getUser } = useUsers();
  const [modal, setModal] = useState(null);
  const client = getUser(Number(id));

  if (!client || client.role !== ROLES.CLIENT) {
    return <div className="panel"><p>Client introuvable.</p><Link to="/admin/clients" className="btn btn-primary">Retour aux clients</Link></div>;
  }

  const siens = colis.filter((c) => c.clientId === client.id).sort((a, b) => new Date(b.date) - new Date(a.date));
  const montant = siens.filter((c) => c.statut !== 'Annulé').reduce((s, c) => s + c.prix, 0);

  return (
    <>
      <Link to="/admin/clients" className="btn btn-soft btn-sm mb-3"><ArrowLeft size={14} /> Retour</Link>
      <PageHeader
        title={client.nom}
        actions={(
          <>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => setModal('edit')}><Pencil size={14} /> Modifier</button>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => setModal('toggle')}><Power size={14} /> {client.actif === false ? 'Activer' : 'Désactiver'}</button>
          </>
        )}
      >
        {' '}<AccountBadge actif={client.actif} />
      </PageHeader>

      <div className="panel stat-strip">
        <StatBlock label="Colis" value={siens.length} />
        <StatBlock label="Livrés" value={siens.filter((c) => inGroupe(c.statut, 'livres')).length} tone="brand" />
        <StatBlock label="Échecs / retours" value={siens.filter((c) => inGroupe(c.statut, 'echecs')).length} />
        <StatBlock label="Montant des envois" value={formatPrice(montant)} hint="Hors colis annulés" tone="brand" />
      </div>

      <Details title="Profil" rows={[
        ['Email', client.email],
        ['Téléphone', client.telephone || '—'],
        ['Adresse', client.adresse || '—'],
        ['Ville', client.ville || '—'],
        ['Compte créé le', client.dateCreation ? formatDay(client.dateCreation) : 'Compte initial'],
      ]} />

      <span className="overline">Historique des colis ({siens.length})</span>
      <ColisTable rows={siens} resetKey={client.id} empty="Ce client n'a encore aucun colis." />

      {modal === 'edit' && <UserModal role={ROLES.CLIENT} user={client} onClose={() => setModal(null)} />}
      {modal === 'toggle' && <ToggleActiveModal account={client} entite="Client" onClose={() => setModal(null)} />}
    </>
  );
}
