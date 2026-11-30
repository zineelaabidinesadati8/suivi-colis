import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, Eye, MapPin, Phone } from 'lucide-react';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import StatusActions from '../../components/livreur/StatusActions.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useColis } from '../../hooks/useColis.js';
import { useLivreurColis } from '../../hooks/useLivreurColis.js';
import { formatDate } from '../../utils/format.js';
import { cibleArret, dernierEvenement, isAramasser, isDoneToday, isOnTournee, mapsUrl, sortTournee } from '../../utils/tournee.js';

export default function MesTournees() {
  const { user } = useAuth();
  const { moveStop } = useColis();
  const colis = useLivreurColis();

  const arrets = sortTournee(colis.filter(isOnTournee));
  const termines = colis.filter(isDoneToday);
  const total = arrets.length + termines.length;
  const avancement = total ? Math.round((termines.length / total) * 100) : 0;

  return (
    <>
      <h1 className="page-title">Mes tournées</h1>
      <p className="muted">Ramassages et livraisons à effectuer, dans l'ordre de passage.</p>

      <section className="panel">
        <div className="d-flex justify-content-between text-center">
          <div><div className="metric">{termines.length}</div><div className="muted small">Terminés aujourd'hui</div></div>
          <div><div className="metric brand">{arrets.length}</div><div className="muted small">Restants</div></div>
          <div><div className="metric">{total}</div><div className="muted small">Total du jour</div></div>
        </div>
        <div className="bar"><div style={{ width: `${avancement}%` }} /></div>
      </section>

      <span className="overline">À faire ({arrets.length})</span>
      {arrets.map((c, i) => {
        const cible = cibleArret(c);
        return (
          <article key={c.numero} className="panel stop-card">
            <div className="stop-head">
              <span className="stop-order" aria-label={`Arrêt ${i + 1}`}>{i + 1}</span>
              <div className="flex-grow-1">
                <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                  <span className="mono fw-bold">{c.numero}</span>
                  <StatusBadge statut={c.statut} />
                </div>
                <div className="fw-semibold">{cible.type} : {cible.nom}</div>
                <div className="muted small">{cible.adresse}, {cible.ville}</div>
                <div className="small d-flex gap-3 flex-wrap mt-1">
                  <a href={`tel:${cible.tel.replace(/\s/g, '')}`} className="brand text-decoration-none"><Phone size={12} /> {cible.tel}</a>
                  <a href={mapsUrl(cible.adresse, cible.ville)} target="_blank" rel="noopener noreferrer" className="brand text-decoration-none"><MapPin size={12} /> Itinéraire</a>
                </div>
                <div className="mt-1">
                  <span className="tag">{c.fragile ? 'Fragile' : 'Non fragile'} • {c.poids} kg</span>
                  {isAramasser(c) && <span className="tag ms-1">À ramasser</span>}
                </div>
              </div>
              <div className="stop-move">
                <button type="button" className="icon-btn small-btn" aria-label="Monter" disabled={i === 0} onClick={() => moveStop(c.numero, -1, user)}><ArrowUp size={16} /></button>
                <button type="button" className="icon-btn small-btn" aria-label="Descendre" disabled={i === arrets.length - 1} onClick={() => moveStop(c.numero, 1, user)}><ArrowDown size={16} /></button>
              </div>
            </div>
            <StatusActions colis={c} />
            <Link to={`/livreur/colis/${c.numero}`} className="btn btn-soft btn-sm align-self-start"><Eye size={14} /> Détails du colis</Link>
          </article>
        );
      })}
      {arrets.length === 0 && <p className="panel muted text-center">Aucun arrêt restant dans votre tournée.</p>}

      {termines.length > 0 && (
        <>
          <span className="overline mt-3">Terminés aujourd'hui ({termines.length})</span>
          {termines.map((c) => {
            const fin = dernierEvenement(c);
            return (
              <div key={c.numero} className="panel d-flex justify-content-between align-items-center gap-2 flex-wrap">
                <div>
                  <Link to={`/livreur/colis/${c.numero}`} className="mono fw-bold brand text-decoration-none">{c.numero}</Link>
                  <div className="muted small">{c.destinataire}, {c.ville}</div>
                  {fin.detail && <div className="small">{fin.detail}</div>}
                </div>
                <div className="text-end">
                  <StatusBadge statut={c.statut} />
                  <div className="mono muted">{formatDate(fin.date)}</div>
                </div>
              </div>
            );
          })}
        </>
      )}
    </>
  );
}
