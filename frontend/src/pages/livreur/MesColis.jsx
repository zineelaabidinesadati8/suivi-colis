import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import LivreurColisCard from '../../components/livreur/LivreurColisCard.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { useLivreurColis, useLivreurVilles } from '../../hooks/useLivreurColis.js';
import { A_RAMASSER, EN_ROUTE } from '../../utils/status.js';
import { infosLivraison, isSameDay } from '../../utils/tournee.js';

const PER_PAGE = 6;

// Les raccourcis du tableau de bord regroupent plusieurs statuts
const GROUPES = { 'a-ramasser': A_RAMASSER, 'en-route': EN_ROUTE };
const matchStatut = (statut, filtre) => !filtre || (GROUPES[filtre] ?? [filtre]).includes(statut);

export default function MesColis() {
  const colis = useLivreurColis();
  const villesIntervention = useLivreurVilles();
  const [params] = useSearchParams();
  const [filters, setFilters] = useState({ term: '', statut: params.get('statut') ?? '', date: '', ville: '' });
  const [page, setPage] = useState(1);

  const set = (key) => (e) => { setFilters((f) => ({ ...f, [key]: e.target.value })); setPage(1); };
  const q = filters.term.trim().toLowerCase();

  const statuts = [...new Set(colis.map((c) => c.statut))];
  const villes = [...new Set(colis.map((c) => c.ville))].sort((a, b) => a.localeCompare(b, 'fr'));

  const results = colis
    .filter((c) => `${c.numero} ${c.destinataire} ${c.ville} ${c.adresse}`.toLowerCase().includes(q))
    .filter((c) => matchStatut(c.statut, filters.statut))
    .filter((c) => !filters.ville || c.ville === filters.ville)
    .filter((c) => !filters.date || isSameDay(infosLivraison(c).date, `${filters.date}T12:00`))
    .sort((a, b) => new Date(infosLivraison(b).date) - new Date(infosLivraison(a).date));

  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE));
  const visible = results.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const hasFilter = Object.values(filters).some(Boolean);

  return (
    <>
      <h1 className="page-title">Mes colis <span className="tag">{colis.length} assignés</span></h1>
      <p className="muted">{villesIntervention.length ? `Colis qui vous sont assignés, à destination de ${villesIntervention[0]}.` : 'Tous les colis qui vous sont assignés.'}</p>
      {!villesIntervention.length && <div className="alert alert-warning">Aucune ville d'intervention n'est définie : vous ne recevez aucun colis. Choisissez votre ville dans « Mon compte ».</div>}

      <div className="search-box">
        <Search size={18} />
        <input type="search" placeholder="N° de suivi, destinataire, adresse..." aria-label="Rechercher un colis"
          value={filters.term} onChange={set('term')} />
      </div>

      <div className="filters-grid">
        <div>
          <label className="form-label" htmlFor="f-statut">Statut</label>
          <select id="f-statut" className="form-select form-select-sm" value={filters.statut} onChange={set('statut')}>
            <option value="">Tous les statuts</option>
            <option value="a-ramasser">À ramasser</option>
            <option value="en-route">En route</option>
            {statuts.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label" htmlFor="f-date">Date de livraison</label>
          <input id="f-date" type="date" className="form-control form-control-sm" value={filters.date} onChange={set('date')} />
        </div>
        <div>
          <label className="form-label" htmlFor="f-ville">Destination</label>
          <select id="f-ville" className="form-select form-select-sm" value={filters.ville} onChange={set('ville')}>
            <option value="">Toutes les villes</option>
            {villes.map((v) => <option key={v}>{v}</option>)}
          </select>
        </div>
        <div className="d-flex align-items-end gap-2">
          {hasFilter && (
            <button type="button" className="btn btn-soft btn-sm"
              onClick={() => { setFilters({ term: '', statut: '', date: '', ville: '' }); setPage(1); }}>
              Réinitialiser
            </button>
          )}
          <span className="overline ms-auto mb-2">{results.length} résultat(s)</span>
        </div>
      </div>

      <div className="cards-grid">
        {visible.map((c) => <LivreurColisCard key={c.numero} colis={c} />)}
      </div>
      {results.length === 0 && <p className="panel muted text-center">Aucun colis trouvé.</p>}

      <Pagination page={page} pages={pages} onChange={setPage} />
    </>
  );
}
