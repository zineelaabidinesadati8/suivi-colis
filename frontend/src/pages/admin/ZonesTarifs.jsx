import { useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useColis } from '../../hooks/useColis.js';
import { useTarifs } from '../../hooks/useTarifs.js';
import { logOperation } from '../../services/journalService.js';
import { CONDITIONS_FRAIS, computePrice, labelPalier, sortPaliers, validateTarifs, villesActives } from '../../utils/pricing.js';
import { formatPrice } from '../../utils/format.js';

const num = (v) => (v === '' ? '' : Number(v));
const uid = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export default function ZonesTarifs() {
  const { user } = useAuth();
  const { colis } = useColis();
  const { tarifs, saveTarifs } = useTarifs();
  const [draft, setDraft] = useState(tarifs);
  const [errors, setErrors] = useState([]);
  const [saved, setSaved] = useState(false);
  const [sim, setSim] = useState({ poids: '1', depart: '', arrivee: '', fragile: false });

  const dirty = JSON.stringify(draft) !== JSON.stringify(tarifs);
  const edit = (change) => { setDraft((d) => ({ ...d, ...change })); setSaved(false); setErrors([]); };
  const setPalier = (id, change) => edit({ paliers: draft.paliers.map((p) => (p.id === id ? { ...p, ...change } : p)) });
  const setVille = (i, change) => edit({ villes: draft.villes.map((v, k) => (k === i ? { ...v, ...change } : v)) });
  const setZone = (id, change) => edit({ zones: draft.zones.map((z) => (z.id === id ? { ...z, ...change } : z)) });
  const setFrais = (id, change) => edit({ frais: draft.frais.map((f) => (f.id === id ? { ...f, ...change } : f)) });

  function removeVille(i) {
    const v = draft.villes[i];
    if (colis.some((c) => c.ville === v.nom || c.villeDepart === v.nom)) {
      setErrors([`La ville « ${v.nom} » est utilisée par des colis : désactivez-la plutôt que la supprimer.`]);
      return;
    }
    edit({ villes: draft.villes.filter((_, k) => k !== i) });
  }
  function removeZone(id) {
    if (draft.villes.some((v) => v.zoneId === id)) {
      setErrors(['Cette zone contient encore des villes : déplacez-les avant de la supprimer.']);
      return;
    }
    edit({ zones: draft.zones.filter((z) => z.id !== id) });
  }

  function save() {
    const found = validateTarifs(draft);
    const noms = draft.villes.map((v) => v.nom.trim().toLowerCase());
    if (draft.villes.some((v) => !v.nom.trim())) found.push('Chaque ville doit avoir un nom.');
    if (new Set(noms).size !== noms.length) found.push('Deux villes portent le même nom.');
    if (draft.villes.some((v) => !draft.zones.some((z) => z.id === v.zoneId))) found.push('Chaque ville doit appartenir à une zone.');
    if (draft.zones.some((z) => !z.nom.trim() || !(z.supplement >= 0))) found.push('Chaque zone doit avoir un nom et un supplément positif.');
    if (draft.frais.some((f) => !f.libelle.trim() || !(f.montant >= 0))) found.push('Chaque frais doit avoir un libellé et un montant positif.');
    setErrors(found);
    if (found.length) return;
    const clean = { ...draft, paliers: sortPaliers(draft.paliers), villes: draft.villes.map((v) => ({ ...v, nom: v.nom.trim() })) };
    saveTarifs(clean);
    setDraft(clean);
    setSaved(true);
    logOperation({ par: user.nom, parId: user.id, entite: 'Tarifs', action: 'Modification', cible: 'Zones et tarifs', detail: `${clean.paliers.length} tranches, ${clean.villes.length} villes, ${clean.frais.length} frais additionnels` });
  }

  const villes = villesActives(draft);
  const result = sim.depart && sim.arrivee && Number(sim.poids) > 0
    ? computePrice(sim.poids, sim.depart, sim.arrivee, { fragile: sim.fragile, tarifs: draft })
    : null;
  const paliers = sortPaliers(draft.paliers);

  return (
    <>
      <PageHeader
        title="Zones et tarifs"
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
        <p className="muted small mt-2 mb-0">Fragile / Non fragile est une simple indication de manipulation : aucun frais n'est ajouté automatiquement.</p>
      </section>

      <div className="two-columns">
        <section className="panel">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="panel-title">Zones</h2>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => edit({ zones: [...draft.zones, { id: uid('z'), nom: '', supplement: 0 }] })}><Plus size={14} /> Zone</button>
          </div>
          {draft.zones.map((z) => (
            <div key={z.id} className="d-flex gap-2 mb-2 align-items-center">
              <input className="form-control form-control-sm" placeholder="Nom de la zone" aria-label="Nom de la zone" value={z.nom} onChange={(e) => setZone(z.id, { nom: e.target.value })} />
              <input type="number" min="0" step="0.5" className="form-control form-control-sm w-25" title="Supplément (DH)" aria-label="Supplément de zone (DH)" value={z.supplement} onChange={(e) => setZone(z.id, { supplement: num(e.target.value) })} />
              <span className="muted small">DH</span>
              <button type="button" className="icon-btn text-danger" aria-label="Supprimer la zone" onClick={() => removeZone(z.id)}><Trash2 size={16} /></button>
            </div>
          ))}
          <p className="muted small mb-0">Le supplément de zone s'ajoute au prix des colis livrés dans une ville de la zone.</p>
        </section>

        <section className="panel">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="panel-title">Frais additionnels (DH)</h2>
            <button type="button" className="btn btn-soft btn-sm" onClick={() => edit({ frais: [...draft.frais, { id: uid('f'), libelle: '', montant: 0, condition: 'toujours', actif: true }] })}><Plus size={14} /> Frais</button>
          </div>
          {draft.frais.length === 0 && <p className="muted">Aucun frais additionnel.</p>}
          {draft.frais.map((f) => (
            <div key={f.id} className="frais-row">
              <input className="form-control form-control-sm" placeholder="Libellé" aria-label="Libellé du frais" value={f.libelle} onChange={(e) => setFrais(f.id, { libelle: e.target.value })} />
              <input type="number" min="0" step="0.5" className="form-control form-control-sm" aria-label="Montant (DH)" value={f.montant} onChange={(e) => setFrais(f.id, { montant: num(e.target.value) })} />
              <select className="form-select form-select-sm" aria-label="Condition" value={f.condition} onChange={(e) => setFrais(f.id, { condition: e.target.value })}>
                {Object.entries(CONDITIONS_FRAIS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
              <label className="d-flex gap-1 align-items-center small"><input type="checkbox" className="form-check-input" checked={f.actif} onChange={(e) => setFrais(f.id, { actif: e.target.checked })} />Actif</label>
              <button type="button" className="icon-btn text-danger" aria-label="Supprimer le frais" onClick={() => edit({ frais: draft.frais.filter((x) => x.id !== f.id) })}><Trash2 size={16} /></button>
            </div>
          ))}
        </section>
      </div>

      <section className="panel">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h2 className="panel-title">Villes de destination</h2>
          <button type="button" className="btn btn-soft btn-sm" disabled={!draft.zones.length} onClick={() => edit({ villes: [...draft.villes, { nom: '', zoneId: draft.zones[0].id, actif: true }] })}><Plus size={14} /> Ville</button>
        </div>
        <div className="villes-grid">
          {draft.villes.map((v, i) => (
            <div key={i} className="d-flex gap-2 align-items-center">
              <input className="form-control form-control-sm" placeholder="Ville" aria-label="Nom de la ville" value={v.nom} onChange={(e) => setVille(i, { nom: e.target.value })} />
              <select className="form-select form-select-sm" aria-label="Zone" value={v.zoneId} onChange={(e) => setVille(i, { zoneId: e.target.value })}>
                {draft.zones.map((z) => <option key={z.id} value={z.id}>{z.nom || '(sans nom)'}</option>)}
              </select>
              <label className="d-flex gap-1 align-items-center small"><input type="checkbox" className="form-check-input" checked={v.actif} onChange={(e) => setVille(i, { actif: e.target.checked })} />Active</label>
              <button type="button" className="icon-btn text-danger" aria-label="Supprimer la ville" onClick={() => removeVille(i)}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2 className="panel-title mb-2">Simulateur de prix (avec les valeurs ci-dessus)</h2>
        <div className="filters-grid">
          <div><label className="form-label" htmlFor="s-poids">Poids (kg)</label><input id="s-poids" type="number" min="0.1" step="0.1" className="form-control form-control-sm" value={sim.poids} onChange={(e) => setSim({ ...sim, poids: e.target.value })} /></div>
          <div><label className="form-label" htmlFor="s-dep">Ville de départ</label><select id="s-dep" className="form-select form-select-sm" value={sim.depart} onChange={(e) => setSim({ ...sim, depart: e.target.value })}><option value="">Choisir</option>{villes.map((v) => <option key={v}>{v}</option>)}</select></div>
          <div><label className="form-label" htmlFor="s-arr">Ville d'arrivée</label><select id="s-arr" className="form-select form-select-sm" value={sim.arrivee} onChange={(e) => setSim({ ...sim, arrivee: e.target.value })}><option value="">Choisir</option>{villes.map((v) => <option key={v}>{v}</option>)}</select></div>
          <div><label className="form-label" htmlFor="s-frag">Type</label><select id="s-frag" className="form-select form-select-sm" value={sim.fragile ? '1' : ''} onChange={(e) => setSim({ ...sim, fragile: e.target.value === '1' })}><option value="">Non fragile</option><option value="1">Fragile</option></select></div>
        </div>
        {result ? <div className="total-box"><span>{result.memeVille ? 'Même ville' : 'Entre villes'} • délai {result.delaiJours} j</span><span className="metric brand">{formatPrice(result.total)}</span></div>
          : <p className="muted mb-0">Choisissez les deux villes pour calculer un prix.</p>}
      </section>
    </>
  );
}
