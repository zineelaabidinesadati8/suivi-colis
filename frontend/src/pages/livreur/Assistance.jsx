import { useState } from 'react';
import FormField from '../../components/forms/FormField.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useLivreurColis } from '../../hooks/useLivreurColis.js';
import { createRequest, getRequests } from '../../services/supportService.js';
import { formatDate } from '../../utils/format.js';

const TYPES = ['Problème de livraison', 'Adresse incorrecte', 'Colis endommagé', 'Question à l\'administration'];
const EMPTY = { type: TYPES[0], numero: '', sujet: '', message: '' };

export default function AssistanceLivreur() {
  const { user } = useAuth();
  const colis = useLivreurColis();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const [requests, setRequests] = useState(() => getRequests(user.id));

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setSaved(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const found = {};
    if (!form.sujet.trim()) found.sujet = 'Champ obligatoire.';
    if (form.message.trim().length < 10) found.message = 'Au moins 10 caractères.';
    setErrors(found);
    if (Object.keys(found).length) return;
    createRequest(user.id, { ...form, role: user.role });
    setRequests(getRequests(user.id));
    setForm(EMPTY);
    setSaved(true);
  }

  return (
    <div className="form-page">
      <h1 className="page-title">Assistance</h1>
      <p className="muted">Contactez l'administrateur ou signalez un problème de livraison.</p>
      <div className="alert alert-warning">
        L'envoi à l'administration n'est pas encore disponible : vos demandes sont enregistrées sur cet appareil.
      </div>

      <form className="form-column mb-3" onSubmit={handleSubmit} noValidate>
        <section className="panel">
          <h2 className="panel-title">Nouvelle demande</h2>
          <div>
            <label className="form-label" htmlFor="type">Type de demande</label>
            <select id="type" name="type" className="form-select" value={form.type} onChange={handleChange}>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label" htmlFor="numero">Colis concerné (facultatif)</label>
            <select id="numero" name="numero" className="form-select" value={form.numero} onChange={handleChange}>
              <option value="">Aucun</option>
              {colis.map((c) => <option key={c.numero} value={c.numero}>{c.numero} - {c.destinataire}, {c.ville}</option>)}
            </select>
          </div>
          <FormField label="Sujet" name="sujet" value={form.sujet} onChange={handleChange} error={errors.sujet} />
          <div>
            <label className="form-label" htmlFor="message">Message</label>
            <textarea id="message" name="message" rows="5" className={`form-control ${errors.message ? 'is-invalid' : ''}`}
              value={form.message} onChange={handleChange} />
            {errors.message && <div className="invalid-feedback">{errors.message}</div>}
          </div>
          {saved && <div className="alert alert-success mb-0" role="status">Demande enregistrée.</div>}
          <button type="submit" className="btn btn-primary">Enregistrer ma demande</button>
        </section>
      </form>

      <span className="overline">Mes demandes ({requests.length})</span>
      {requests.map((r) => (
        <article key={r.id} className="panel">
          <div className="d-flex justify-content-between gap-2">
            <strong>{r.sujet}</strong>
            <span className={`badge-status ${r.statut === 'Résolu' || r.statut === 'Fermé' ? 'success' : r.statut === 'En cours' ? 'transit' : 'warning'}`}>{r.statut}</span>
          </div>
          <div className="mono muted">{r.type} • {formatDate(r.date)}{r.numero && ` • ${r.numero}`}</div>
          <p className="mb-0 mt-2">{r.message}</p>
          {r.reponses.map((rep) => (
            <div key={rep.date} className="reply-box"><div className="mono muted">Réponse de {rep.par} • {formatDate(rep.date)}</div>{rep.message}</div>
          ))}
        </article>
      ))}
    </div>
  );
}
