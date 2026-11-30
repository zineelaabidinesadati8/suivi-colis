import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { useLivreurColis } from '../../hooks/useLivreurColis.js';
import { formatDay } from '../../utils/format.js';
import { isTermine } from '../../utils/status.js';
import { dernierEvenement } from '../../utils/tournee.js';

const PER_PAGE = 6;

export default function HistoriqueLivreur() {
  const [term, setTerm] = useState('');
  const [page, setPage] = useState(1);
  const q = term.trim().toLowerCase();

  const results = useLivreurColis()
    .filter((c) => isTermine(c.statut))
    .map((c) => ({ ...c, fin: dernierEvenement(c) }))
    .filter((c) => `${c.numero} ${c.destinataire} ${c.ville}`.toLowerCase().includes(q))
    .sort((a, b) => new Date(b.fin.date) - new Date(a.fin.date));

  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const visible = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <>
      <h1 className="page-title">Historique des livraisons</h1>
      <p className="muted">Les colis que vous avez terminés.</p>

      <div className="search-box">
        <Search size={18} />
        <input type="search" placeholder="N° de suivi, destinataire ou ville..." aria-label="Rechercher dans l'historique"
          value={term} onChange={(e) => { setTerm(e.target.value); setPage(1); }} />
      </div>

      <div className="panel">
        <table className="table history-table">
          <thead>
            <tr><th>Date</th><th>N° de suivi</th><th>Destinataire</th><th>Destination</th><th>Statut final</th><th>Détails</th></tr>
          </thead>
          <tbody>
            {visible.map((c) => (
              <tr key={c.numero}>
                <td data-label="Date">{formatDay(c.fin.date)}</td>
                <td data-label="N° de suivi"><Link to={`/livreur/colis/${c.numero}`} className="mono brand text-decoration-none">{c.numero}</Link></td>
                <td data-label="Destinataire">{c.destinataire}</td>
                <td data-label="Destination">{c.ville}</td>
                <td data-label="Statut final"><StatusBadge statut={c.statut} /></td>
                <td data-label="Détails">{c.fin.detail ?? 'Aucun détail'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {results.length === 0 && <p className="muted text-center my-3">Aucune livraison terminée.</p>}
      </div>

      <Pagination page={page} pages={pages} onChange={setPage} />
    </>
  );
}
