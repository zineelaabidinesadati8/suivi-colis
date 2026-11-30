import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { useClientColis } from '../../hooks/useClientColis.js';
import { formatDay, formatPrice } from '../../utils/format.js';
import { isTermine } from '../../utils/status.js';

const PER_PAGE = 5;

export default function Historique() {
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const q = term.trim().toLowerCase();

  const results = useClientColis()
    .filter((c) => isTermine(c.statut))
    // Date de fin = date du dernier changement de statut
    .map((c) => ({ ...c, dateFin: c.historique[c.historique.length - 1].date }))
    .filter((c) => `${c.numero} ${c.ville}`.toLowerCase().includes(q))
    .sort((a, b) => new Date(b.dateFin) - new Date(a.dateFin));

  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const visible = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <>
      <h1 className="page-title">Historique des livraisons</h1>
      <p className="muted">Vos livraisons terminées.</p>

      <div className="search-box">
        <Search size={18} />
        <input type="search" placeholder="N° de suivi ou destination..." aria-label="Rechercher dans l'historique"
          value={term} onChange={(e) => { setTerm(e.target.value); setPage(1); }} />
      </div>

      <div className="panel">
        <table className="table history-table">
          <thead>
            <tr><th>Date</th><th>N° de suivi</th><th>Destination</th><th>Prix</th><th>Statut final</th><th /></tr>
          </thead>
          <tbody>
            {visible.map((c) => (
              <tr key={c.numero}>
                <td data-label="Date">{formatDay(c.dateFin)}</td>
                <td data-label="N° de suivi" className="mono">{c.numero}</td>
                <td data-label="Destination">{c.ville}</td>
                <td data-label="Prix">{formatPrice(c.prix)}</td>
                <td data-label="Statut final"><StatusBadge statut={c.statut} /></td>
                <td data-label=""><Link to={`/colis/${c.numero}`} className="btn btn-soft btn-sm">Détails</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {results.length === 0 && <p className="muted text-center my-3">Aucune livraison trouvée.</p>}
      </div>

      <Pagination page={page} pages={pages} onChange={setPage} />
    </>
  );
}
