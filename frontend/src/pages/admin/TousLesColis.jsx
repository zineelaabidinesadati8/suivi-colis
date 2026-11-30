import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download, Plus } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import SearchBox from '../../components/admin/SearchBox.jsx';
import ColisTable from '../../components/admin/ColisTable.jsx';
import { useColis } from '../../hooks/useColis.js';
import { useUsers } from '../../hooks/useUsers.js';
import { GROUPES, STATUTS, inGroupe } from '../../utils/status.js';
import { downloadTable } from '../../utils/exportCsv.js';

// Filtres lisibles dans l'adresse (?groupe=echecs&livreur=none) : les liens du tableau de bord y mènent
export default function TousLesColis() {
  const { colis } = useColis();
  const { getUser, livreurs } = useUsers();
  const [params] = useSearchParams();
  const [term, setTerm] = useState('');
  const [groupe, setGroupe] = useState(params.get('groupe') ?? 'all');
  const [statut, setStatut] = useState(params.get('statut') ?? '');
  const [ville, setVille] = useState(params.get('ville') ?? '');
  const [livreur, setLivreur] = useState(params.get('livreur') ?? '');
  const [du, setDu] = useState('');
  const [au, setAu] = useState('');

  const q = term.trim().toLowerCase();
  const villes = [...new Set(colis.map((c) => c.ville))].sort((a, b) => a.localeCompare(b, 'fr'));

  const results = colis
    .filter((c) => groupe === 'all' || inGroupe(c.statut, groupe))
    .filter((c) => !statut || c.statut === statut)
    .filter((c) => !ville || c.ville === ville)
    .filter((c) => !livreur || (livreur === 'none' ? !c.livreurId : c.livreurId === Number(livreur)))
    .filter((c) => !du || new Date(c.date) >= new Date(`${du}T00:00`))
    .filter((c) => !au || new Date(c.date) <= new Date(`${au}T23:59:59`))
    .filter((c) => {
      if (!q) return true;
      const client = getUser(c.clientId);
      return `${c.numero} ${c.expediteur} ${c.destinataire} ${c.ville} ${c.villeDepart} ${c.adresse} ${client?.nom ?? ''} ${client?.email ?? ''}`
        .toLowerCase().includes(q);
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const resetKey = [q, groupe, statut, ville, livreur, du, au].join('|');

  function exportResults() {
    downloadTable('colis.csv',
      ['N° de suivi', 'Statut', 'Type', 'Expéditeur', 'Adresse de ramassage', 'Destinataire', 'Adresse de livraison', 'Ville', 'Poids (kg)', 'Prix (DH)', 'Livreur', 'Date de création'],
      results.map((c) => [c.numero, c.statut, c.fragile ? 'Fragile' : 'Non fragile', c.expediteur, `${c.adresseDepart}, ${c.villeDepart}`, c.destinataire, c.adresse, c.ville, c.poids, c.prix, getUser(c.livreurId)?.nom ?? '', c.date]));
  }

  const reset = () => { setTerm(''); setGroupe('all'); setStatut(''); setVille(''); setLivreur(''); setDu(''); setAu(''); };

  return (
    <>
      <PageHeader
        title="Gestion des colis"
        subtitle={`${colis.length} colis au total`}
        actions={<Link to="/admin/colis/nouveau" className="btn btn-primary"><Plus size={16} /> Nouveau colis</Link>}
      />

      <SearchBox value={term} onChange={setTerm} placeholder="N° de suivi, client, destinataire, destination..." label="Rechercher un colis" />

      <div className="pills">
        <button type="button" className={`pill ${groupe === 'all' ? 'active' : ''}`} onClick={() => setGroupe('all')}>Tous <span>{colis.length}</span></button>
        {Object.entries(GROUPES).map(([key, g]) => (
          <button key={key} type="button" className={`pill ${groupe === key ? 'active' : ''}`} onClick={() => setGroupe(key)}>
            {g.label} <span>{colis.filter((c) => inGroupe(c.statut, key)).length}</span>
          </button>
        ))}
      </div>

      <div className="filters-grid filters-5">
        <div>
          <label className="form-label" htmlFor="f-statut">Statut</label>
          <select id="f-statut" className="form-select form-select-sm" value={statut} onChange={(e) => setStatut(e.target.value)}>
            <option value="">Tous</option>
            {STATUTS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label" htmlFor="f-ville">Ville de destination</label>
          <select id="f-ville" className="form-select form-select-sm" value={ville} onChange={(e) => setVille(e.target.value)}>
            <option value="">Toutes</option>
            {villes.map((v) => <option key={v}>{v}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label" htmlFor="f-livreur">Livreur</label>
          <select id="f-livreur" className="form-select form-select-sm" value={livreur} onChange={(e) => setLivreur(e.target.value)}>
            <option value="">Tous</option>
            <option value="none">Non assigné</option>
            {livreurs.map((l) => <option key={l.id} value={l.id}>{l.nom}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label" htmlFor="f-du">Créé à partir du</label>
          <input id="f-du" type="date" className="form-control form-control-sm" value={du} max={au || undefined} onChange={(e) => setDu(e.target.value)} />
        </div>
        <div>
          <label className="form-label" htmlFor="f-au">Jusqu'au</label>
          <input id="f-au" type="date" className="form-control form-control-sm" value={au} min={du || undefined} onChange={(e) => setAu(e.target.value)} />
        </div>
      </div>

      <div className="d-flex gap-2 mb-3">
        <button type="button" className="btn btn-soft btn-sm" onClick={reset}>Réinitialiser les filtres</button>
        <button type="button" className="btn btn-soft btn-sm" onClick={exportResults}><Download size={14} /> Exporter CSV</button>
      </div>

      <ColisTable rows={results} resetKey={resetKey} />
    </>
  );
}
