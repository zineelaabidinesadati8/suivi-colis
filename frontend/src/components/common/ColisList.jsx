import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Search } from 'lucide-react';
import ColisCard from './ColisCard.jsx';
import Pagination from './Pagination.jsx';
import { statusTone } from '../../utils/status.js';
import { downloadCsv } from '../../utils/exportCsv.js';

const FILTERS = [
  { key: 'all', label: 'Tous' },
  { key: 'transit', label: 'En cours' },
  { key: 'success', label: 'Livrés' },
  { key: 'warning', label: 'En attente' },
  { key: 'danger', label: 'Anomalies' },
];
const PER_PAGE = 4;

// Recherche, filtres, tri, pagination et export
export default function ColisList({ items, showDetails = false }) {
  const [params] = useSearchParams();
  const [filter, setFilter] = useState(params.get('filtre') ?? 'all');
  const [term, setTerm] = useState('');
  const [sort, setSort] = useState('recent');
  const [page, setPage] = useState(1);

  const matches = (c, key) => key === 'all' || statusTone(c.statut) === key;
  const q = term.trim().toLowerCase();

  const results = items
    .filter((c) => matches(c, filter))
    .filter((c) => `${c.numero} ${c.expediteur} ${c.destinataire} ${c.ville}`.toLowerCase().includes(q))
    .sort((a, b) => (sort === 'recent' ? new Date(b.date) - new Date(a.date) : b.prix - a.prix));

  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const visible = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // Tout changement de critère revient à la page 1
  const change = (setter) => (value) => { setter(value); setPage(1); };

  return (
    <>
      <div className="search-box">
        <Search size={18} />
        <input
          type="search"
          placeholder="N° de suivi, expéditeur, ville..."
          aria-label="Rechercher un colis"
          value={term}
          onChange={(e) => change(setTerm)(e.target.value)}
        />
      </div>

      <div className="pills">
        {FILTERS.map((f) => (
          <button key={f.key} type="button" className={`pill ${filter === f.key ? 'active' : ''}`} onClick={() => change(setFilter)(f.key)}>
            {f.label} <span>{items.filter((c) => matches(c, f.key)).length}</span>
          </button>
        ))}
      </div>

      <div className="d-flex gap-2 align-items-center flex-wrap mb-3">
        <select className="form-select form-select-sm w-auto" aria-label="Trier" value={sort} onChange={(e) => change(setSort)(e.target.value)}>
          <option value="recent">Plus récents</option>
          <option value="price">Prix décroissant</option>
        </select>
        <button type="button" className="btn btn-soft btn-sm" onClick={() => downloadCsv(results)}>
          <Download size={14} /> Exporter CSV
        </button>
        <span className="overline ms-auto">{results.length} résultat(s)</span>
      </div>

      <div className="cards-grid">
        {visible.map((c) => <ColisCard key={c.numero} colis={c} showDetails={showDetails} />)}
      </div>
      {results.length === 0 && <p className="panel muted text-center">Aucun colis trouvé.</p>}

      <Pagination page={page} pages={pages} onChange={setPage} />
    </>
  );
}
