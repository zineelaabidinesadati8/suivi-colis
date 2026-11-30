import { useState } from 'react';
import { Download, FileText } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import StatBlock from '../../components/admin/StatBlock.jsx';
import DataTable from '../../components/admin/DataTable.jsx';
import { BarList, COULEURS, ColumnChart, Donut, SplitBars } from '../../components/admin/Charts.jsx';
import { useColis } from '../../hooks/useColis.js';
import { useTarifs } from '../../hooks/useTarifs.js';
import { useUsers } from '../../hooks/useUsers.js';
import { GROUPES, STATUTS, inGroupe } from '../../utils/status.js';
import { parJour, parLivreur, parPoids, parVille, performance } from '../../utils/stats.js';
import { downloadTable } from '../../utils/exportCsv.js';
import { formatDays, formatPercent, formatPrice, formatShortDay } from '../../utils/format.js';

const DAY = 24 * 3600 * 1000;

export default function Rapports() {
  const { colis } = useColis();
  const { tarifs } = useTarifs();
  const { livreurs, getUser } = useUsers();
  const [du, setDu] = useState('');
  const [au, setAu] = useState('');
  const [ville, setVille] = useState('');
  const [livreur, setLivreur] = useState('');

  const villes = [...new Set(colis.map((c) => c.ville))].sort((a, b) => a.localeCompare(b, 'fr'));
  const data = colis
    .filter((c) => !du || new Date(c.date) >= new Date(`${du}T00:00`))
    .filter((c) => !au || new Date(c.date) <= new Date(`${au}T23:59:59`))
    .filter((c) => !ville || c.ville === ville)
    .filter((c) => !livreur || c.livreurId === Number(livreur));

  const perf = performance(data);
  const couriers = parLivreur(data, livreurs).filter((x) => x.total > 0);
  const cities = parVille(data);
  const poids = parPoids(data, tarifs);

  // Activité dans le temps : de la première à la dernière création (30 jours maximum)
  const dates = data.map((c) => new Date(c.date).getTime());
  const fin = new Date(au ? `${au}T12:00` : Math.max(Date.now(), ...dates, 0));
  const debutVoulu = du ? new Date(`${du}T12:00`) : new Date(Math.min(...dates, fin.getTime()));
  const jours = Math.min(30, Math.max(7, Math.round((fin - debutVoulu) / DAY) + 1));
  const serie = parJour(data, jours, fin).map((d) => ({ label: formatShortDay(d.date), values: [d.crees, d.livres, d.echecs] }));
  const statuts = [
    ...Object.entries(GROUPES).map(([k, g]) => ({ label: g.label, value: data.filter((c) => inGroupe(c.statut, k)).length, color: COULEURS[k] })),
    { label: 'Annulés', value: data.filter((c) => c.statut === 'Annulé').length, color: COULEURS.annule },
  ];

  const exports = {
    colis: () => downloadTable('rapport-colis.csv', ['N° de suivi', 'Statut', 'Ville', 'Poids (kg)', 'Prix (DH)', 'Livreur', 'Date'],
      data.map((c) => [c.numero, c.statut, c.ville, c.poids, c.prix, getUser(c.livreurId)?.nom ?? '', c.date])),
    livreurs: () => downloadTable('rapport-livreurs.csv', ['Livreur', 'Assignés', 'Livrés', 'Échecs', 'Réussite (%)', 'Délai moyen (j)'],
      couriers.map((r) => [r.livreur.nom, r.total, r.livres, r.echecs, r.tauxReussite == null ? '' : Math.round(r.tauxReussite), r.delaiMoyen == null ? '' : r.delaiMoyen.toFixed(1)])),
    villes: () => downloadTable('rapport-villes.csv', ['Ville', 'Colis'], cities.map((c) => [c.label, c.value])),
    poids: () => downloadTable('rapport-poids.csv', ['Catégorie de poids', 'Colis'], poids.map((c) => [c.label, c.value])),
  };

  const columns = [
    { key: 'nom', label: 'Livreur', render: (r) => r.livreur.nom },
    { key: 'total', label: 'Assignés' },
    { key: 'livres', label: 'Livrés' },
    { key: 'echecs', label: 'Échecs' },
    { key: 'taux', label: 'Réussite', render: (r) => (r.tauxReussite == null ? '—' : formatPercent(r.tauxReussite)) },
    { key: 'delai', label: 'Délai moyen', render: (r) => formatDays(r.delaiMoyen) },
  ];

  return (
    <>
      <PageHeader title="Rapports et statistiques" subtitle={`${data.length} colis dans la sélection`} />

      <div className="filters-grid">
        <div><label className="form-label" htmlFor="r-du">Créés à partir du</label><input id="r-du" type="date" className="form-control form-control-sm" value={du} onChange={(e) => setDu(e.target.value)} /></div>
        <div><label className="form-label" htmlFor="r-au">Jusqu'au</label><input id="r-au" type="date" className="form-control form-control-sm" value={au} onChange={(e) => setAu(e.target.value)} /></div>
        <div><label className="form-label" htmlFor="r-ville">Ville</label><select id="r-ville" className="form-select form-select-sm" value={ville} onChange={(e) => setVille(e.target.value)}><option value="">Toutes</option>{villes.map((v) => <option key={v}>{v}</option>)}</select></div>
        <div><label className="form-label" htmlFor="r-liv">Livreur</label><select id="r-liv" className="form-select form-select-sm" value={livreur} onChange={(e) => setLivreur(e.target.value)}><option value="">Tous</option>{livreurs.map((l) => <option key={l.id} value={l.id}>{l.nom}</option>)}</select></div>
      </div>

      <div className="panel stat-strip">
        <StatBlock label="Total des colis" value={data.length} />
        <StatBlock label="Livrés" value={perf.livres} tone="brand" />
        <StatBlock label="Échecs / retours" value={perf.echecs} />
        <StatBlock label="Taux de réussite" value={perf.tauxReussite == null ? '—' : formatPercent(perf.tauxReussite)} tone="brand" />
        <StatBlock label="Chiffre d'affaires" value={formatPrice(perf.chiffreAffaires)} hint="Colis livrés" tone="brand" />
      </div>

      <div className="d-flex gap-2 flex-wrap mb-3">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}><FileText size={14} /> Exporter en PDF (Imprimer)</button>
        {Object.keys(exports).map((k) => (
          <button key={k} type="button" className="btn btn-soft btn-sm" onClick={exports[k]}><Download size={14} /> Exporter : {k}</button>
        ))}
      </div>

      <div className="two-columns">
        <section className="panel">
          <h2 className="panel-title mb-2">Activité dans le temps ({jours} jours)</h2>
          <ColumnChart data={serie} ariaLabel="Colis créés, livrés et échecs par jour"
            series={[{ name: 'Créés', color: COULEURS.vertClair }, { name: 'Livrés', color: COULEURS.vert }, { name: 'Échecs', color: COULEURS.echecs }]} />
        </section>
        <section className="panel">
          <h2 className="panel-title mb-3">Livrés et échecs</h2>
          <Donut slices={statuts} centerValue={data.length} centerLabel="COLIS" />
        </section>
        <section className="panel">
          <h2 className="panel-title mb-3">Répartition par ville de destination</h2>
          <BarList items={cities} format={(v) => `${v} colis`} />
        </section>
        <section className="panel">
          <h2 className="panel-title mb-3">Répartition par catégorie de poids</h2>
          <BarList items={poids} format={(v) => `${v} colis`} color={COULEURS.vertClair} />
        </section>
      </div>

      <section className="panel">
        <h2 className="panel-title mb-3">Performance par livreur</h2>
        <SplitBars items={couriers.map((r) => ({ label: r.livreur.nom, a: r.livres, b: r.echecs }))} empty="Aucun colis assigné dans la sélection." />
      </section>
      <DataTable columns={columns} rows={couriers} rowKey={(r) => r.livreur.id} resetKey={`${du}${au}${ville}${livreur}`} empty="Aucun livreur concerné." />
    </>
  );
}
