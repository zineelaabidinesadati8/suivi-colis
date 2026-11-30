import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, Download, Headphones, PlusCircle, Truck, UserCheck, Users, XCircle, Package, Bike } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import StatBlock from '../../components/admin/StatBlock.jsx';
import { BarList, COULEURS, ColumnChart, Donut, SplitBars } from '../../components/admin/Charts.jsx';
import KpiCard from '../../components/dashboard/KpiCard.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { useColis } from '../../hooks/useColis.js';
import { useUsers } from '../../hooks/useUsers.js';
import { getJournal } from '../../services/journalService.js';
import { getAllRequests } from '../../services/supportService.js';
import { countByGroupe, dernieresMisesAJour, parJour, parLivreur, parVille, performance } from '../../utils/stats.js';
import { downloadTable } from '../../utils/exportCsv.js';
import { formatDate, formatDays, formatPercent, formatPrice, formatShortDay } from '../../utils/format.js';

const PERIODES = [7, 14, 30];

export default function DashboardAdmin() {
  const { colis } = useColis();
  const { clients, livreurs } = useUsers();
  const [jours, setJours] = useState(14);

  const total = colis.length;
  const percent = (n) => (total ? Math.round((n / total) * 100) : 0);
  const g = countByGroupe(colis);
  const annules = colis.filter((c) => c.statut === 'Annulé').length;
  const perf = performance(colis);
  const nonAssignes = colis.filter((c) => c.statut === 'En attente' && !c.livreurId).length;
  const ticketsOuverts = getAllRequests().filter((r) => r.statut === 'Ouvert' || r.statut === 'En cours').length;

  const serie = parJour(colis, jours).map((d) => ({ label: formatShortDay(d.date), values: [d.crees, d.livres] }));
  const villes = parVille(colis).slice(0, 6);
  const parCourier = parLivreur(colis, livreurs).filter((x) => x.total > 0);
  const activite = getJournal().slice(0, 6);
  const majs = dernieresMisesAJour(colis, 6);

  const slices = [
    { label: 'En attente de traitement', value: g.attente, color: COULEURS.attente },
    { label: 'En transit', value: g.transit, color: COULEURS.transit },
    { label: 'En cours de livraison', value: g.livraison, color: COULEURS.livraison },
    { label: 'Livrés', value: g.livres, color: COULEURS.livres },
    { label: 'Échecs / retours', value: g.echecs, color: COULEURS.echecs },
    { label: 'Annulés', value: annules, color: COULEURS.annule },
  ];

  function exportPerformance() {
    downloadTable('performance-livraison.csv', ['Indicateur', 'Valeur'], [
      ['Total des colis', total], ['Livrés', perf.livres], ['Échecs / retours', perf.echecs],
      ['Taux de réussite (%)', perf.tauxReussite == null ? '' : Math.round(perf.tauxReussite)],
      ['Délai moyen (jours)', perf.delaiMoyen == null ? '' : perf.delaiMoyen.toFixed(1)],
      ['Chiffre d\'affaires livré (DH)', perf.chiffreAffaires],
    ]);
  }

  return (
    <>
      <PageHeader
        title="Accueil"
        subtitle="Vue d'ensemble de la plateforme"
        actions={(
          <>
            <Link to="/admin/colis/nouveau" className="btn btn-primary"><PlusCircle size={16} /> Nouveau colis</Link>
            <Link to="/admin/colis" className="btn btn-soft"><Package size={16} /> Tous les colis</Link>
            <button type="button" className="btn btn-soft" onClick={exportPerformance}><Download size={16} /> Exporter</button>
          </>
        )}
      />

      {[
        g.echecs > 0 && { icon: AlertTriangle, text: <><strong>{g.echecs} colis</strong> en échec de livraison ou retournés.</>, to: '/admin/colis?groupe=echecs', danger: true },
        nonAssignes > 0 && { icon: UserCheck, text: <><strong>{nonAssignes} colis</strong> en attente sans livreur assigné.</>, to: '/admin/colis?livreur=none&groupe=attente' },
        ticketsOuverts > 0 && { icon: Headphones, text: <><strong>{ticketsOuverts} demande(s)</strong> d'assistance à traiter.</>, to: '/admin/assistance' },
      ].filter(Boolean).map((a) => (
        <div key={a.to} className="panel alert-card">
          <span className={`kpi-icon ${a.danger ? 'danger' : 'warning'}`}><a.icon size={18} /></span>
          <div className="flex-grow-1">{a.text}</div>
          <Link to={a.to} className="btn btn-primary btn-sm">Voir</Link>
        </div>
      ))}

      <span className="overline">Indicateurs clés</span>
      <div className="kpi-grid">
        <KpiCard icon={Package} value={total} label="Total des colis" tone="success" to="/admin/colis" />
        <KpiCard icon={Clock} value={g.attente} label="En attente de traitement" percent={percent(g.attente)} tone="warning" to="/admin/colis?groupe=attente" />
        <KpiCard icon={Truck} value={g.transit} label="En transit" percent={percent(g.transit)} tone="transit" to="/admin/colis?groupe=transit" />
        <KpiCard icon={Bike} value={g.livraison} label="En cours de livraison" percent={percent(g.livraison)} tone="transit" to="/admin/colis?groupe=livraison" />
        <KpiCard icon={CheckCircle2} value={g.livres} label="Livrés avec succès" percent={percent(g.livres)} tone="success" to="/admin/colis?groupe=livres" />
        <KpiCard icon={XCircle} value={g.echecs} label="Échecs de livraison" percent={percent(g.echecs)} tone="danger" to="/admin/colis?groupe=echecs" />
        <KpiCard icon={Users} value={clients.length} label="Clients" tone="success" to="/admin/clients" />
        <KpiCard icon={Truck} value={livreurs.length} label="Livreurs" tone="success" to="/admin/livreurs" />
      </div>

      <span className="overline">Performance de livraison</span>
      <div className="panel stat-strip">
        <StatBlock label="Taux de réussite" value={perf.tauxReussite == null ? '—' : formatPercent(perf.tauxReussite)} hint={`${perf.livres} livrés / ${perf.livres + perf.echecs} clôturés`} tone="brand" />
        <StatBlock label="Délai moyen" value={formatDays(perf.delaiMoyen)} hint="Création → livraison" />
        <StatBlock label="Livrés dans les délais" value={perf.tauxDansDelais == null ? '—' : formatPercent(perf.tauxDansDelais)} hint="Par rapport à la date prévue" />
        <StatBlock label="Chiffre d'affaires" value={formatPrice(perf.chiffreAffaires)} hint="Colis livrés" tone="brand" />
      </div>

      <div className="two-columns">
        <section className="panel">
          <h2 className="panel-title mb-3">Colis par statut</h2>
          <Donut slices={slices} centerValue={total} centerLabel="COLIS" />
        </section>

        <section className="panel">
          <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
            <h2 className="panel-title">Livraisons dans le temps</h2>
            <div className="pills mb-0">
              {PERIODES.map((p) => (
                <button key={p} type="button" className={`pill ${jours === p ? 'active' : ''}`} onClick={() => setJours(p)}>{p} j</button>
              ))}
            </div>
          </div>
          <ColumnChart
            data={serie}
            series={[{ name: 'Colis créés', color: COULEURS.vertClair }, { name: 'Livrés', color: COULEURS.vert }]}
            ariaLabel={`Colis créés et livrés par jour sur ${jours} jours`}
          />
        </section>

        <section className="panel">
          <h2 className="panel-title mb-3">Villes de destination les plus actives</h2>
          <BarList items={villes} format={(v) => `${v} colis`} />
        </section>

        <section className="panel">
          <h2 className="panel-title mb-3">Performance par livreur</h2>
          <SplitBars items={parCourier.map((x) => ({ label: x.livreur.nom, a: x.livres, b: x.echecs }))} empty="Aucun colis assigné pour le moment." />
        </section>

        <section>
          <span className="overline">Activité récente</span>
          {activite.length === 0 && <p className="panel muted mb-0">Aucune opération enregistrée pour le moment.</p>}
          {activite.map((e) => (
            <div key={e.id} className="panel activity">
              <span className="kpi-icon success"><CheckCircle2 size={18} /></span>
              <div className="flex-grow-1">
                <div className="d-flex justify-content-between gap-2">
                  <strong>{e.entite} — {e.action}</strong>
                  <span className="mono muted">{formatDate(e.date)}</span>
                </div>
                <div className="small">{e.cible}{e.detail && ` • ${e.detail}`}</div>
                <div className="muted small">Par {e.par}</div>
              </div>
            </div>
          ))}
          <Link to="/admin/journal" className="btn btn-soft btn-sm">Voir tout le journal</Link>
        </section>

        <section>
          <span className="overline">Dernières mises à jour de colis</span>
          {majs.map((m) => (
            <div key={`${m.numero}-${m.date}-${m.statut}`} className="panel activity">
              <span className="kpi-icon success"><Truck size={18} /></span>
              <div className="flex-grow-1">
                <div className="d-flex justify-content-between gap-2">
                  <Link to={`/admin/colis/${m.numero}`} className="mono brand">#{m.numero}</Link>
                  <span className="mono muted">{formatDate(m.date)}</span>
                </div>
                <div className="small">→ {m.ville} • {m.par}</div>
                <StatusBadge statut={m.statut} />
              </div>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
