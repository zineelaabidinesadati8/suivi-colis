import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, PlusCircle, Truck } from 'lucide-react';
import KpiCard from '../../components/dashboard/KpiCard.jsx';
import ColisCard from '../../components/common/ColisCard.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useClientColis } from '../../hooks/useClientColis.js';
import { statusTone } from '../../utils/status.js';

const OVERVIEW = [
  { tone: 'warning', label: 'En attente', icon: Clock },
  { tone: 'transit', label: 'En cours', icon: Truck },
  { tone: 'success', label: 'Livrés', icon: CheckCircle2 },
  { tone: 'danger', label: 'Anomalies', icon: AlertTriangle },
];

export default function Accueil() {
  const { user } = useAuth();
  const colis = useClientColis();
  const recent = [...colis].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 4);

  return (
    <>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
          <h1 className="page-title">Bonjour, {user.nom}</h1>
          <p className="muted mb-0">Voici l'état de vos envois.</p>
        </div>
        <Link to="/nouvelle-livraison" className="btn btn-primary btn-lg">
          <PlusCircle size={18} /> Ajouter un colis
        </Link>
      </div>

      <div className="kpi-grid">
        {OVERVIEW.map(({ tone, label, icon }) => {
          const n = colis.filter((c) => statusTone(c.statut) === tone).length;
          return (
            <Link key={tone} to={`/suivi?filtre=${tone}`} className="status-link">
              <KpiCard icon={icon} value={n} label={label} tone={tone}
                percent={colis.length ? Math.round((n / colis.length) * 100) : 0} />
            </Link>
          );
        })}
      </div>

      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className="overline">Mes colis récents</span>
        <Link to="/suivi" className="brand small fw-semibold">Voir tout ({colis.length})</Link>
      </div>
      <div className="cards-grid">
        {recent.map((c) => <ColisCard key={c.numero} colis={c} showDetails />)}
      </div>
      {colis.length === 0 && <p className="panel muted text-center">Vous n'avez pas encore de colis.</p>}
    </>
  );
}
