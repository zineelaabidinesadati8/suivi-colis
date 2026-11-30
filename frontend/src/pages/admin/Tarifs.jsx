import { useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useTarifs } from '../../hooks/useTarifs.js';
import { logOperation } from '../../services/journalService.js';
import { computePrice, labelPalier, sortPaliers, validateTarifs, villesActives } from '../../utils/pricing.js';
import { formatPrice } from '../../utils/format.js';

const num = (v) => (v === '' ? '' : Number(v));
const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export default function Tarifs() {
  const { user } = useAuth();
  const { tarifs, saveTarifs } = useTarifs();
  const [draft, setDraft] = useState(tarifs);
  const [errors, setErrors] = useState([]);
  const [saved, setSaved] = useState(false);
  const [sim, setSim] = useState({ poids: '1', depart: '', arrivee: '' });

  const dirty = JSON.stringify(draft) !== JSON.stringify(tarifs);
  const edit = (change) => { setDraft((d) => ({ ...d, ...change })); setSaved(false); setErrors([]); };
  const setPalier = (id, change) => edit({ paliers: draft.paliers.map((p) => (p.id === id ? { ...p, ...change } : p)) });

  function save() {
    const found = validateTarifs(draft);
    setErrors(found);
    if (found.length) return;
    const clean = { ...draft, paliers: sortPaliers(draft.paliers) };
    saveTarifs(clean);
    setDraft(clean);
    setSaved(true);
    logOperation({ par: user.nom, parId: user.id, entite: 'Tarifs', action: 'Modification', cible: 'Tarifs', detail: `${clean.paliers.length} tranches` });
  }

  const villes = villesActives();
  const result = sim.depart && sim.arrivee && Number(sim.poids) > 0
    ? computePrice(sim.poids, sim.depart, sim.arrivee, { tarifs: draft })
    : null;
  const paliers = sortPaliers(draft.paliers);

  return (
    <>
      <PageHeader
        title="Tarifs"
        subtitle="Tous les prix sont en dirhams (DH). Le même calcul est utilisé partout dans l'application."
        actions={<button type="button" className="btn btn-primary" onClick={save} disabled={!dirty}><Save size={16} /> Enregistrer</button>}
      />
      {errors.length > 0 && <div className="alert alert-danger" role="alert">{errors.map((e) => <div key={e}>{e}</div>)}</div>}
      {saved && <div className="alert alert-success" role="status">Tarifs enregistrés. Ils s'appliquent aux nouveaux colis ; les colis existants gardent leur prix.</div>}
      {dirty && !saved && <div className="alert alert-warning">Modifications non enregistrées.</div>}

      <section className="panel">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h2 className="panel-title">Grille par tranche de poids (DH)</h2>
          <button type="button" className="btn btn-soft btn-sm" onClick={() => edit({ paliers: [...draft.paliers, { id: uid('p'), max: (paliers.at(-1)?.max ?? 0) + 5, memeVille: 0, interVille: 0 }] })}><Plus size={14} /> Tranche</button>
        </div>
        <div className="table-scroll">
          <table className="table align-middle mb-2">
            <thead><tr><th>Tranche</th><th>Jusqu'à (kg)</th><th>Même ville (DH)</th><th>Entre villes (DH)</th><th /></tr></thead>
            <tbody>
              {paliers.map((p, i) => (
                <tr key={p.id}>
                  <td className="mono">{labelPalier(paliers, i)}</td>
                  <td><input type="number" min="0.1" step="0.1" className="form-control form-control-sm" aria-label="Poids maximum" value={p.max} onChange={(e) => setPalier(p.id, { max: num(e.target.value) })} /></td>
                  <td><input type="number" min="0" step="0.5" className="form-control form-control-sm" aria-label="Prix même ville" value={p.memeVille} onChange={(e) => setPalier(p.id, { memeVille: num(e.target.value) })} /></td>
                  <td><input type="number" min="0" step="0.5" className="form-control form-control-sm" aria-label="Prix entre villes" value={p.interVille} onChange={(e) => setPalier(p.id, { interVille: num(e.target.value) })} /></td>
                  <td><button type="button" className="icon-btn text-danger" aria-label="Supprimer la tranche" onClick={() => edit({ paliers: draft.paliers.filter((x) => x.id !== p.id) })}><Trash2 size={16} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="field-row">
          <div><label className="form-label">Au-delà de la dernière tranche : kg supplémentaire, même ville (DH)</label>
            <input type="number" min="0" step="0.5" className="form-control" value={draft.kgSupp.memeVille} onChange={(e) => edit({ kgSupp: { ...draft.kgSupp, memeVille: num(e.target.value) } })} /></div>
          <div><label className="form-label">Au-delà de la dernière tranche : kg supplémentaire, entre villes (DH)</label>
            <input type="number" min="0" step="0.5" className="form-control" value={draft.kgSupp.interVille} onChange={(e) => edit({ kgSupp: { ...draft.kgSupp, interVille: num(e.target.value) } })} /></div>
          <div><label className="form-label">Délai même ville (jours)</label>
            <input type="number" min="0" className="form-control" value={draft.delais.memeVille} onChange={(e) => edit({ delais: { ...draft.delais, memeVille: num(e.target.value) } })} /></div>
          <div><label className="form-label">Délai entre villes (jours)</label>
            <input type="number" min="0" className="form-control" value={draft.delais.interVille} onChange={(e) => edit({ delais: { ...draft.delais, interVille: num(e.target.value) } })} /></div>
        </div>
      </section>

      <section className="panel">
        <h2 className="panel-title mb-2">Simulateur de prix (avec les valeurs ci-dessus)</h2>
        <div className="filters-grid">
          <div><label className="form-label" htmlFor="s-poids">Poids (kg)</label><input id="s-poids" type="number" min="0.1" step="0.1" className="form-control form-control-sm" value={sim.poids} onChange={(e) => setSim({ ...sim, poids: e.target.value })} /></div>
          <div><label className="form-label" htmlFor="s-dep">Ville de départ</label><select id="s-dep" className="form-select form-select-sm" value={sim.depart} onChange={(e) => setSim({ ...sim, depart: e.target.value })}><option value="">Choisir</option>{villes.map((v) => <option key={v}>{v}</option>)}</select></div>
          <div><label className="form-label" htmlFor="s-arr">Ville d'arrivée</label><select id="s-arr" className="form-select form-select-sm" value={sim.arrivee} onChange={(e) => setSim({ ...sim, arrivee: e.target.value })}><option value="">Choisir</option>{villes.map((v) => <option key={v}>{v}</option>)}</select></div>
        </div>
        {result ? <div className="total-box"><span>{result.memeVille ? 'Même ville' : 'Entre villes'} • délai {result.delaiJours} j</span><span className="metric brand">{formatPrice(result.total)}</span></div>
          : <p className="muted mb-0">Choisissez les deux villes pour calculer un prix.</p>}
      </section>
    </>
  );
}
