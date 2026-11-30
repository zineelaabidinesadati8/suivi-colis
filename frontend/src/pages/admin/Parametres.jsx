import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/admin/PageHeader.jsx';
import MonCompte from '../client/MonCompte.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useSettings } from '../../hooks/useSettings.js';
import { logOperation } from '../../services/journalService.js';

const TABS = ['Compte et profil', 'Application', 'Général'];

export default function Parametres() {
  const { user } = useAuth();
  const { settings, saveSettings } = useSettings();
  const [tab, setTab] = useState(TABS[0]);
  const [nom, setNom] = useState(settings.nomPlateforme);
  const [msg, setMsg] = useState('');

  const log = (entite, detail) => logOperation({ par: user.nom, parId: user.id, entite: 'Paramètres', action: 'Modification', cible: entite, detail });
  const ok = (text) => setMsg(text);

  function saveApp(e) {
    e.preventDefault();
    if (!nom.trim()) { setMsg('Le nom de la plateforme est obligatoire.'); return; }
    saveSettings({ nomPlateforme: nom.trim() });
    log('Application', `Nom : ${nom.trim()}`);
    ok('Paramètres enregistrés.');
  }

  return (
    <>
      <PageHeader title="Paramètres" subtitle="Configuration de la plateforme" />
      <div className="pills">
        {TABS.map((t) => <button key={t} type="button" className={`pill ${tab === t ? 'active' : ''}`} onClick={() => { setTab(t); setMsg(''); }}>{t}</button>)}
      </div>
      {msg && <div className="alert alert-success" role="status">{msg}</div>}

      {tab === 'Compte et profil' && <MonCompte />}

      {tab === 'Application' && (
        <form className="panel form-column" onSubmit={saveApp}>
          <h2 className="panel-title">Application</h2>
          <div><label className="form-label" htmlFor="nom">Nom de la plateforme</label><input id="nom" className="form-control" value={nom} onChange={(e) => { setNom(e.target.value); setMsg(''); }} /></div>
          <div>
            <label className="form-label" htmlFor="pp">Lignes par page dans les tableaux</label>
            <select id="pp" className="form-select" value={settings.parPage} onChange={(e) => { saveSettings({ parPage: Number(e.target.value) }); log('Application', `Lignes par page : ${e.target.value}`); }}>
              {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
          <div className="muted small">Devise : dirham marocain (DH / MAD), non modifiable.</div>
          <button type="submit" className="btn btn-primary">Enregistrer</button>
        </form>
      )}

      {tab === 'Général' && (
        <section className="panel">
          <h2 className="panel-title mb-2">Règles générales</h2>
          <ul className="mb-0">
            <li>L'administrateur accède à toutes les données de la plateforme.</li>
            <li>Un livreur ne voit que les colis qui lui sont assignés et destinés à sa ville d'intervention ; un client ne voit que ses propres colis.</li>
            <li>Chaque opération importante est enregistrée dans le <Link to="/admin/journal">journal d'activité</Link>.</li>
            <li>Tous les prix sont affichés en dirhams (DH).</li>
          </ul>
        </section>
      )}
    </>
  );
}
