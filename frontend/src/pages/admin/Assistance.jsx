import { useState } from 'react';
import PageHeader from '../../components/admin/PageHeader.jsx';
import SearchBox from '../../components/admin/SearchBox.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useUsers } from '../../hooks/useUsers.js';
import { TICKET_STATUTS, getAllRequests, replyToRequest, setRequestStatus } from '../../services/supportService.js';
import { logOperation } from '../../services/journalService.js';
import { formatDate } from '../../utils/format.js';

const PROBLEMES = ['Problème de livraison', 'Adresse incorrecte', 'Colis endommagé', 'Problème'];
const TONE = { Ouvert: 'warning', 'En cours': 'transit', Résolu: 'success', Fermé: 'success' };

export default function AssistanceAdmin() {
  const { user } = useAuth();
  const { getUser } = useUsers();
  const [tickets, setTickets] = useState(getAllRequests);
  const [selectedId, setSelectedId] = useState(null);
  const [term, setTerm] = useState('');
  const [statut, setStatut] = useState('');
  const [type, setType] = useState('');
  const [reply, setReply] = useState('');
  const [error, setError] = useState('');

  const refresh = () => setTickets(getAllRequests());
  const q = term.trim().toLowerCase();
  const author = (t) => getUser(t.clientId);

  const list = tickets
    .filter((t) => !statut || t.statut === statut)
    .filter((t) => !type || (type === 'problemes' ? PROBLEMES.includes(t.type) : type === 'reclamations' ? t.type === 'Réclamation' : t.type === 'Question' || t.type.startsWith('Question')))
    .filter((t) => `${t.sujet} ${t.message} ${t.numero} ${author(t)?.nom ?? ''}`.toLowerCase().includes(q))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  const ticket = tickets.find((t) => t.id === selectedId);

  function send(e) {
    e.preventDefault();
    if (reply.trim().length < 2) { setError('Écrivez une réponse.'); return; }
    replyToRequest(ticket.id, reply.trim(), user);
    logOperation({ par: user.nom, parId: user.id, entite: 'Assistance', action: 'Réponse', cible: ticket.sujet, detail: ticket.numero });
    setReply(''); setError(''); refresh();
  }
  function changeStatus(next) {
    setRequestStatus(ticket.id, next);
    logOperation({ par: user.nom, parId: user.id, entite: 'Assistance', action: next === 'Fermé' ? 'Fermeture' : 'Changement de statut', cible: ticket.sujet, detail: `${ticket.statut} → ${next}` });
    refresh();
  }

  return (
    <>
      <PageHeader title="Assistance et réclamations" subtitle={`${tickets.filter((t) => t.statut === 'Ouvert' || t.statut === 'En cours').length} demande(s) à traiter`} />
      <div className="alert alert-warning">Les demandes sont lues depuis ce navigateur (aucun serveur n'est encore connecté).</div>

      <div className="d-flex gap-2 flex-wrap mb-3">
        <SearchBox value={term} onChange={setTerm} placeholder="Sujet, message, colis, auteur..." label="Rechercher une demande" />
        <select className="form-select w-auto" aria-label="Filtrer par statut" value={statut} onChange={(e) => setStatut(e.target.value)}>
          <option value="">Tous les statuts</option>{TICKET_STATUTS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="form-select w-auto" aria-label="Filtrer par type" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Tous les types</option><option value="reclamations">Réclamations</option>
          <option value="problemes">Problèmes de livraison</option><option value="questions">Questions</option>
        </select>
      </div>

      <div className="two-columns">
        <div>
          {list.length === 0 && <p className="panel muted">Aucune demande.</p>}
          {list.map((t) => (
            <button key={t.id} type="button" className={`panel ticket-row ${t.id === selectedId ? 'selected' : ''}`} onClick={() => { setSelectedId(t.id); setReply(''); setError(''); }}>
              <div className="d-flex justify-content-between gap-2"><strong>{t.sujet}</strong><span className={`badge-status ${TONE[t.statut]}`}>{t.statut}</span></div>
              <div className="mono muted">{t.type} • {author(t)?.nom ?? 'Utilisateur inconnu'} • {formatDate(t.date)}{t.numero && ` • ${t.numero}`}</div>
            </button>
          ))}
        </div>

        <section className="panel">
          {!ticket && <p className="muted mb-0">Sélectionnez une demande pour la consulter et y répondre.</p>}
          {ticket && (
            <>
              <div className="d-flex justify-content-between gap-2 flex-wrap">
                <h2 className="panel-title">{ticket.sujet}</h2>
                <span className={`badge-status ${TONE[ticket.statut]}`}>{ticket.statut}</span>
              </div>
              <div className="mono muted mb-2">{ticket.type} • {author(ticket)?.nom ?? 'Utilisateur inconnu'} ({author(ticket)?.role ?? '—'}) • {formatDate(ticket.date)}{ticket.numero && ` • colis ${ticket.numero}`}</div>
              <p>{ticket.message}</p>
              {ticket.reponses.map((r) => (
                <div key={r.date} className="reply-box"><div className="mono muted">{r.par} • {formatDate(r.date)}</div>{r.message}</div>
              ))}
              {ticket.statut !== 'Fermé' && (
                <form onSubmit={send} className="form-column mt-3">
                  <label className="form-label" htmlFor="reply">Votre réponse</label>
                  <textarea id="reply" rows="3" className={`form-control ${error ? 'is-invalid' : ''}`} value={reply} onChange={(e) => { setReply(e.target.value); setError(''); }} />
                  {error && <div className="invalid-feedback d-block">{error}</div>}
                  <button type="submit" className="btn btn-primary">Envoyer la réponse</button>
                </form>
              )}
              <div className="d-flex gap-2 flex-wrap mt-3">
                {TICKET_STATUTS.filter((s) => s !== ticket.statut).map((s) => (
                  <button key={s} type="button" className="btn btn-soft btn-sm" onClick={() => changeStatus(s)}>{s === 'Fermé' ? 'Clore le ticket' : `Marquer « ${s} »`}</button>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}
