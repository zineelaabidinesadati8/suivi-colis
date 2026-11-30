import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, Route, Truck } from 'lucide-react';
import KpiCard from '../../components/dashboard/KpiCard.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLivreurColis, useLivreurVilles } from '../../hooks/useLivreurColis.js';
import { formatDay } from '../../utils/format.js';
import { cibleArret, isAramasser, isDoneToday, isOnTournee, sortTournee } from '../../utils/tournee.js';
import { EN_ROUTE } from '../../utils/status.js';

export default function DashboardLivreur() {
  const { user } = useAuth();
  const colis = useLivreurColis();
  const villes = useLivreurVilles();

  const total = colis.length;
  const percent = (n) => (total ? Math.round((n / total) * 100) : 0);
  const count = (fn) => colis.filter(fn).length;

  const aRamasser = count(isAramasser);
  const enRoute = count((c) => EN_ROUTE.includes(c.statut));
  const livres = count((c) => c.statut === 'Livré');
  const echecs = count((c) => c.statut === 'Échec de livraison');
  const tentatives = livres + echecs;
  const tauxReussite = tentatives ? Math.round((livres / tentatives) * 100) : 0;

  // Tâches du jour : tout ce qui reste à ramasser ou à livrer
  const tournee = sortTournee(colis.filter(isOnTournee));
  const faitsAujourdhui = colis.filter(isDoneToday);
  const livresAujourdhui = faitsAujourdhui.filter((c) => c.statut === 'Livré').length;
  const echecsAujourdhui = faitsAujourdhui.length - livresAujourdhui;
  const journee = faitsAujourdhui.length + tournee.length;
  const avancement = journee ? Math.round((faitsAujourdhui.length / journee) * 100) : 0;

  return (
    <>
      <h1 className="page-title">Bonjour, {user.nom}</h1>
      <p className="muted">{formatDay(new Date())}{villes.length > 0 && ` • Ville d'intervention : ${villes[0]}`}</p>
      {!villes.length && <div className="alert alert-warning">Aucune ville d'intervention n'est définie : vous ne recevez aucun colis. Choisissez votre ville dans « Mon compte ».</div>}

      <div className="d-flex gap-2 flex-wrap mb-3">
        <Link to="/livreur/tournees" className="btn btn-primary"><Route size={16} /> Ma tournée</Link>
        <Link to="/livreur/colis" className="btn btn-soft"><Truck size={16} /> Mes colis</Link>
      </div>

      <span className="overline">Vue d'ensemble</span>
      <div className="panel">
        <div className="muted small">Colis assignés</div>
        <div className="metric">{total}</div>
        <div className="d-flex justify-content-between small mt-2">
          <span className="muted">Taux de réussite ({livres} livrés sur {tentatives} tentatives)</span>
          <strong className="brand">{tauxReussite}%</strong>
        </div>
        <div className="bar"><div style={{ width: `${tauxReussite}%` }} /></div>
      </div>

      <div className="kpi-grid">
        <Link to="/livreur/colis?statut=a-ramasser" className="status-link">
          <KpiCard icon={Clock} value={aRamasser} label="En attente de ramassage" percent={percent(aRamasser)} tone="warning" />
        </Link>
        <Link to="/livreur/colis?statut=en-route" className="status-link">
          <KpiCard icon={Truck} value={enRoute} label="En cours de livraison" percent={percent(enRoute)} tone="transit" />
        </Link>
        <Link to="/livreur/colis?statut=Livr%C3%A9" className="status-link">
          <KpiCard icon={CheckCircle2} value={livres} label="Livrés avec succès" percent={percent(livres)} tone="success" />
        </Link>
        <Link to="/livreur/colis?statut=%C3%89chec%20de%20livraison" className="status-link">
          <KpiCard icon={AlertTriangle} value={echecs} label="Échecs de livraison" percent={percent(echecs)} tone="danger" />
        </Link>
      </div>

      <div className="two-columns">
        <section className="panel">
          <h2 className="panel-title">Performance du jour</h2>
          <dl className="price-lines mt-2">
            <dt>Livrés aujourd'hui</dt><dd>{livresAujourdhui}</dd>
            <dt>Échecs aujourd'hui</dt><dd>{echecsAujourdhui}</dd>
            <dt>Restants à traiter</dt><dd>{tournee.length}</dd>
          </dl>
          <div className="d-flex justify-content-between small mt-3">
            <span className="muted">Avancement de la journée</span>
            <strong className="brand">{avancement}%</strong>
          </div>
          <div className="bar"><div style={{ width: `${avancement}%` }} /></div>
        </section>

        <section className="panel">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="panel-title">Tâches du jour ({tournee.length})</h2>
            <Link to="/livreur/tournees" className="brand small fw-semibold">Voir la tournée</Link>
          </div>
          {tournee.slice(0, 5).map((c) => {
            const cible = cibleArret(c);
            return (
              <Link key={c.numero} to={`/livreur/colis/${c.numero}`} className="task-row">
                <div>
                  <div className="fw-semibold">{cible.type} : {cible.nom}</div>
                  <div className="muted small">{cible.adresse}, {cible.ville}</div>
                </div>
                <StatusBadge statut={c.statut} />
              </Link>
            );
          })}
          {tournee.length === 0 && <p className="muted mb-0">Aucune tâche en attente. Votre tournée est terminée.</p>}
        </section>
      </div>
    </>
  );
}
