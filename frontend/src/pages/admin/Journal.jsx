import { useState } from 'react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import SearchBox from '../../components/admin/SearchBox.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import { getJournal } from '../../services/journalService.js';
import { downloadTable } from '../../utils/exportCsv.js';
import { Download } from 'lucide-react';

export default function Journal() {
  const [entries] = useState(getJournal);
  const [term, setTerm] = useState('');
  const [entite, setEntite] = useState('');
  const q = term.trim().toLowerCase();
  const entites = [...new Set(entries.map((e) => e.entite))];
  const rows = entries.filter((e) => (!entite || e.entite === entite) && `${e.par} ${e.action} ${e.cible} ${e.detail}`.toLowerCase().includes(q));

  const columns = [
    { key: 'date', label: 'Date', render: (e) => <span className="mono">{new Date(e.date).toLocaleString('fr-FR')}</span> },
    { key: 'par', label: 'Responsable' },
    { key: 'entite', label: 'Domaine' },
    { key: 'action', label: 'Opération' },
    { key: 'cible', label: 'Élément', render: (e) => <span className="mono">{e.cible}</span> },
    { key: 'detail', label: 'Détail' },
  ];

  return (
    <>
      <PageHeader title="Journal d'activité" subtitle="Toutes les opérations importantes, avec date et responsable."
        actions={<button type="button" className="btn btn-soft" onClick={() => downloadTable('journal.csv', ['Date', 'Responsable', 'Domaine', 'Opération', 'Élément', 'Détail'], rows.map((e) => [e.date, e.par, e.entite, e.action, e.cible, e.detail]))}><Download size={16} /> Exporter</button>} />
      <div className="d-flex gap-2 flex-wrap mb-3">
        <SearchBox value={term} onChange={setTerm} placeholder="Responsable, opération, élément..." label="Rechercher dans le journal" />
        <select className="form-select w-auto" aria-label="Filtrer par domaine" value={entite} onChange={(e) => setEntite(e.target.value)}>
          <option value="">Tous les domaines</option>
          {entites.map((x) => <option key={x}>{x}</option>)}
        </select>
      </div>
      <DataTable columns={columns} rows={rows} rowKey={(e) => e.id} resetKey={`${q}|${entite}`} empty="Aucune opération enregistrée." />
    </>
  );
}
